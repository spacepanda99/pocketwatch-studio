"""Make a review copy with an external time strip. The clean film is untouched."""
from pathlib import Path
import subprocess
from PIL import Image, ImageDraw, ImageFont

out = Path('out/v4')
font_dir = Path('/usr/share/fonts/truetype/dejavu')
label = ImageFont.truetype(str(font_dir / 'DejaVuSansCondensed-Bold.ttf'), 23)
time = ImageFont.truetype(str(font_dir / 'DejaVuSansMono-Bold.ttf'), 29)
small = ImageFont.truetype(str(font_dir / 'DejaVuSans.ttf'), 19)
bg, ink, muted, gold = '#0b2530', '#fff9e9', '#adc9d0', '#ffca62'
segments = [(0, 5, 'Opening  5s'), (5, 24, 'Roof work  19s'), (24, 30, 'Ending  6s')]
def x(t):
    return 32 + t * 34

def strip(n):
    frame = Image.new('RGB', (1280, 124), bg)
    draw = ImageDraw.Draw(frame)
    seconds = n / 24
    for a, b, name in segments:
        color = gold if a <= seconds < b else muted
        draw.text((x((a+b)/2), 28), name, anchor='mm', fill=color, font=label)
        draw.rounded_rectangle((x(a)+2, 55, x(b)-2, 69), radius=3, fill='#36525c')
        if a < seconds:
            edge = min(x(seconds), x(b)-2)
            if edge > x(a)+2:
                draw.rounded_rectangle((x(a)+2, 55, edge, 69), radius=3,
                                        fill=gold if a == 24 else '#6fd4bf')
    for pos in (0, 5, 24, 30):
        draw.text((x(pos), 95), str(pos)+'s', font=small, anchor='mm', fill=ink)
    cx = x(seconds)
    draw.rounded_rectangle((cx-3, 49, cx+3, 75), radius=2, fill=ink)
    draw.line((1093, 19, 1093, 103), fill='#44616a', width=2)
    draw.text((1185, 44), f'{seconds:04.1f}s', font=time, fill=ink, anchor='mm')
    draw.text((1185, 82), 'of 30s', font=small, fill=muted, anchor='mm')
    return frame

if __name__ == '__main__':
    args = ['ffmpeg', '-loglevel', 'error', '-y', '-threads', '2', '-i', str(out/'preview.mp4'),
            '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1280x124', '-framerate', '24', '-i', '-',
            '-filter_complex_threads', '1', '-filter_complex',
            '[0:v]scale=1280:720:flags=lanczos,setsar=1[top];[1:v]format=yuv420p[strip];[top][strip]vstack=shortest=1[v]',
            '-map', '[v]', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-threads', '2',
            '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(out/'Timing-review.mp4')]
    with subprocess.Popen(args, stdin=subprocess.PIPE) as proc:
        for frame in range(720):
            proc.stdin.write(strip(frame).tobytes())
    if proc.returncode:
        raise RuntimeError('Timing review encoding failed')

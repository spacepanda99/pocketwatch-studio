How film/regions/ was drawn (Dec 26 2026). Needs the film kit's paper engine (paper.py, common.py, outside.py) and tree-system beside it:
1. Add the three stands in stands.json to tree-system/trees.json, then `node gen/grow.mjs hardwoods liveoaks loblolly`.
2. Put regions.py and bake_regions.py in the paper-engine folder; `pip install opencv-python-headless shapely`.
3. `python3 bake_regions.py <out> 1.4 <leafy|plains|south|desert> [layer ...]` writes <out>/<region>/*.webp and index.json. Copy the folder to film/regions/<region>/.

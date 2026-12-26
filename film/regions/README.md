# Views out of the window, by kind of country

Shared by the papercraft films that look out over the land (The View first; landscaping films can use the same ones). Each folder holds one picture per layer of the view and `index.json` (where each sits, in the film's 1600x900 opening-frame pixels): `far`, `mid`, `trees2`, `trees1`, `water`, `hills_back`, `hills_front`, and for `desert` its own evening `sky`. A layer a region doesn't have comes from the film itself.

| id | country | winter |
|---|---|---|
| (none: the film as made) mountains | mountains and evergreens: Pacific Northwest, Rockies | snow |
| leafy | leafy hills, oaks and maples, a lake: Northeast, Midwest, Great Lakes | snow |
| plains | flat fields, windbreak rows, big sky: Kansas, Nebraska, the Dakotas | snow |
| south | pines and live oaks, a pond, palmettos: Southeast, Texas | brown and grey |
| desert | tan hills, palms, tile roofs under an evening sky: Arizona, Nevada, inland valleys | brown and grey |
| coast | golden rolling hills full of houses, palms, rows of tile roofs: Southern California | brown and grey |
| ocean | the same coast with a glimpse of sea and beach where the hills part: homes near the shore | brown and grey |

A film picks one with `?region=<id>` on its page (settings.js `REGIONS`); the player passes it on from its own address. Drawn with the film's paper engine (`regions.py`, `bake_regions.py`); broadleaf trees grown by the tree system (stands `hardwoods`, `liveoaks`, `loblolly`); palms, houses and fields cut by hand.

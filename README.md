# Hollow Meridian

An open world frontier game that runs in the browser. The morning train leaves for Cinder Wells, a town where some of the residents are not what they seem.

**Play:** https://kodessium.github.io/hollow-meridian/

- Best in a current Chrome or Edge on a computer with keyboard and mouse. It draws with WebGPU and falls back to WebGL 2.
- The title appears after about 60 MB; the rest follows while you read it and play. The browser keeps most of it for the next visit.
- Laptops with two graphics chips: give the browser the strong one (Windows: Settings, System, Display, Graphics).

## What is in here

| Folder | What it holds |
| --- | --- |
| `index.html`, `assets/`, `world/`, `bestiary/` | the built game, as it is played on the page above. Voices and the largest pictures of people lie in [hollow-meridian-files](https://github.com/Kodessium/hollow-meridian-files) |
| `source/` | the whole program (`src/`) and every script that baked its data (`tools/`) |

## Build it yourself

You need Node 22 or newer.

1. Copy `assets/`, `world/` and `bestiary/` into a new folder `source/public/`, and `assets/` of [hollow-meridian-files](https://github.com/Kodessium/hollow-meridian-files) over it. You can leave out the program's own files, `assets/index-*` and `assets/*.worker-*`.
2. In `source/`, run `npm ci`.
3. Run `npm run dev` to play while you change things, or `npm run build` to make `dist/`.

The scripts in `tools/` made the files in `assets/`, `world/` and `bestiary/` from raw downloads. Those downloads are not repeated here: `tools/fetch-assets.mjs` and `tools/fetch-simready.mjs` get most of them again, and each script says at its top what it needs.

## Licence

The program, everything in `source/` and the files built from it, is free software under the [GNU Affero General Public License 3.0](LICENSE). If you run a changed version where others can use it, offer them its source too.

The game also carries work by others, under their own licences. The AGPL does not cover these, except the animals, which come with it:

| What | Whose | Licence |
| --- | --- | --- |
| Coyotes, wolves, foxes, deer, bears, cats, hens, hawks and other creatures (`bestiary/`) | [Eidoverse by SkyeShark](https://github.com/SkyeShark/eidoverse-video) | AGPL 3.0; see `bestiary/CHANGES.md` |
| People (`assets/people/`) | made on [Humanoit](https://humanoit.dev) with MetaHuman technology by Epic Games | the terms of Humanoit and Epic Games; not for use outside this game |
| Barrels, tools and other things (`assets/models/sr_*`) | [NVIDIA SimReady](https://huggingface.co/datasets/nvidia/simready-assets) | CC BY 4.0 |
| Guns (`assets/guns/`) | alexm00, PeterGaldik, rivetech, Eduardo Kuhn, Joseph Casetta, Danya, Doink, Sebastian Kansik, DJMaesen, Ashe; each model is linked in the game | CC BY 4.0 |
| Horse, longhorn, saddle | BlueMesh, GSCreations, Nicole Gueli | CC BY 4.0 |
| Walking and running | 100STYLE by Ian Mason, Sebastian Starke and Taku Komura | CC BY 4.0 |
| Talking, sitting, idling | Microsoft Rocketbox | MIT |
| Sharp turns (`assets/actors/turns.*`) | [Ajian Motion](https://github.com/Ajian-Motion/ajian-motion) | MIT |
| Footprints, wheel ruts and wet earth (`src/game/prints.js`, `src/world/ruts.js`) | after [GroundsJS](https://github.com/maxliebscher/GroundsJS), copyright 2026 Max Liebscher; written anew for this game | Apache 2.0 |
| Trees, bushes, ferns, cacti | [Free Tree](https://freetreegenerator.com) | Free Tree Output License 1.0 |
| Surfaces, skies, props | [Poly Haven](https://polyhaven.com) | CC0 |

Everybody else whose work is in the game is named in it, under **Settings**, **Credits**.

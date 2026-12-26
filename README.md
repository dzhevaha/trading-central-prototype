# Trading Central: interactive prototype

Design prototype of the Trading Central page for the FP Markets website rebrand. Plain HTML, CSS and JavaScript: no build step, no dependencies.

## View

Open `index.html` in a browser, or serve the folder with any static server.

| Address | What it shows |
| --- | --- |
| `index.html` | Dark first screen |
| `index.html?hero=light` | Blue first screen |
| `?clean` (or `?hero=light&clean`) | Hides the Dark / Light switch, which is not part of the design |

Mobile layout starts below 1024 px (designed at 390 px), desktop at 1024 px and up (designed at 1440 px).

## Structure

- `index.html`: page content
- `css/style.css`: styles and animations; `css/dissolve-mask.css`: tablet dissolve mask
- `js/main.js`: tabs, card carousel, FAQ, mobile menu, scroll reveals
- `assets/`: illustration layers, icons, Inter font (SIL Open Font License, see `assets/fonts`)

## Notes

- Links are placeholders and do not lead anywhere.
- Four of the five FAQ answers are missing on the current page and are marked in brackets.
- Animations are switched off for visitors who prefer reduced motion.

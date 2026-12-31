# A New Year, a Favourite Pair of Eyes

A minimal, responsive full-photo ASCII animation made with HTML, CSS and vanilla JavaScript. It maps the complete image into colorful periods (`.`), assembles them from black, adds subtle particles and shimmer, blinks once, then reveals the New Year greeting and dedication.

## Run it

1. Open this folder in VS Code.
2. Press **Ctrl+Shift+B** and choose **Run New Year portrait**. VS Code starts a local server in its terminal.
3. Open `http://127.0.0.1:8000` in a browser. Stop the server with **Ctrl+C** in the VS Code terminal.

Or, in Windows Terminal opened to this folder, run `python -m http.server 8000 --bind 127.0.0.1`, then visit the same address.

## Sharing

Share the project as a ZIP that includes `assets/eyes-reference.jpg`; the recipient needs that file to see the same portrait. The photo is ignored by Git, so a repository clone alone will not contain it. Send the ZIP directly to the intended person.

The supplied photo is included at `assets/eyes-reference.jpg` so the public Pages site can show it. Anyone can view or download that image. The animation processing itself runs in the visitor's browser. Replace the file to change the portrait.

The animation respects the operating system's reduced-motion preference. In that mode the completed portrait and greeting appear without the assembly, shimmer, particles or blink.

## Project files

- `index.html` — minimal portrait and greeting
- `portrait.css` — responsive presentation
- `portrait.js` — whole-photo color mapping and animation
- `assets/eyes-reference.jpg` — source photo used by the public animation

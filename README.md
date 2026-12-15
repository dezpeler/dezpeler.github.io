# The Dez Archive

Personal site of Dezpeler (Thanakorn Nakju). Plain HTML, CSS and JavaScript. No build step, no dependencies, deployed by GitHub Pages straight from `main`.

## Where things live

| File | What it is |
| --- | --- |
| `assets/js/data.js` | **All editable content**: profile, about records, interests, projects, lab, log, contact links. |
| `index.html` | Page structure, SEO and Open Graph metadata, the hooded figure (inline SVG). |
| `assets/css/style.css` | The design system. Colors and fonts are the variables at the top (`:root`). |
| `assets/js/main.js` | Renders the content from `data.js`, plus navigation, clock, terminal. |
| `assets/img/` | `favicon.svg`, `og.png` (the link-preview image). |

## Common edits

All of these are in `assets/js/data.js`.

- **Add a log entry**: add `{ date: "YYYY-MM-DD", tag: "web", title: "...", text: "..." }` to `log`. Filter buttons appear from the tags you use. Newest sorts first.
- **Add a project**: add an object to `projects` (name, category, status, summary, tech, visual, links). Only list technologies you actually used. `status` is one of `idea`, `building`, `coursework`, `live`, `done`.
- **Add a lab experiment**: add an object to `lab`. `status` is one of `interested`, `learning`, `hands-on`, `done`.
- **Change a contact link**: edit `contact.links`. Only `http(s)` and `mailto` links are rendered.
- **Rail details** (timezone, coordinates): `profile`. Delete the two fields to hide them.

## Look and feel

- Palette: `#090B0F` / `#101318` / `#191E25` surfaces, `#E8EDEB` / `#A0AAA8` text, `#8AFFD0` mint as the one signature accent. Muted violet (`--violet`) is used only for worldbuilding and "idea" status.
- Type: Instrument Sans for reading, Geist Mono for system labels (both from Google Fonts, with system fallbacks).
- Motion respects `prefers-reduced-motion`. Nothing blocks the content.

## Easter egg

Press <kbd>`</kbd> (or the `>_` button) to open the terminal. Try `help`, then `reaper`.

## Local preview

Open `index.html` in a browser, or run `python3 -m http.server` in this folder.

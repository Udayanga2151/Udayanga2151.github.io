# Lakshan U. Deshapriya: portfolio

Personal portfolio, live at https://udayanga2151.github.io/. Plain HTML, CSS and JavaScript with no build step.

## Run it

```bash
python -m http.server 8000
```

Then open http://localhost:8000. The VS Code Live Server extension works too.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Home page: work, builds, skills, journey, volunteering, contact |
| `thoughts.html` | Sinhala poems |
| `store.html` | Items to order on WhatsApp |
| `about.html`, `projects.html`, `volunteering.html` | Send old links to the matching home section |
| `css/style.css` | All styles. Colours are the variables at the top |
| `js/home.js` | Home page: hero robot, laptop, journey robot, details windows |
| `js/calendar.js` | Calendar in the contact section |
| `js/phone.js` | Phone experience: the dock, and the track you draw for the robot |
| `js/menu.js` | Phone menu |

## Common changes

- **Every update:** change the date, in both places, on the `<time id="updated">` line in `index.html`.
- **After changing a CSS or JS file:** raise the number after `?v=` on its link in every HTML page. Browsers keep a saved copy of the old file until the link changes.
- **Add a software project:** copy an `<article class="step">` in `index.html`, then add its two screenshots to `images/work/` and to `#scr` and `#pho`, in the same order. Add one `<i>` to `#tint` and one button to `#pick` too. The desktop screenshot can be a tall page: it scrolls inside the laptop.
- **Mark a store item as sold out:** replace its order link with `<p class="out">Sold out</p>`.
- **Add an image:** save it as WebP, about 1100px wide or less.
- **Change the menu:** the header is repeated in `index.html`, `thoughts.html`, `store.html` and `404.html`, so edit all four.

## Deploy

GitHub Pages publishes the `main` branch. Work on a branch, open a pull request, then merge.

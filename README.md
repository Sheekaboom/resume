# alecweiss.com

Personal resume / CV site. Plain static HTML, CSS and JS — no build step.

- `index.html`, `resume.html`, `cv.html` — page shells
- `js/app.js` — renders every page from the JSON in `data/`
- `css/style.css` — layout, light/dark themes, print styles (Print / PDF button gives a one-page resume)
- `data/*.json` — **edit these to update the content**

Run locally:

```
python3 -m http.server 8000   # then open http://localhost:8000/resume.html
```

Netlify serves `/resume` and `/cv` via the rewrites in `netlify.toml`.

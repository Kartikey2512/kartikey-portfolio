# Kartikey Srivastava

[Visit the portfolio](https://kartikey2512.github.io/kartikey-portfolio/)

Four sections introduce my work as a Salesforce developer. The About section includes a downloadable one-page CV. Browse five projects on a Three.js hemisphere by clicking a panel, dragging, swiping or using the left and right arrow keys. Sound is opt-in. The gallery uses CSS3DRenderer, so it remains interactive without WebGL.

## Development

The static site in `docs/` runs without a build step. Serve it locally with `python3 -m http.server 8000 --directory docs` and open http://localhost:8000/.

- Edit the four sections in `docs/index.html` and their styling in `docs/style.css`.
- Edit the project descriptions and 3D interactions in `app.js`. Run `npm ci` followed by `npm run build` to regenerate `docs/main.js`.
- Commit the generated bundle with the source. GitHub Pages serves `/docs` on `main`.

The artwork was generated for this portfolio. The project images are illustrations. The Three.js, Anton and Manrope licenses are in `docs/assets/`.

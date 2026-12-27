# Portfolio, Len Vogels

Vue 3, WebGL and Vite. No tracking, and nothing loads from third parties.

    npm install
    npm run dev      # work on it locally
    npm run build    # creates dist/, upload its contents to the web host

- Text: `src/App.vue`, attack desktop and terminal: `src/HackerDesktop.vue`
- Colours: `src/palette.css`, reusable in other projects
- Dots: `src/dots.js` moves them, `src/shapes.js` draws the shapes

## Publishing

Every push to `main` builds and deploys the site to GitHub Pages.
Set this once under Settings > Pages > Source: GitHub Actions.
The CV lives at `public/CV_Len_Vogels.pdf`.

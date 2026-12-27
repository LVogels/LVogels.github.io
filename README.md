# Portfolio, Len Vogels

Vue 3, Three.js and Vite. No tracking, and nothing loads from third parties.

    npm install
    npm run dev      # work on it locally
    npm run build    # creates dist/, upload its contents to the web host

Edit projects in `src/projects.js`, other text in `src/App.vue`, colours in `src/style.css`.

## Publishing

Every push to `main` builds and deploys the site to GitHub Pages.
Set this once under Settings > Pages > Source: GitHub Actions.
The CV lives at `public/CV_Len_Vogels.pdf`.

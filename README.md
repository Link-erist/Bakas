# Bakas

Bakas is an educational atlas of six selected Philippine mining cases. It includes a five-stage “How a mine works” cutaway, a law and policy timeline, a story for each case, a satellite comparison, a Three.js watershed model, and a guide to reading environmental records. The site follows the visitor’s system motion preference for scroll-driven scenes, map transitions, text animation, and automatic rain.

## Local preview

On Windows, double-click `Start Bakas.cmd` from the project folder. It builds the site, starts a local server, and opens it in your browser. Keep the launcher window open while using the preview. The first launch needs Node.js and npm, and downloads dependencies if they are missing.

You can also install Node.js and run these commands from the project directory.

```sh
npm ci
npm start
```

Open [the local preview](http://127.0.0.1:47629/). Opening an `index.html` file directly uses a file URL where browsers restrict module loading and data requests. To build for static hosting, run `npm run build` and use `dist/` as the publish directory. The site serves its libraries, fonts, photographs, and map locally. Source links go to external sites.

## Deploy on Vercel

Import this repository in Vercel. `vercel.json` already sets the install command (`npm ci`), the build command (`npm run build`) and the output directory (`dist`), so no framework preset or environment variables are needed.

## Content and assets

- Edit atlas case profiles and their references in `public/cases.js`. Case stories, mine stages and the policy timeline are in `public/index.html`. Pin coordinates intentionally approximate case locations.
- The map coastline is adapted from the Philippines feature in [Natural Earth v5.1.2 Admin 0 Countries](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_10m_admin_0_countries.geojson). Natural Earth releases its data into the public domain.
- The relief layer is cropped and colorized from [Natural Earth 1:50m Shaded Relief](https://www.naturalearthdata.com/downloads/50m-raster-data/50m-shaded-relief/), also public domain.
- The Tapian pit lake photograph is cropped from Figure 5A of the [USGS field report on Marinduque](https://doi.org/10.3133/ofr2000397).
- The two Ucab field photographs are cropped from Figure 5(a) and (b) in [Abancó et al. (2021)](https://doi.org/10.5194/nhess-21-1531-2021) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- The Dinagat true-color scenes contain modified Copernicus Sentinel data (2018, 2025). Earth Search scene IDs are `S2B_51PYM_20180507_0_L2A` and `S2B_51PYM_20250510_0_L2A`. Both were cropped from the visual asset in EPSG:32651 using the same 905 × 771 pixel window at column 8810, row 7399.
- The Three.js scenes (mine stages, Marcopper valley and watershed) are schematic and show no site to scale. The watershed rain sequences illustrate possible runoff routes.

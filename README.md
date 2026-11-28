# Bakas

Bakas is an educational atlas of six selected Philippine mining cases, with a Three.js watershed model and a guide to reading environmental records.

## Local preview

Install Node.js, then run these commands from the project directory.

```sh
npm ci
npm start
```

Open [the local preview](http://127.0.0.1:47629/). To build for static hosting, run `npm run build` and use `dist/` as the publish directory. The site serves its libraries, fonts, image, and map locally. Source links go to external sites.

## Content and assets

- Edit case profiles and their references in `public/cases.js`. Pin coordinates intentionally approximate case locations.
- The map coastline is adapted from the Philippines feature in [Natural Earth v5.1.2 Admin 0 Countries](https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_10m_admin_0_countries.geojson). Natural Earth releases its data into the public domain.
- The opening aerial illustration was generated for this site and depicts a fictional mine. The Three.js model is a schematic watershed.

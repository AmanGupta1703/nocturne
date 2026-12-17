# NOCTURNE

A static digital gallery built with React, TypeScript, Vite, Tailwind CSS, Motion and Lucide. Use Node.js 22.12+ or 24 and npm.

```sh
npm ci
npm run dev
```

Run `npm run build` for type checking and production bundling. Use `npm run preview` for the production build locally. Serve the contents of `dist/` at the root of any static host. Hash links work without rewrites.

## Editing the gallery

- Exhibition, artist, and artwork records live in `src/data.ts`. The first three works are the exhibition covers. The collection uses the separate display order in that file.
- The visual assets in `public/art/` are original AI-generated images for this fictional gallery. The artists, events, artwork credits and editorial writing are fictional.
- Cormorant Garamond and DM Sans are bundled locally through Fontsource. Their SIL Open Font Licenses are in `public/licenses/`.
- The ambient soundtrack uses Web Audio oscillators. It starts only on request. All content is local. The intro uses session storage to play once per tab.

## Navigation

Swipe or use the arrow keys to change featured exhibitions. Open an artwork from an exhibition to move through the pair, or from the collection to move through the complete set. Use Escape to leave the expanded view or go back a level. The site honors the operating system's reduced-motion preference.

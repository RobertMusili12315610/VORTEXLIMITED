# VORTEX LIMITED — React (Vite)

```bash
npm install
npm run dev       # local dev server
npm run build     # production build -> dist/
npm run preview   # preview the production build
```

## Notes
- Images live in `public/images/` as WebP (sized for how they're displayed). Unused originals are in `unused-assets/` (not shipped).
- Icons are inline SVGs in `src/icons/icons.jsx`; scroll animations use IntersectionObserver. There are no CDN scripts, only the Poppins font from Google Fonts.
- TODO: set real URLs for the work cards (`WORK` in `src/App.jsx`) and the footer social links.

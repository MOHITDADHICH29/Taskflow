# Taskflow

A Trello/Linear-inspired project management app built with React (Vite), Tailwind CSS, `@dnd-kit/core`, and Supabase Auth + PostgreSQL (with Row Level Security).

## Security & Hosting Notes

- A Content Security Policy (`<meta http-equiv="Content-Security-Policy">`) is configured in `index.html` to allow only `'self'`, Supabase (`https://*.supabase.co` and `wss://*.supabase.co`), and Google Fonts (`https://fonts.googleapis.com` / `https://fonts.gstatic.com`), while disabling `object-src` and restricting `base-uri` and `form-action` to `'self'`.
- Production builds explicitly keep `build.sourcemap: false` in `vite.config.js` so no public source maps are published in `dist/`.
- **GitHub Pages Limitation:** GitHub Pages does not support custom HTTP response headers. Security directives such as `frame-ancestors`, `X-Frame-Options`, `Cross-Origin-Opener-Policy` (COOP), and strict HSTS headers require custom HTTP response headers (for example, migrating hosting to Cloudflare Pages, Vercel, or Netlify in a production deployment).

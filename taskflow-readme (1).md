# Taskflow

A Trello/Linear-inspired collaborative project management application built with React (Vite), Tailwind CSS, `@dnd-kit/core`, and Supabase Auth + PostgreSQL (with Row-Level Security). Delivered on a zero-budget hosting stack with responsive mobile layouts verified.

## Links & Documentation

* **Live Deployment:** [mohitdadhich29.github.io/Taskflow](https://mohitdadhich29.github.io/Taskflow/)
* **QA & AppSec Report:** [docs/DAY2_DAY3_QA_APPSEC_REPORT.md](docs/DAY2_DAY3_QA_APPSEC_REPORT.md)
* **Day 2 Walkthrough (`DAY 2 PROGRESS.mp4`):** [Google Drive Recording](https://drive.google.com/file/d/1Chb3USdz_JYt0crQWMez___fJyPtp5xQ8/view?usp=sharing)
* **Verification Evidence (5 Screenshots):** [Google Drive Folder](https://drive.google.com/drive/folders/1hVrHuzzifknj5StNpYgO7wcyJeOQ91zu?usp=sharing)

## Architecture & Key Capabilities

* **Board & Task Workflows:** Multi-board workspaces (such as `demo`) supporting task creation, links, labels, comments, file attachments, and Google Calendar integration.
* **Role-Based Access Control (RBAC):** `src/components/MembersAccessPage.jsx` enforces strict ownership verification (`currentUser.id === boardOwnerId`), handles `403` / `42501` responses inline, and avoids optimistic mutations.
* **Auth State Hygiene:** `src/App.jsx` subscribes to `onAuthStateChange` and resets cached `boards`, `boardStats`, `activeBoardId`, `currentView`, `columns`, `tasks`, and `taskModalState` on `SIGNED_OUT` or user ID transitions.
* **Database Enforcement:** Supabase Row-Level Security (RLS) policies scope access across boards, board memberships, and tasks.

## Security & Hosting Notes

* **Content Security Policy:** `<meta http-equiv="Content-Security-Policy">` in `index.html` restricts origins to `'self'`, Supabase (`https://*.supabase.co`, `wss://*.supabase.co`), and Google Fonts (`https://fonts.googleapis.com`, `https://fonts.gstatic.com`), while disabling `object-src` and confining `base-uri` and `form-action` to `'self'`.
* **Source Maps:** Production builds keep `build.sourcemap: false` in `vite.config.js` so source maps are not published in `dist/`.
* **GitHub Pages Limitation:** GitHub Pages does not support custom HTTP response headers. Directives such as `frame-ancestors`, `X-Frame-Options`, `Cross-Origin-Opener-Policy` (COOP), and strict HSTS require hosting platforms capable of custom response headers (e.g., Cloudflare Pages, Vercel, or Netlify).

## QA & AppSec Verification Summary

| ID | Area | Status | Outcome |
| :--- | :--- | :--- | :--- |
| **E-01** | UI Role-Gating | Fixed | Strict `isOwner` checks and inline error handling in `MembersAccessPage.jsx`. |
| **E-02** | Auth State Caching | Fixed | Full workspace and modal state reset on account switch in `App.jsx`. |
| **E-03** | DB Ownership Sync | Fixed | Aligned `boards.owner_id` with `board_members.user_id` (`role = 'owner'`) in Supabase. |
| **E-04** | Cross-Account RLS & Revocation | Passed | Post-revocation checks returned `200 []` across board, task, member, and role-escalation queries. |
| **E-05** | QA Console Typo | Closed | Replaced placeholder board ID (`22P02`) with target UUID; no application defect. |

## Repository Layout

```text
.
├── .github/workflows/
├── docs/
│   └── DAY2_DAY3_QA_APPSEC_REPORT.md
├── public/
├── src/
│   ├── App.jsx
│   └── components/
│       └── MembersAccessPage.jsx
├── supabase/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.js
└── README.md
```
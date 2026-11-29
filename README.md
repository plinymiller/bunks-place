# Bunk's Place (public archive)

Static front end for the Bunk's Place archive, served by GitHub Pages from the `gh-pages` branch.
Data and photos live in Supabase (schema `bunks`, Storage bucket `bunks-media`).

- `index.html`, `app.js`, `styles.css`: the site (no build step, hash routes such as `#/archive`, `#/obituaries`, `#/columns`).
- `config.js`: Supabase URL and the publishable (anon) key. Row Level Security allows anonymous read-only access to published rows; no anonymous writes.
- `supabase/schema.sql`: tables, grants and RLS policies.

The `main` branch still holds the original static archive files and was not changed.
Member sign-in, the guestbook, the shop and admin tools are not in this release.

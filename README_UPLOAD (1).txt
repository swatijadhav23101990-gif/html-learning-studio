HTML Learning Studio – updated deployment files

Upload these three files to the root of your existing GitHub repository:
- index.html
- app.js
- styles.css

IMPORTANT:
- Do NOT replace your existing config.js. It contains your Supabase project URL and public/publishable key.
- Do NOT upload a Supabase secret/service_role key to the website.
- The updated index.html uses app.js?v=3 and styles.css?v=3 to avoid stale browser caching.

After uploading/committing, wait for GitHub Pages to deploy. Open the site, sign out, hard refresh (Ctrl+Shift+R), and sign in again. The teacher navigation button is shown when the signed-in profile role is teacher. Clicking it opens the dashboard.

If the dashboard opens but reports an RLS/permission error, the remaining correction is in Supabase Row Level Security policies; this code does not bypass database security.

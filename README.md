# HTML Learning Studio — GitHub Pages + Supabase

Responsive teaching dashboard for Web Technologies (P4811). Includes 8 HTML lessons, a sandboxed live editor/preview, 5-question quiz, student portfolio checklist, account sign-in/sign-up, cloud-saved progress and teacher class-progress view.

## Architecture
- GitHub Pages hosts the static HTML/CSS/JS frontend.
- Supabase Auth manages student/teacher sign-in.
- Supabase Postgres stores profiles and progress with Row Level Security.
- Never put a Supabase `service_role` or secret key in browser code. Use only the anon/public key.

## 1. Set up Supabase
1. Create a project at https://supabase.com/.
2. In the project, open SQL Editor → New query.
3. Copy and run all of `supabase/schema.sql`.
4. Open Project Settings → API (or API Keys). Copy the Project URL and anon/public key.
5. Paste those values into `config.js`, replacing `YOUR_SUPABASE_PROJECT_URL` and `YOUR_SUPABASE_ANON_KEY`.
6. In Authentication → Providers, enable Email. Decide whether email confirmation is required for your class.

## 2. Publish on GitHub Pages
1. Sign in at https://github.com/ and create a repository named `html-learning-studio`.
2. Extract this ZIP on your computer.
3. Upload the CONTENTS of the extracted folder to the repository root: `index.html`, `styles.css`, `app.js`, `config.js`, `.nojekyll`, and the `supabase` folder. Do not upload a nested parent folder.
4. Commit to the `main` branch.
5. Open repository Settings → Pages.
6. Under Build and deployment, select “Deploy from a branch”, branch `main`, folder `/ (root)`, then Save.
7. After deployment, your URL will be `https://YOUR-GITHUB-USERNAME.github.io/html-learning-studio/`.
8. In Supabase Authentication → URL Configuration, set Site URL to that URL and add the same URL to Redirect URLs.
9. Open the site and test student registration/sign-in.

## 3. Create the teacher account
1. Register the teacher email using the site's Create student account tab.
2. Confirm the email if email confirmation is enabled, then sign in once to create the profile row.
3. In Supabase SQL Editor, run this separately, replacing the email:
   ```sql
   update public.profiles p set role='teacher'
   from auth.users u where p.id=u.id and u.email='YOUR_TEACHER_EMAIL@example.com';
   ```
4. Sign out and sign back in. The Teacher Dashboard tab will appear.
New registrations are always assigned `student`; students cannot promote themselves.

## 4. Test
- Student can register, sign in and sign out.
- Lesson completion remains saved after refresh and on another device.
- HTML editor runs code in a sandboxed iframe.
- Quiz feedback and project checklist work.
- Teacher sees aggregate class progress.
- Student does not see the teacher dashboard.

## Notes
- GitHub Pages is static hosting; Supabase provides the backend.
- Progress is account-based and cloud-saved. The teacher view currently shows lesson and project completion counts.
- Quiz answers are currently practice-only and are not saved as graded attempts.
- Student HTML files are not uploaded or submitted to the teacher in this version.
- The preview iframe sandbox should not be removed.
- For institutional deployment, review privacy requirements, email/SMTP settings, backups and account access policies.

# Go-live steps (about 20 minutes)
1. Create a free Supabase project (his own account). Authentication > Providers > Email: turn OFF "Confirm email".
2. SQL Editor: paste schema.sql and run. Fix any error it shows (it has not been run on a real project yet).
3. Settings > API: copy Project URL and the anon public key into config.js. Never the service_role key.
4. Put the folder on Netlify (drag and drop). Open the site, sign up with the owner phone.
5. In SQL Editor run once (owner phone in +20 format, typed only here, never in the code):
   update public.profiles set role='owner', status='active', approval_code=null where phone='+20XXXXXXXXXX';
6. Log in. The admin panel opens. Add admins from the Team tab.
Preview without a server: open index.html?demo=admin or ?demo=student (served over http).
Video credit (CC BY 4.0): CramBetter.com, UNC Kenan Stadium aerial, Wikimedia Commons (shown in the footer).

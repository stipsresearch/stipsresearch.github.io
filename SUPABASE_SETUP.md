# Supabase account setup

The site uses Supabase Auth for sign-in and a protected `profiles` table for student, staff, and administrator access. New email/password and Microsoft sign-ups always receive the student role. The browser never receives an administrative secret.

## Configure the project

1. Create a Supabase project.
2. In **Project Settings → API**, copy the **Project URL** and the **anon/public key** into `supabase-config.js`:

   ```js
   window.STIPS_SUPABASE_CONFIG = {
       url: "https://your-project-ref.supabase.co",
       anonKey: "your-public-anon-key"
   };
   ```

   The anon/public key is designed to be sent to browsers. `supabase-config.js` must be included in the deployed site for sign-in to work, so do not exclude it from your deployment or Git commit. Never use or publish the `service_role` key; protect data with the database's Row Level Security policies.
3. In **Authentication → URL Configuration**, set the site URL and add the local development URL and deployed GitHub Pages URL to the allowed redirect URLs. Serve the site through a local web server (such as VS Code Live Server); authentication redirects do not work reliably from a `file://` URL.
4. In **SQL Editor**, run all of `supabase-schema.sql`.
5. In **Authentication → Providers**, configure email/password. Email confirmation is recommended. Microsoft sign-in is optional; enable the Azure provider and configure its Supabase callback URL in Microsoft Entra before using the button.

## Promote the first administrator

1. Open the site on its configured URL and create the account that should become the administrator. Confirm its email if confirmation is enabled.
2. In Supabase **SQL Editor**, run the following after replacing the email with that account's email:

   ```sql
   update public.profiles
   set role = 'admin', is_active = true
   where email = lower('admin@example.com');
   ```

3. Verify that exactly the intended account was updated, then sign in again. The **Manage Accounts** navigation appears for administrators.

Do not add an admin role selector to public sign-up. The database trigger assigns `student` regardless of submitted metadata, and role/status changes go through the administrator-only `admin_update_profile` function. It also prevents changing your own role/status and protects the last active administrator.

Administrators can promote students to Proware Staff or another administrator, and suspend or reactivate accounts. Deleting Auth users is intentionally not exposed in the browser.

## Publish Proware schedule dates

Run the updated `supabase-schema.sql` in the Supabase SQL Editor to create the shared calendar table and its access policies. Active Proware Staff and Administrators can publish and remove dates from the home-page calendar; active signed-in students can view those dates. Each entry includes a date, event name, and type.

## Troubleshooting account creation

If sign-up reports **Database error saving new user**, the Auth request reached Supabase but a database trigger failed while creating the profile. Open a fresh SQL Editor query and run `supabase-schema.sql` again; it adds the account columns to an existing `profiles` table as well as refreshing the trigger. Student IDs must be unique.

If it still fails, check **Logs → Postgres** for the first `ERROR` at the signup time. SQLSTATE `25P02` only means a previous statement in the transaction already failed; the earlier error is the useful one.

# Database setup

STIPS keeps its data in Supabase. This update adds one table, `stock_levels`, so that a count changed by Proware staff shows up for every student. It has to be created once.

Until then the site still works, but each count change stays in the browser that made it, and the site shows a notice saying so.

## Set up the current project

You need access to the Supabase project named in [`supabase-config.js`](supabase-config.js). You can do this before or after merging.

1. Open the project at [supabase.com/dashboard](https://supabase.com/dashboard).
2. Go to **SQL Editor** and start a new query.
3. Paste in everything from [`supabase-stock.sql`](supabase-stock.sql) and press **Run**. If Supabase warns about the query, that is because the file replaces its own access rules and trigger (`drop policy if exists`, `drop trigger if exists`). It does not delete any data.
4. In another new query, check the result:

   ```sql
   select count(*) as sizes, sum(quantity) as pieces from public.stock_levels;
   ```

   Straight after the first run this shows **43 sizes** and **367 pieces**.
5. Sign in to STIPS with a Proware staff or administrator account and open **Manage**. It should say "Saved for everyone".
6. **Replace the starting counts with the real ones.** They are the sample numbers the old site showed, not a real stock count.
7. Change one count, then sign in with a student account in another browser and check that the new number appears.

The file is safe to run again. It never overwrites counts that are already there.

## Who can do what

The database enforces these rules, not just the page.

| Account | See counts | Change counts |
|---|---|---|
| Signed out | No | No |
| Student | Yes | No |
| Proware staff | Yes | Yes |
| Administrator | Yes | Yes |
| Suspended | No | No |

Nobody can delete a stock row from the site. The database also records who last changed each count, and when.

## Start with a new Supabase project

Only needed if you are replacing the current project.

1. Create the project in Supabase.
2. Run `supabase-schema.sql` in the SQL Editor first. It creates accounts, roles and calendar dates. That file is listed in `.gitignore`, so it is **not in this repository**: get it from whoever set up the current project.
3. Run [`supabase-stock.sql`](supabase-stock.sql).
4. Put the new project URL and its **publishable (anon) key** in `supabase-config.js`. That key is meant to be public. Never put the `service_role` or secret key there.
5. In **Authentication → URL Configuration**, set the site URL to `https://stipsresearch.github.io/` and add the same address to the redirect URLs. Email confirmation, password reset and Microsoft sign-in links all return there.
6. For **Continue with Microsoft**, turn on the Azure provider in Supabase's authentication settings and connect it to a Microsoft Entra app registration.
7. Create an account on the site, then make it the first administrator, using that account's email:

   ```sql
   update public.profiles
   set role = 'admin', is_active = true
   where email = lower('admin@example.com');
   ```

   After that, change everyone else's access from **Accounts** on the site.

## If something goes wrong

| What you see | What to do |
|---|---|
| `relation "public.profiles" does not exist` when running the file | The accounts setup is missing. Run `supabase-schema.sql` first. |
| Manage still says counts are saved in this browser only | Check that the file ran in the project named in `supabase-config.js`, then reload. If the table exists, run `notify pgrst, 'reload schema';` in the SQL Editor and reload again. |
| "The latest counts couldn't load" | The site could not read the table. Check the connection, and check that the Supabase project is not paused. |
| Staff changes are rejected | The account must be active and set to Proware staff or Administrator in **Accounts**. |
| Counts save but other open pages do not update until reloaded | Run `supabase-stock.sql` again. Its last step turns on live updates for the table. |

## Undo

This deletes every shared count. The site goes back to saving counts in each browser.

```sql
drop table if exists public.stock_levels;
drop function if exists public.stips_stamp_stock();
drop function if exists public.stips_has_access(boolean);
```

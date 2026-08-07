# Step 5: secure live-data setup

This stage does not change or publish the approved Step 1–4 interface. It prepares the live database and access rules.

## What remains public

The family graph can read only: name, optional name, branch, spouse, father, and mother relationships. Birth dates, mobile numbers, email addresses, locations, notes, photo-storage paths, submissions, and admin information are not returned to anonymous visitors.

## What requires email OTP

- Opening private member details
- Adding or suggesting a correction
- Viewing a user's own submissions
- Admin review, direct correction, and eligible deletion

## Free Supabase project setup

1. Create one Supabase Free project.
2. In **SQL Editor**, run `schema.sql`, then `migrations/003_step5_secure_live_data.sql`.
3. In **Authentication > Providers > Email**, keep email OTP enabled.
4. Change the email template from a magic link to the six-digit token by using `{{ .Token }}`.
5. Add the local URL and the final GitHub Pages URL under **Authentication > URL Configuration**.
6. Copy only the Project URL and publishable key into a local `.env`. Never copy a secret or `service_role` key into this repository or website.

## Approve the first administrator email

The approved first administrator is `rk2011ve@gmail.com`. The Step 5 migration adds it automatically. To restore or confirm it manually, run:

```sql
insert into public.family_access (family_id, email, role)
select id, 'rk2011ve@gmail.com', 'admin'
from public.families
where slug = 'bhaggu-family-tree'
on conflict (family_id, email) do update
set role = 'admin', enabled = true;
```

The administrator then requests an OTP in the app. After verification, the app calls `claim_family_access()` and receives the server-authorized admin role.

Add regular family members in the same way with role `member`. An unapproved email may view the public tree but cannot access private details or submit updates.

## GitHub safety

The final GitHub Pages build may contain the Supabase Project URL and publishable key. That key is designed for browser use and is restricted by row-level security. A secret or `service_role` key must never be placed in `.env`, HTML, JavaScript, GitHub, screenshots, or chat.

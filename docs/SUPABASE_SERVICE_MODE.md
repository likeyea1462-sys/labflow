# LABFLOW Supabase service mode

## Environment

Copy `.env.example` to `.env` and set:

```env
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
EXPO_PUBLIC_USE_MOCK=false
```

Never expose the service-role key in the Expo client.

## Database setup

Apply migrations in numeric order (`001` through `007`) with the Supabase CLI or Dashboard SQL editor. Migrations `006` and `007` must both be applied: `006` creates assignment/transfer data and approval RPCs; `007` adds service-mode project creation, atomic assignment confirmation, server-validated transfer creation, realtime publication, and supporting RLS.

For every test user:

1. Create a Supabase Auth user.
2. Insert a `profiles` row using the same UUID as `auth.users.id`.
3. Add an approved `lab_members` row with `professor` or `researcher` role.
4. Add active `room_members` rows for participating students.

Project members are selected from active room members. The client never assigns roles and never uses a service-role credential.

## Verification

Use separate browser profiles for professor, student A, and student B. Confirm that assignment and transfer changes survive a full reload and sign-out/sign-in. Also verify in the Supabase table editor that `personal_tasks.id` remains unchanged after transfer; this is what preserves comments and progress history.

For local UI-only testing, keep `EXPO_PUBLIC_USE_MOCK=true`. Service mode uses a separate persistence key and starts with empty collections, so demo rows are not shown as database rows.

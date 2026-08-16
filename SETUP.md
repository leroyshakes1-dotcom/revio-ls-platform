# Revio x L.S Performance Platform Setup

This guide covers the necessary environment variables and database setup for the Revio x L.S Performance platform.

## 1. Required Environment Variables

You need to set up the following environment variables. In local development, create a `.env.local` file. For production, add these to your Vercel project settings.

- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anonymous API key.
- `RESEND_API_KEY`: API key for sending transactional emails. Get a free one at [resend.com](https://resend.com).
- `STAFF_EMAIL`: The designated email address for receiving staff notifications. Default: `revioautomotivecc@gmail.com`
- `YOUTUBE_API_KEY`: Google Cloud Console API key for YouTube Data API v3 (free).
- `YOUTUBE_CHANNEL_ID`: Your YouTube channel ID (Find in YouTube Studio > Customization > Basic Info).
- `NEXT_PUBLIC_OWNER_WEBHOOK_URL`: *(Optional)* Webhook URL for immediate Slack/WhatsApp notifications for leads or submissions.

## 2. Running the Database Migration

To set up your database schema, tables, Row Level Security (RLS) policies, and user triggers, follow these steps:

1. Open your [Supabase Dashboard](https://supabase.com/dashboard) and log into your project.
2. From the left sidebar menu, click on the **SQL Editor**.
3. Click on **New Query**.
4. Open the `supabase-migration.sql` file in the root of this project, and copy its entire contents.
5. Paste the SQL into the Supabase SQL Editor.
6. Click **Run** (or press Cmd/Ctrl + Enter) to execute the migration.

## 3. Setting the First Staff/Admin User

By default, any new user that signs up will automatically be assigned the `customer` role via our database triggers. To manage the platform (vehicles, leads, etc.), you need an `admin` or `staff` account.

1. Sign up for an account on your live app or local development server.
2. Go back to your Supabase **SQL Editor**.
3. Run the following command (replace `your@email.com` with the email you signed up with):

```sql
UPDATE public.profiles SET role='admin' WHERE email='your@email.com';
```

You will now have full admin access when logged into the platform.

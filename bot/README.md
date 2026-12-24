# NEXORA Discord Shop Bot

The bot creates products as **drafts** and shows an ephemeral preview with a Publish button. Nothing appears in the public shop until an allow-listed admin confirms.

## Commands

- `/product add` — name, category, EUR price, description and image attachment; creates a draft and preview.
- `/product list` — list recent products and statuses.
- `/product publish id:<uuid>` — publish an existing draft.
- `/product unpublish id:<uuid>` — hide a product.
- `/product delete id:<uuid>` — permanently delete a product.

Only Discord user IDs in `NEXORA_ADMIN_DISCORD_IDS` may use commands. The guild ID is configured separately. Do not use Administrator permission for the bot.

## Setup

1. Apply `supabase/migrations/202612240001_nexora_products.sql` in the Supabase SQL Editor.
2. Deploy the Edge Function `supabase/functions/admin-products` as `admin-products`.
3. Configure Edge Function secrets: `NEXORA_BOT_API_SECRET`, `NEXORA_ADMIN_DISCORD_IDS`. Supabase supplies `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`; never expose the service-role key to Discord or the browser.
4. Set the environment variables from `.env.example` in a Node 20+ host. Install with `npm install`; start with `npm start`.
5. Add the bot to the NEXORA Discord server with the `bot` and `applications.commands` scopes. It only needs permission to use slash commands in the channel where admins operate it.
6. Set Discord Developer Portal **Server Members Intent** only if using the separate boost-tracking feature; this shop bot does not need it.

## Important current limitation

This commit prepares the secure catalog backend and Discord approval workflow. It does not yet connect the existing static shop pages to the published catalog. The public catalog read endpoint and storefront rendering are the next implementation step. Image attachments are referenced from Discord's HTTPS CDN; for long-term resilience, migrate them to a private/managed Supabase Storage workflow before launch.

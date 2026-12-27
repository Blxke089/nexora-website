# NEXORA Discord Shop Bot

The bot lets allow-listed admins manage products, subcategories and top categories directly in Discord. Product creation still uses a draft preview and explicit publish confirmation.

## Commands

### Products
- `/product add` — create a product draft with name, category, price, description and direct image attachment.
- `/product edit` — replace a product's main image by uploading a file.
- `/product list` — list recent products and statuses.
- `/product publish` / `/product unpublish` — publish or hide a product.
- `/product delete` — permanently delete a product.

### Subcategories
- `/category list` — show all subcategories.
- `/category create` — create a subcategory, assign its parent top category, and optionally attach an image.
- `/category edit` — rename, reassign, update description/sort order, and optionally replace its image.
- `/category delete` — delete a subcategory only when it has no products.

### Top categories
- `/topcategory list` — show all top categories.
- `/topcategory create` — create a top category with optional description, sort order and image attachment.
- `/topcategory edit` — rename or update description/sort order and optionally replace its image.
- `/topcategory delete` — delete a top category only when it has no subcategories.

## Image uploads

For product, subcategory and top-category images, attach a PNG, JPG or WEBP file directly in the slash command. Maximum file size is 8 MB. No image URL is needed. The Edge Function validates and copies the Discord upload into the public NEXORA Supabase Storage bucket, using separate folders for products, categories and top categories.

## Setup

1. Apply the existing migrations for products, shop categories and top categories.
2. Apply `supabase/migrations/202612270001_nexora_product_image_storage.sql` to create the public image bucket.
3. Apply `supabase/migrations/202612270002_nexora_category_images.sql` to add image and display fields to subcategories.
4. Deploy `supabase/functions/admin-products` as the `admin-products` Edge Function.
5. Configure Edge Function secrets: `NEXORA_BOT_API_SECRET` and `NEXORA_ADMIN_DISCORD_IDS`. Supabase supplies `SUPABASE_URL`; configure `NEXORA_SUPABASE_SERVICE_ROLE_KEY` with the service-role key. Never expose this key to Discord or the browser.
6. Set the bot environment variables from `.env.example`: `DISCORD_BOT_TOKEN`, `DISCORD_CLIENT_ID`, `DISCORD_GUILD_ID`, `NEXORA_ADMIN_DISCORD_IDS`, `NEXORA_API_URL` (the deployed Edge Function URL) and `NEXORA_BOT_API_SECRET`.
7. Install dependencies with `npm install` and start the bot with `node index.js`. On startup it registers the three guild command groups: `/product`, `/category` and `/topcategory`.
8. Add the bot with the `bot` and `applications.commands` scopes. It only needs permission to use slash commands in the admin channel.

Only Discord user IDs in `NEXORA_ADMIN_DISCORD_IDS` may use management commands. Do not grant the bot Administrator permission.

## Railway deployment

Deploy only the `bot` directory as a Railway service:

1. In Railway, create a project with **Deploy from GitHub repo** and select `Blxke089/nexora-website`.
2. Open the new service's **Settings** and set **Root Directory** to `/bot`.
3. Set the **Start Command** to `npm start`. The package start script runs `node index.js`; Railway injects environment variables directly, so no local `.env` file is needed.
4. Add the six variables listed in `bot/.env.example` under **Variables**. Copy their values from your existing local `bot/.env`; do not commit or share that file. Keep `NEXORA_API_URL` exactly as the deployed Supabase Edge Function URL.
5. Deploy and check the service logs for the bot's successful Discord login.

After the first successful Railway deployment, stop the bot on the PC so that two copies do not run at the same time. Railway will automatically redeploy when new commits reach the connected branch.

## Current limitation

These commands manage the Supabase records and image URLs. The public storefront must read the corresponding `shop_categories.image_url` and `shop_top_categories.image_url` fields to display the uploaded category artwork.

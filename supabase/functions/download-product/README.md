# NEXORA protected test download

The function checks all of the following before returning the temporary TXT test file:

1. A valid Supabase website session.
2. A linked Discord identity on that Supabase account.
3. Membership of the linked Discord account in the NEXORA guild.
4. The requested product exists, is published, and is free.

## Deploy

From the repository root with the Supabase CLI linked to the NEXORA project:

```bash
supabase functions deploy download-product --no-verify-jwt
```

The function intentionally handles missing sessions itself so the website can show its login popup.

## Required Edge Function secrets

- `DISCORD_BOT_TOKEN`: the NEXORA bot token (set in Supabase Edge Function secrets; never put it in website code).
- `NEXORA_SUPABASE_SERVICE_ROLE_KEY`: existing server-only service role secret.

The function uses Supabase's standard `SUPABASE_URL` and `SUPABASE_ANON_KEY` runtime variables. The guild ID defaults to the current NEXORA server ID `1420022920767475785`; optionally override it with `NEXORA_DISCORD_GUILD_ID`.

In Discord Developer Portal, enable the **Server Members Intent** for the bot. The bot must be a member of the NEXORA server.

## Test

Open the published free product detail page and click **Testdownload starten**.

- Logged out: the website shows the login link.
- Logged in but Discord not linked: the website points to the profile's Discord connection flow and server invite.
- Linked Discord account not in the server: the website shows the server invite.
- Both requirements met: the browser downloads `NEXORA-Testdownload.txt`.

This is a temporary proof-of-flow file. Replace the response body with a private Supabase Storage object and short-lived signed URL when the real product package is ready.

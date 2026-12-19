# NEXORA Security checklist

This repository is a static GitHub Pages frontend. Browser code and anything shipped in HTML/JavaScript is public. A publishable Supabase key is expected to be visible in the browser; it is **not** an authorization boundary. Never put a Supabase service-role/secret key, Discord bot token, payment secret, or private download URL in this repository.

## Current audit status

- [x] Profile avatar rendering now accepts only HTTPS images from Discord's known CDN hosts and creates the image element with DOM APIs.
- [x] Profile text fields are rendered with `textContent` (keep this pattern for user-controlled values).
- [ ] Supabase database policies have not been audited from this repository. This is the highest-priority outstanding check.
- [ ] Supabase Storage bucket privacy and download authorization have not been verified.
- [ ] Supabase Auth project settings (password policy, email confirmation, redirect allow-list, rate limits, MFA) have not been verified.
- [ ] No server-side checkout, entitlement, admin, or download authorization has been implemented/verified.

## Required before accepting customers

### 1. Database / Row Level Security

In Supabase, inspect every table exposed through the Data API. Enable RLS on all customer, profile, order, entitlement, and license tables. Add least-privilege policies so authenticated users can read only their own records, and can update only explicitly permitted profile fields on their own row.

Do **not** let a browser client set or change any trusted field such as `is_admin`, `role`, `vip`, `paid`, `order_status`, `download_entitled`, `license_key`, or product price. Admin and purchase state must be written only by trusted server-side code using a secret stored outside the repository. Never rely on hidden buttons or frontend checks.

Before applying policies, inspect the real schema and existing policies. Do not paste generic SQL blindly: policy expressions must match the actual table names, columns, and intended business rules.

### 2. Downloads and Storage

Keep paid product files in a private Supabase Storage bucket (or another private object store). Issue short-lived signed URLs only after a server-side entitlement check. Do not place paid files in this public GitHub Pages repository or expose permanent storage URLs.

### 3. Authentication

In Supabase Auth settings:
- Require email confirmation for email/password sign-up.
- Use a strong password policy and enable breached-password protection if available on the project plan.
- Restrict Site URL and redirect URLs to the real production domains actually in use.
- Keep provider credentials and all secret keys in Supabase/provider secret settings, never in frontend files.
- Review rate limits and enable MFA for privileged/admin accounts.

### 4. Admin access

Do not infer admin status from user-editable metadata, localStorage, URL parameters, or a client-side profile row. Enforce admin permissions in a server-side function and keep the allow-list/role assignment in a protected database table or trusted server configuration.

### 5. Frontend safety

- Render untrusted values with `textContent` and DOM methods, not string-built `innerHTML`.
- Validate URL schemes and allowed hosts before assigning user-controlled URLs to `src` or `href`.
- Keep dependencies pinned to reviewed versions and update them deliberately.
- Do not add a Content Security Policy until it has been tested against the site's inline scripts/styles and external assets; a broken policy can disable login or page functionality.

## Important limitation

A GitHub Pages-only frontend cannot securely keep secrets or independently enforce purchases, VIP status, admin access, or protected downloads. Those checks must run in a trusted backend (for example Supabase Edge Functions) with secrets stored as server-side environment variables.

This checklist records what still needs access to the Supabase project and its actual schema. A repository-only review cannot certify the database or authentication configuration.

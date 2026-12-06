# Luxurious X — Website starter

A responsive premium storefront starter for Luxurious X.

## Files
- `index.html` — storefront structure
- `styles.css` — responsive black, cream and gold styling
- `app.js` — Supabase catalogue connection and local shopping bag

## Connect Supabase
1. Open `app.js`.
2. Replace `PASTE_YOUR_SUPABASE_PROJECT_URL_HERE` with the project's URL.
3. Replace `PASTE_YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY_HERE` with the public publishable key (or legacy anon key).
4. Save and commit the file.

Only a public publishable/anon key may be used in browser code. Never put a `service_role` key, secret key, database password, or M-Pesa credentials in this repository.

## Database safety before public launch
Row-level security controls rows, not individual columns. The products table includes private sourcing fields such as supplier cost and supplier ID. Before launch, ensure anonymous users cannot read those private columns. Prefer moving private sourcing information into an admin-only table and exposing only customer-safe product fields through a public view or carefully restricted database permissions. Test access using a non-admin session.

## Current limitations
- Shopping bag is local to the browser.
- Checkout is intentionally disabled.
- No M-Pesa payment processing is included.
- Do not accept customer payments until stock, delivery charges, secure server-side order creation, and verified M-Pesa payment callbacks are implemented.
- Worldwide availability, shipping, duties/taxes, and M-Pesa coverage must be confirmed before launch.

## Suggested next milestone
Connect Supabase, verify the public catalogue only exposes customer-safe data, then arrange a secure hosting preview. Keep the repository private while configuring it.

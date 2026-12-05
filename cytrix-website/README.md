# CYTRIX Technology Solutions website

A responsive static website for CYTRIX, ready for GitHub and Netlify.

## Files
- `index.html` — main website and Netlify contact form
- `styles.css` — responsive styling and brand colours
- `script.js` — mobile navigation and footer year
- `success.html` — form submission confirmation
- `assets/logo-*.png`, `assets/favicon.png` — CYTRIX logo files and browser icon

## Deploy
1. Create a GitHub repository named `cytrix-website`.
2. Upload all files and folders in this project to the repository root.
3. In Netlify, choose **Add new site → Import an existing project** and connect GitHub.
4. Select `cytrix-website`. Build command: leave blank. Publish directory: `.`.
5. Deploy. In Netlify **Forms**, enable form detection and redeploy if prompted.
6. In Netlify **Domain management**, add `cytrix-tech.com` and follow the DNS instructions shown there.

## Before launch
- Test the contact form after Netlify form detection is enabled.
- Confirm the domain's DNS records exactly match Netlify's instructions.
- Add verified public phone, business email and social links when ready.
- Replace or expand portfolio items with approved project descriptions and screenshots.

The site does not include a custom backend. The enquiry form uses Netlify Forms after deployment.

## Online payments (PayPal)
All prices (USD) and PayPal settings are in `config.js`.

**Quick start (works on any host, PayPal + Visa/Mastercard cards)**
1. developer.paypal.com → Apps & Credentials → create a REST app → copy the *Client ID*.
2. Put it in `config.js` → `paypal.clientId`. Keep `env: 'sandbox'` while testing with PayPal sandbox accounts.
3. When ready for real money: use the *Live* Client ID and set `env: 'live'`.

**Secure mode + Google Pay (recommended for production, needs Netlify)**
1. In Netlify → Site settings → Environment variables add `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_ENV` (`sandbox` or `live`).
2. Set `paypal.useServer: true` in `config.js`. Prices are then validated on the server (customers cannot alter them) and Google Pay appears where eligible.
3. Google Pay must be enabled on your PayPal business account (PayPal dashboard → Pay with Google Pay).

3-D Secure: PayPal asks the customer's bank to verify only when the card requires it; other cards pay straight away.
Paid orders are also recorded in Netlify Forms ("order") once deployed on Netlify.

## Hero photo
The hero loads a stock photo from Unsplash. To use your own, change the `src` of `.hero-photo img` in `index.html`.

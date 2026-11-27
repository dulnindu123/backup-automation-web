# International Payment Gateway & Customer Portal Setup Guide

This site is architected for **zero-secret static hosting on GitHub Pages**. Never place secret API keys (`sk_live_*`, webhook secrets, etc.) in client-side JavaScript.

## Go Live in 3 Steps

### 1. Create Hosted Payment Links & Customer Portals
- **Stripe Global (135+ currencies, Cards, Apple Pay, Google Pay, SEPA):**
  1. In Stripe Dashboard → **Payment Links**, create 6 links (`Starter`, `Pro`, `Enterprise` × `Monthly` & `Annual`).
  2. Enable **Stripe Customer Portal** (Settings → Billing → Customer Portal) and copy your hosted portal login URL.
- **Paddle or Lemon Squeezy (Recommended for Worldwide Tax / VAT / GST):**
  1. Create your 3 subscription products (`Monthly` + `Annual`).
  2. Copy each hosted checkout URL — VAT/GST invoices & license keys are handled automatically across 190+ countries.
- **PayPal Worldwide (200+ Markets):**
  1. Create Subscription Plans in PayPal Business Dashboard and copy each subscription URL.

### 2. Update `js/config.js`
Paste your live URLs into `window.VAULTGUARD_CONFIG.gateways` inside `js/config.js`, then change:
```js
demoMode: false
```

### 3. Commit & Push to `main`
GitHub Pages automatically redeploys your live international storefront within ~60 seconds.

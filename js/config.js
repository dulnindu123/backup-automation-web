/**
 * VaultGuard Backup Automation — International Payment & Portal Configuration
 * ---------------------------------------------------------------------------
 * SAFE FOR GITHUB PAGES (STATIC HOSTING):
 * Never place secret API keys (e.g., sk_live_*) in this file.
 * Paste ONLY public Hosted Payment Links & Hosted Customer Portal URLs below,
 * then set `demoMode: false` to accept live international payments worldwide.
 */
window.VAULTGUARD_CONFIG = {
  brandName: "VaultGuard Backup Automation",
  supportEmail: "support@vaultguard-backup.example",
  demoMode: true,
  // Optional: Paste a Formspree, Web3Forms, or Google Apps Script webhook URL for live Quote/Contact emails
  leadEndpoint: "", // Set to false after pasting your live Stripe / Paddle / PayPal URLs

  // Supported international display currencies (approximate FX for UI display;
  // final settlement & local VAT/GST are calculated by Stripe / Paddle / PayPal at checkout)
  currencies: {
    USD: { symbol: "$", rate: 1.0, label: "USD ($)" },
    EUR: { symbol: "€", rate: 0.92, label: "EUR (€)" },
    GBP: { symbol: "£", rate: 0.79, label: "GBP (£)" },
    AUD: { symbol: "A$", rate: 1.53, label: "AUD (A$)" },
    LKR: { symbol: "Rs ", rate: 295.0, label: "LKR (Rs)" }
  },

  plans: {
    starter: {
      id: "starter",
      name: "Starter",
      monthlyUsd: 29,
      annualUsd: 23, // 20% off billed annually ($276/yr)
      servers: "Up to 2 Windows / SQL Servers",
      description: "Essential automated SQL & file backups with instant email alerts for small businesses."
    },
    pro: {
      id: "pro",
      name: "Pro",
      monthlyUsd: 79,
      annualUsd: 63, // 20% off billed annually ($756/yr)
      servers: "Up to 10 Windows / SQL Servers",
      description: "Full SQL maintenance, cloud sync verification, fleet reporting, and priority support."
    },
    enterprise: {
      id: "enterprise",
      name: "Enterprise",
      monthlyUsd: 199,
      annualUsd: 159, // 20% off billed annually ($1,908/yr)
      servers: "Unlimited Servers + Multi-Site Fleet",
      description: "Dedicated multi-tenant isolation, custom SLA alerts, audit exports, and 24/7 engineering."
    }
  },

  // Replace these placeholder URLs with your live hosted checkout links
  gateways: {
    stripe: {
      name: "Stripe Global",
      badge: "Cards, Apple Pay, Google Pay, SEPA",
      description: "135+ currencies with instant invoice receipts and Stripe Customer Portal.",
      links: {
        starter_monthly: "https://buy.stripe.com/REPLACE_STARTER_MONTHLY",
        starter_annual: "https://buy.stripe.com/REPLACE_STARTER_ANNUAL",
        pro_monthly: "https://buy.stripe.com/REPLACE_PRO_MONTHLY",
        pro_annual: "https://buy.stripe.com/REPLACE_PRO_ANNUAL",
        enterprise_monthly: "https://buy.stripe.com/REPLACE_ENTERPRISE_MONTHLY",
        enterprise_annual: "https://buy.stripe.com/REPLACE_ENTERPRISE_ANNUAL"
      },
      portalUrl: "https://billing.stripe.com/p/login/REPLACE_CUSTOMER_PORTAL"
    },
    paddle: {
      name: "Paddle / Lemon Squeezy",
      badge: "Global VAT/GST Included (190+ Countries)",
      description: "Merchant of Record: handles international sales tax, VAT invoices, and license keys automatically.",
      links: {
        starter_monthly: "https://checkout.lemonsqueezy.com/buy/REPLACE_STARTER_MONTHLY",
        starter_annual: "https://checkout.lemonsqueezy.com/buy/REPLACE_STARTER_ANNUAL",
        pro_monthly: "https://checkout.lemonsqueezy.com/buy/REPLACE_PRO_MONTHLY",
        pro_annual: "https://checkout.lemonsqueezy.com/buy/REPLACE_PRO_ANNUAL",
        enterprise_monthly: "https://checkout.lemonsqueezy.com/buy/REPLACE_ENTERPRISE_MONTHLY",
        enterprise_annual: "https://checkout.lemonsqueezy.com/buy/REPLACE_ENTERPRISE_ANNUAL"
      },
      portalUrl: "https://app.lemonsqueezy.com/my-orders"
    },
    paypal: {
      name: "PayPal Worldwide",
      badge: "200+ Markets & PayPal Balance",
      description: "Fast global checkout using PayPal balance, debit, or credit cards.",
      links: {
        starter_monthly: "https://www.paypal.com/webapps/billing/plans/subscribe?plan_id=REPLACE_STARTER_M",
        starter_annual: "https://www.paypal.com/webapps/billing/plans/subscribe?plan_id=REPLACE_STARTER_A",
        pro_monthly: "https://www.paypal.com/webapps/billing/plans/subscribe?plan_id=REPLACE_PRO_M",
        pro_annual: "https://www.paypal.com/webapps/billing/plans/subscribe?plan_id=REPLACE_PRO_A",
        enterprise_monthly: "https://www.paypal.com/webapps/billing/plans/subscribe?plan_id=REPLACE_ENT_M",
        enterprise_annual: "https://www.paypal.com/webapps/billing/plans/subscribe?plan_id=REPLACE_ENT_A"
      },
      portalUrl: "https://www.paypal.com/myaccount/autopay/"
    }
  }
};


(() => {
  const cfg = window.VAULTGUARD_CONFIG;
  const state = {
    billing: "monthly", // "monthly" | "annual"
    currency: "USD",
    selectedPlan: "pro",
    portalUser: null
  };

  /* ------------------------------------------------------------------------
     1. Dark Mode Toggle (modern-web-guidance: dark-mode-toggle)
     ------------------------------------------------------------------------ */
  const metaColorScheme = document.querySelector('meta[name="color-scheme"]');
  const themeBtn = document.getElementById("themeToggleBtn");

  const getSystemScheme = () =>
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

  const getStoredScheme = () => {
    try { return localStorage.getItem("color-scheme"); } catch (_) { return null; }
  };

  const applyMetaScheme = (val) => {
    metaColorScheme.content = val || "light dark";
  };

  themeBtn?.addEventListener("click", () => {
    const rendered = getStoredScheme() || getSystemScheme();
    const target = rendered === "dark" ? "light" : "dark";
    try {
      if (target === getSystemScheme()) {
        localStorage.removeItem("color-scheme");
        applyMetaScheme("light dark");
      } else {
        localStorage.setItem("color-scheme", target);
        applyMetaScheme(target);
      }
    } catch (_) {
      applyMetaScheme(target);
    }
  });

  window.addEventListener("storage", (e) => {
    if (e.key === "color-scheme") applyMetaScheme(e.newValue);
  });

  /* ------------------------------------------------------------------------
     2. Dialog Light-Dismiss Fallback (modern-web-guidance: light-dismiss-a-dialog)
     ------------------------------------------------------------------------ */
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (e) => { pressedOutside = outside(e, dialog); });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && outside(e, dialog)) dialog.close();
      });
    }
  }

  for (const dialog of document.querySelectorAll("dialog")) {
    dialog.addEventListener("close", () => {
      dialog.returnValue = "";
    });
  }

  /* ------------------------------------------------------------------------
     3. Accessible :user-invalid ARIA Sync (modern-web-guidance: validate-input-after-interaction)
     ------------------------------------------------------------------------ */
  const announcer = document.createElement("div");
  announcer.setAttribute("aria-live", "polite");
  announcer.classList.add("visually-hidden");
  document.body.append(announcer);

  let announceTimer;
  let announcedField;
  const flagged = new WeakSet();
  const announced = new WeakSet();

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
    else el.removeAttribute("aria-describedby");
  };

  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => n.replaceWith(`${n.getAttribute("aria-label")}: `));
    return copy.textContent.replace(/\s+/g, " ").trim();
  };

  const announceError = (el) => {
    const error = document.getElementById(el.dataset.error);
    if (!error) return;
    const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : "";
    clearTimeout(announceTimer);
    announcer.textContent = "";
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = label + spokenText(error);
    }, 450);
  };

  const syncAria = (el, shouldAnnounce = false) => {
    if (!el?.matches?.("input, select, textarea")) return;
    const invalid = CSS.supports("selector(:user-invalid)")
      ? el.matches(":user-invalid")
      : el.classList.contains("user-invalid-fallback");
    if (invalid) {
      if (shouldAnnounce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute("aria-invalid", "true");
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
      el.setAttribute("aria-invalid", "false");
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = "";
      }
    }
  };

  document.querySelectorAll("input, select, textarea").forEach((el) => syncAria(el));
  document.addEventListener("blur", (e) => syncAria(e.target, true), true);
  document.addEventListener("input", (e) => {
    if (e.target.hasAttribute?.("aria-invalid")) syncAria(e.target);
  });
  document.addEventListener("change", (e) => syncAria(e.target, true), true);
  document.addEventListener("invalid", (e) => {
    announced.add(e.target);
    e.target.classList.add("user-invalid-fallback");
    syncAria(e.target);
  }, true);

  /* ------------------------------------------------------------------------
     4. Pricing & International Currency Rendering
     ------------------------------------------------------------------------ */
  const formatPrice = (usdAmount) => {
    const c = cfg.currencies[state.currency] || cfg.currencies.USD;
    const converted = Math.round(usdAmount * c.rate);
    return `${c.symbol}${converted.toLocaleString("en-US")}`;
  };

  const renderPrices = () => {
    Object.values(cfg.plans).forEach((plan) => {
      const unitUsd = state.billing === "annual" ? plan.annualUsd : plan.monthlyUsd;
      const priceEl = document.querySelector(`[data-price="${plan.id}"]`);
      const noteEl = document.querySelector(`[data-note="${plan.id}"]`);
      if (priceEl) priceEl.textContent = formatPrice(unitUsd);
      if (noteEl) {
        noteEl.textContent = state.billing === "annual"
          ? `Billed annually (${formatPrice(unitUsd * 12)}/yr) • ${plan.servers}`
          : `Billed monthly • ${plan.servers}`;
      }
    });
  };

  const billMonthlyBtn = document.getElementById("billMonthlyBtn");
  const billAnnualBtn = document.getElementById("billAnnualBtn");
  const currencySelect = document.getElementById("currencySelect");

  billMonthlyBtn.addEventListener("click", () => {
    state.billing = "monthly";
    billMonthlyBtn.setAttribute("aria-pressed", "true");
    billAnnualBtn.setAttribute("aria-pressed", "false");
    renderPrices();
  });

  billAnnualBtn.addEventListener("click", () => {
    state.billing = "annual";
    billMonthlyBtn.setAttribute("aria-pressed", "false");
    billAnnualBtn.setAttribute("aria-pressed", "true");
    renderPrices();
  });

  currencySelect.addEventListener("change", (e) => {
    state.currency = e.target.value;
    renderPrices();
  });

  if (!cfg.demoMode) {
    document.getElementById("modeBanner")?.remove();
  }

  /* ------------------------------------------------------------------------
     5. Checkout Modal & International Gateway Dispatch
     ------------------------------------------------------------------------ */
  const checkoutDialog = document.getElementById("checkoutDialog");
  const checkoutForm = document.getElementById("checkoutForm");
  const coDemoNotice = document.getElementById("coDemoNotice");

  const openCheckout = (planId) => {
    state.selectedPlan = planId;
    const plan = cfg.plans[planId];
    const unitUsd = state.billing === "annual" ? plan.annualUsd : plan.monthlyUsd;
    const totalUsd = state.billing === "annual" ? unitUsd * 12 : unitUsd;
    const suffix = state.billing === "annual" ? "/ yr" : "/ mo";

    document.getElementById("coPlanName").textContent =
      `${plan.name} (${state.billing === "annual" ? "Annual -20%" : "Monthly"})`;
    document.getElementById("coServers").textContent = plan.servers;
    document.getElementById("coTotal").textContent = `${formatPrice(totalUsd)} ${suffix}`;
    coDemoNotice.style.display = "none";
    checkoutDialog.showModal();
  };

  document.querySelectorAll(".buy-plan-btn").forEach((btn) => {
    btn.addEventListener("click", () => openCheckout(btn.dataset.planId));
  });

  document.getElementById("coCancelBtn").addEventListener("click", () => checkoutDialog.close());

  const saveDemoLicense = (email, company, planId, gatewayKey) => {
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase() + "-" +
      Math.random().toString(36).slice(2, 6).toUpperCase();
    const record = {
      email: email.toLowerCase(),
      company,
      planId,
      planName: cfg.plans[planId].name,
      billing: state.billing,
      gateway: cfg.gateways[gatewayKey].name,
      licenseKey: `VG-${planId.toUpperCase()}-2026-${rand}`,
      status: "Active",
      issuedUtc: new Date().toISOString().slice(0, 10)
    };
    try {
      const existing = JSON.parse(localStorage.getItem("vg_demo_licenses") || "[]");
      existing.unshift(record);
      localStorage.setItem("vg_demo_licenses", JSON.stringify(existing.slice(0, 10)));
    } catch (_) {}
    return record;
  };

  checkoutForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!checkoutForm.reportValidity()) return;

    const email = document.getElementById("coEmail").value.trim();
    const company = document.getElementById("coCompany").value.trim();
    const gatewayKey = checkoutForm.querySelector('input[name="gateway"]:checked').value;
    const linkKey = `${state.selectedPlan}_${state.billing}`;
    const targetUrl = cfg.gateways[gatewayKey]?.links?.[linkKey];

    if (!cfg.demoMode && targetUrl && !targetUrl.includes("REPLACE_")) {
      const url = new URL(targetUrl);
      if (gatewayKey === "stripe") url.searchParams.set("prefilled_email", email);
      window.open(url.toString(), "_blank", "noopener");
      checkoutDialog.close();
      return;
    }

    // Interactive Sandbox Checkout Flow
    const lic = saveDemoLicense(email, company, state.selectedPlan, gatewayKey);
    coDemoNotice.innerHTML = `
      <strong>Sandbox Payment Approved via ${lic.gateway}!</strong><br>
      Instant License Key: <code>${lic.licenseKey}</code><br>
      <button type="button" class="btn btn-primary" style="margin-top:0.65rem;" id="jumpToPortalBtn">Open Customer Portal →</button>
    `;
    coDemoNotice.style.display = "block";
    document.getElementById("jumpToPortalBtn").addEventListener("click", () => {
      checkoutDialog.close();
      openPortalWithEmail(lic.email, lic.company);
    });
  });

  /* ------------------------------------------------------------------------
     6. Customer License & Billing Portal Modal
     ------------------------------------------------------------------------ */
  const portalDialog = document.getElementById("portalDialog");
  const portalLoginForm = document.getElementById("portalLoginForm");
  const portalDashboard = document.getElementById("portalDashboard");
  const tabLicenses = document.getElementById("tabLicenses");

  const getLicensesForEmail = (email) => {
    const normalized = email.toLowerCase();
    let stored = [];
    try {
      stored = JSON.parse(localStorage.getItem("vg_demo_licenses") || "[]")
        .filter((item) => item.email === normalized);
    } catch (_) {}

    if (stored.length === 0) {
      stored.push({
        email: normalized,
        company: normalized === "demo@vaultguard.io" ? "VaultGuard Demo Corp" : "Customer Organization",
        planId: "pro",
        planName: "Pro",
        billing: "annual",
        gateway: "Stripe Global",
        licenseKey: "VG-PRO-2026-DEMO-8F4A",
        status: "Active",
        issuedUtc: "2026-11-28"
      });
    }
    return stored;
  };

  const renderPortalLicenses = (email) => {
    const items = getLicensesForEmail(email);
    tabLicenses.innerHTML = items.map((lic) => `
      <div class="license-box">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;">
          <strong>${lic.planName} Plan (${lic.billing})</strong>
          <span class="status-pill">${lic.status}</span>
        </div>
        <div style="font-size:0.84rem;color:var(--text-muted)">
          Billed via ${lic.gateway} • Issued ${lic.issuedUtc} • ${cfg.plans[lic.planId]?.servers || ""}
        </div>
        <div class="license-key">
          <span>${lic.licenseKey}</span>
          <button type="button" class="btn btn-secondary copy-key-btn" data-key="${lic.licenseKey}">Copy Key</button>
        </div>
      </div>
    `).join("");

    tabLicenses.querySelectorAll(".copy-key-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(btn.dataset.key);
          btn.textContent = "Copied ✓";
          setTimeout(() => { btn.textContent = "Copy Key"; }, 1800);
        } catch (_) {
          btn.textContent = "Copy Failed";
        }
      });
    });
  };

  const openPortalWithEmail = (email, orgName = null) => {
    state.portalUser = email;
    document.getElementById("portalUserEmail").textContent = email;
    document.getElementById("portalUserOrg").textContent =
      orgName || (email === "demo@vaultguard.io" ? "VaultGuard Demo Corp" : "Verified Customer Account");
    portalLoginForm.style.display = "none";
    portalDashboard.style.display = "block";
    renderPortalLicenses(email);
    if (!portalDialog.open) portalDialog.showModal();
  };

  const openPortalModal = () => {
    if (state.portalUser) {
      openPortalWithEmail(state.portalUser);
    } else {
      portalLoginForm.style.display = "block";
      portalDashboard.style.display = "none";
      portalDialog.showModal();
    }
  };

  document.getElementById("openPortalNavBtn").addEventListener("click", openPortalModal);
  document.getElementById("openPortalHeroBtn").addEventListener("click", openPortalModal);
  document.getElementById("openPortalCardBtn").addEventListener("click", openPortalModal);

  portalLoginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!portalLoginForm.reportValidity()) return;
    openPortalWithEmail(document.getElementById("portalEmail").value.trim());
  });

  document.getElementById("portalSignOutBtn").addEventListener("click", () => {
    state.portalUser = null;
    portalDashboard.style.display = "none";
    portalLoginForm.style.display = "block";
  });

  document.querySelectorAll(".portal-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".portal-tab").forEach((t) => t.setAttribute("aria-selected", "false"));
      tab.setAttribute("aria-selected", "true");
      const target = tab.dataset.tab;
      document.getElementById("tabLicenses").style.display = target === "licenses" ? "grid" : "none";
      document.getElementById("tabDownloads").style.display = target === "downloads" ? "block" : "none";
      document.getElementById("tabBilling").style.display = target === "billing" ? "block" : "none";
    });
  });

  document.getElementById("downloadManifestBtn").addEventListener("click", () => {
    const manifest = {
      product: cfg.brandName,
      version: "5.0.0",
      supportedOs: ["Windows Server 2016", "Windows Server 2019", "Windows Server 2022", "Windows Server 2025"],
      supportedSql: ["SQL Server 2014", "2016", "2017", "2019", "2022"],
      generatedFor: state.portalUser || "customer",
      generatedUtc: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "VaultGuard_v5.0_Release_Manifest.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  // External Hosted Billing Portals
  document.querySelectorAll(".portal-external-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.portal;
      const url = cfg.gateways[key]?.portalUrl;
      if (!cfg.demoMode && url && !url.includes("REPLACE_")) {
        window.open(url, "_blank", "noopener");
      } else {
        alert(
          `${cfg.gateways[key].name} Hosted Billing Portal\n\n` +
          `Currently in Sandbox Mode. Paste your live ${cfg.gateways[key].name} Customer Portal URL in js/config.js and set demoMode: false to launch customers directly into live billing.`
        );
      }
    });
  });

  /* ------------------------------------------------------------------------
     7. Enterprise Quote Modal
     ------------------------------------------------------------------------ */
  const quoteDialog = document.getElementById("quoteDialog");
  const quoteForm = document.getElementById("quoteForm");
  const qSuccess = document.getElementById("qSuccess");

  document.getElementById("openQuoteBtn").addEventListener("click", () => {
    qSuccess.style.display = "none";
    quoteDialog.showModal();
  });
  document.getElementById("qCancelBtn").addEventListener("click", () => quoteDialog.close());

  quoteForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!quoteForm.reportValidity()) return;
    const email = document.getElementById("qEmail").value.trim();
    const servers = document.getElementById("qServers").value;
    qSuccess.innerHTML = `<strong>Quote Request Recorded!</strong> Our enterprise team will reach out to <code>${email}</code> regarding <strong>${servers}</strong> licensing.`;
    qSuccess.style.display = "block";
  });

  renderPrices();
})();

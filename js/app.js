(() => {
  const cfg = window.VAULTGUARD_CONFIG;
  const state = {
    billing: "monthly",
    currency: "USD",
    selectedPlan: "pro",
    portalUser: null
  };

  /* ------------------------------------------------------------------------
     0. Non-blocking Toast Notifications (replaces browser alert())
     ------------------------------------------------------------------------ */
  const toastContainer = document.getElementById("toastContainer");
  const showToast = (message) => {
    const el = document.createElement("div");
    el.className = "toast";
    const span = document.createElement("span"); span.textContent = message; el.append(span);
    toastContainer.append(el);
    setTimeout(() => el.remove(), 4500);
  };

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Toggle
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");
  mobileMenuBtn?.addEventListener("click", () => {
    const isOpen = mobileNav.classList.toggle("open");
    mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
  });
  mobileNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileNav.classList.remove("open");
      mobileMenuBtn.setAttribute("aria-expanded", "false");
    });
  });

  /* ------------------------------------------------------------------------
     2. Dark Mode Toggle (modern-web-guidance: dark-mode-toggle)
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
     3. Interactive Hero Console Logs
     ------------------------------------------------------------------------ */
  const consoleSamples = {
    backup: [
      ["02:00:01", "INFO", "Connecting to SQL-PROD-01 (Adaptive Windows Auth)..."],
      ["02:00:04", "OK", "Connected: SQL Server 2019 Standard (x64)"],
      ["02:00:05", "INFO", "Starting FULL compressed backup [ERP_Production]..."],
      ["02:02:48", "OK", "Backup written: 2.12 GB (COMPRESSION, CHECKSUM)"],
      ["02:03:12", "OK", "RESTORE VERIFYONLY passed — 0 page errors"],
      ["02:03:14", "OK", "TLS 1.2 summary report delivered"]
    ],
    maint: [
      ["02:10:00", "INFO", "Scanning index fragmentation (> 10% threshold)..."],
      ["02:10:08", "INFO", "Found 14 fragmented indexes across 10,051 MB DB"],
      ["02:12:41", "OK", "Reorganized 11 indexes • Rebuilt 3 indexes"],
      ["02:14:18", "OK", "DBCC CHECKDB (PHYSICAL_ONLY): 0 allocation errors"],
      ["02:14:20", "OK", "Statistics updated • Maintenance window complete"]
    ],
    sync: [
      ["02:15:00", "INFO", "Hashing backup archive (SHA-256)..."],
      ["02:15:04", "OK", "Digest: 9f4c...b812 verified locally"],
      ["02:15:05", "INFO", "Uploading encrypted archive to offsite cloud vault..."],
      ["02:17:22", "OK", "Offsite upload verified • Retention pruned (> 30d)"],
      ["02:17:23", "OK", "Weekly Excel fleet report queue updated"]
    ]
  };

  const consoleOutput = document.getElementById("consoleOutput");
  const renderConsole = (key) => {
    const rows = consoleSamples[key] || consoleSamples.backup;
    consoleOutput.innerHTML = rows.map(([time, level, msg]) => `
      <div class="log-line">
        <span class="log-time">${time}</span>
        <span class="${level === "OK" ? "log-ok" : "log-info"}">[${level}]</span>
        <span>${msg}</span>
      </div>
    `).join("");
  };

  document.querySelectorAll(".console-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".console-tab").forEach((t) => t.setAttribute("aria-selected", "false"));
      tab.setAttribute("aria-selected", "true");
      renderConsole(tab.dataset.log);
    });
  });
  renderConsole("backup");

  /* ------------------------------------------------------------------------
     4. Dialog Light-Dismiss Fallback (modern-web-guidance: light-dismiss-a-dialog)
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
    dialog.addEventListener("close", () => { dialog.returnValue = ""; });
  }

  /* ------------------------------------------------------------------------
     5. Accessible :user-invalid ARIA Sync (modern-web-guidance)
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

  const announceError = (el) => {
    const error = document.getElementById(el.dataset.error);
    if (!error) return;
    const label = el.labels?.[0] ? `${el.labels[0].textContent.trim()}: ` : "";
    clearTimeout(announceTimer);
    announcer.textContent = "";
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = label + error.textContent.trim();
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
     6. Pricing, Currency & Interactive Server Recommender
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
  const serverSlider = document.getElementById("serverSlider");
  const serverCountVal = document.getElementById("serverCountVal");
  const recommendedHint = document.getElementById("recommendedHint");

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

  const updateRecommendation = (count) => {
    const rec = count <= 2 ? "starter" : count <= 10 ? "pro" : "enterprise";
    serverCountVal.textContent = count >= 30 ? "30+" : String(count);
    recommendedHint.textContent = `Recommended: ${cfg.plans[rec].name}`;
    document.querySelectorAll(".plan-card").forEach((card) => {
      const isRec = card.dataset.plan === rec;
      card.classList.toggle("recommended", isRec);
      const btn = card.querySelector(".buy-plan-btn");
      btn.classList.toggle("btn-primary", isRec);
      btn.classList.toggle("btn-secondary", !isRec);
      const existingTag = card.querySelector(".plan-tag");
      if (isRec && !existingTag) {
        const tag = document.createElement("span");
        tag.className = "plan-tag";
        tag.textContent = "Recommended";
        card.prepend(tag);
      } else if (!isRec && existingTag) {
        existingTag.remove();
      }
    });
  };

  serverSlider.addEventListener("input", (e) => updateRecommendation(Number(e.target.value)));

  /* ------------------------------------------------------------------------
     7. Checkout Modal & International Gateway Dispatch
     ------------------------------------------------------------------------ */
  const checkoutDialog = document.getElementById("checkoutDialog");
  const checkoutForm = document.getElementById("checkoutForm");
  const coResultBox = document.getElementById("coResultBox");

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
    coResultBox.style.display = "none";
    checkoutDialog.showModal();
  };

  document.querySelectorAll(".buy-plan-btn").forEach((btn) => {
    btn.addEventListener("click", () => openCheckout(btn.dataset.planId));
  });

  document.getElementById("coCancelBtn").addEventListener("click", () => checkoutDialog.close());

  const saveLicense = (email, company, planId, gatewayKey) => {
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

    const lic = saveLicense(email, company, state.selectedPlan, gatewayKey);
    coResultBox.replaceChildren();
    const coStrong = document.createElement("strong");
    coStrong.textContent = `Order Confirmed (${lic.gateway})`;
    const coLine = document.createElement("div");
    coLine.style.marginTop = "0.25rem";
    coLine.append("License Key: ");
    const coCode = document.createElement("code");
    coCode.className = "mono";
    coCode.textContent = lic.licenseKey;
    coLine.append(coCode);
    const jumpBtn = document.createElement("button");
    jumpBtn.type = "button";
    jumpBtn.className = "btn btn-primary";
    jumpBtn.style.marginTop = "0.65rem";
    jumpBtn.textContent = "Open Customer Portal";
    jumpBtn.addEventListener("click", () => {
      checkoutDialog.close();
      openPortalWithEmail(lic.email, lic.company);
    });
    coResultBox.append(coStrong, coLine, jumpBtn);
    coResultBox.style.display = "block";
  });

  /* ------------------------------------------------------------------------
     8. Customer Portal Modal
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
        company: "Northwind IT Operations",
        planId: "pro",
        planName: "Pro",
        billing: "annual",
        gateway: "Stripe Global",
        licenseKey: "VG-PRO-2026-NW48-9B2C",
        status: "Active",
        issuedUtc: "2026-11-28"
      });
    }
    return stored;
  };

  const renderPortalLicenses = (email) => {
    const items = getLicensesForEmail(email);
    tabLicenses.replaceChildren();
    items.forEach((lic) => {
      const box = document.createElement("div");
      box.className = "license-box";

      const topRow = document.createElement("div");
      topRow.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;";
      const title = document.createElement("strong");
      title.textContent = `${lic.planName} Plan (${lic.billing})`;
      const badge = document.createElement("span");
      badge.className = "status-badge";
      badge.textContent = lic.status;
      topRow.append(title, badge);

      const meta = document.createElement("div");
      meta.style.cssText = "font-size:0.83rem;color:var(--text-muted);";
      meta.textContent = `Billed via ${lic.gateway} • Issued ${lic.issuedUtc} • ${cfg.plans[lic.planId]?.servers || ""}`;

      const keyRow = document.createElement("div");
      keyRow.className = "license-key mono";
      const keySpan = document.createElement("span");
      keySpan.textContent = lic.licenseKey;
      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "btn btn-secondary";
      copyBtn.textContent = "Copy Key";
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(lic.licenseKey);
          copyBtn.textContent = "Copied";
          showToast("License key copied to clipboard.");
          setTimeout(() => { copyBtn.textContent = "Copy Key"; }, 1800);
        } catch (_) {
          showToast("Could not copy automatically — select the key manually.");
        }
      });
      keyRow.append(keySpan, copyBtn);

      box.append(topRow, meta, keyRow);
      tabLicenses.append(box);
    });
  };

  const openPortalWithEmail = (email, orgName = null) => {
    state.portalUser = email;
    document.getElementById("portalUserEmail").textContent = email;
    document.getElementById("portalUserOrg").textContent = orgName || "Verified Customer Account";
    portalLoginForm.style.display = "none";
    portalDashboard.style.display = "block";
    renderPortalLicenses(email);
    if (!portalDialog.open) portalDialog.showModal();
  };

  const openPortalModal = () => {
    mobileNav?.classList.remove("open");
    if (state.portalUser) {
      openPortalWithEmail(state.portalUser);
    } else {
      portalLoginForm.style.display = "block";
      portalDashboard.style.display = "none";
      portalDialog.showModal();
    }
  };

  ["openPortalNavBtn", "openPortalHeroBtn", "openPortalCardBtn", "openPortalMobileBtn"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", openPortalModal);
  });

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
      document.getElementById("tabServers").style.display = target === "servers" ? "block" : "none";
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
    showToast("Release manifest downloaded.");
  });

  document.querySelectorAll(".portal-external-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.portal;
      const url = cfg.gateways[key]?.portalUrl;
      if (!cfg.demoMode && url && !url.includes("REPLACE_")) {
        window.open(url, "_blank", "noopener");
      } else {
        showToast(`${cfg.gateways[key].name} billing portal will open here once your live portal URL is configured.`);
      }
    });
  });

  /* ------------------------------------------------------------------------
     9. Enterprise Quote Modal
     ------------------------------------------------------------------------ */
  const quoteDialog = document.getElementById("quoteDialog");
  const quoteForm = document.getElementById("quoteForm");
  const qSuccess = document.getElementById("qSuccess");

  document.getElementById("openQuoteBtn").addEventListener("click", () => {
    qSuccess.style.display = "none";
    quoteDialog.showModal();
  });
  document.getElementById("qCancelBtn").addEventListener("click", () => quoteDialog.close());

  quoteForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!quoteForm.reportValidity()) return;
    if (document.getElementById("qGotcha")?.value) return;
    const email = document.getElementById("qEmail").value.trim();
    const servers = document.getElementById("qServers").value;

    if (cfg.leadEndpoint) {
      try {
        const res = await fetch(cfg.leadEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify({ type: "enterprise_quote", email, servers, currency: state.currency })
        });
        if (!res.ok) throw new Error("HTTP " + res.status);
      } catch (_) {
        showToast("Could not reach lead endpoint — please use the Contact page.");
        return;
      }
    }

    qSuccess.replaceChildren();
    const strong = document.createElement("strong");
    strong.textContent = "Request Received. ";
    qSuccess.append(strong, `Our licensing team will send a proposal to ${email} for ${servers}.`);
    qSuccess.style.display = "block";
    showToast("Enterprise quote request submitted.");
  });

  renderPrices();
})();


// ============================================================================
// Swiggy Dabba — Student App Logic (Screens 1 to 5 + Mode Switcher)
// ============================================================================

const state = {
  appMode: "student", // student | partner
  currentScreen: "home",
  hostelId: localStorage.getItem("dabba_hostel") || "hostel-a",
  mealSlot: localStorage.getItem("dabba_slot") || "Lunch",
  filter: "all",
  searchQuery: "",
  openMenus: {},
  draft: {
    kitchenId: "katori",
    mealType: "Lunch",
    planKey: "weekly",
    diet: "Veg",
    portion: "Standard (3 Phulka + Rice)",
    spice: "Medium",
    windowId: "l1",
    startDay: "Tomorrow"
  },
  activeSubscription: JSON.parse(localStorage.getItem("dabba_active_sub") || "null")
};

// Elements
const hostelSelect = document.getElementById("hostelSelect");
const locationSubtext = document.getElementById("locationSubtext");
const homeBatchStrip = document.getElementById("homeBatchStrip");
const homePreviewHeading = document.getElementById("homePreviewHeading");
const homeKitchenPreview = document.getElementById("homeKitchenPreview");
const listingHeading = document.getElementById("listingHeading");
const listingSub = document.getElementById("listingSub");
const kitchenListContainer = document.getElementById("kitchenListContainer");
const kitchenSearchInput = document.getElementById("kitchenSearchInput");
const toastEl = document.getElementById("toast");

let toastTimeout = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toastEl.classList.remove("visible"), 2400);
}

function getSlotPrice(kitchen, slot) {
  return slot === "Breakfast" ? kitchen.breakfastPrice : kitchen.pricePerMeal;
}

function fssaiBadgeHTML(pureVeg) {
  if (pureVeg) {
    return `<span class="fssai-mark veg" title="Pure Veg"><i></i></span>`;
  }
  return `<span class="fssai-mark nonveg" title="Veg & Non-Veg"><i></i></span>`;
}

// Switch between Student App and Kitchen Partner Console
function switchAppMode(mode, optionalPartnerTab) {
  state.appMode = mode;
  const isPartner = mode === "partner";

  document.getElementById("modeStudentBtn").classList.toggle("active", !isPartner);
  document.getElementById("modePartnerBtn").classList.toggle("active", isPartner);

  document.getElementById("screensWrap").classList.toggle("hidden", isPartner);
  document.getElementById("partnerWorkspace").classList.toggle("hidden", !isPartner);
  document.getElementById("studentLocationWrap").classList.toggle("hidden", isPartner);
  document.getElementById("desktopStudentNav").classList.toggle("hidden", isPartner);

  if (isPartner) {
    document.getElementById("mainTopbar").classList.remove("hidden-mobile-funnel");
    document.getElementById("bottomBar").classList.add("hidden");
    if (optionalPartnerTab && typeof partnerState !== "undefined") {
      partnerState.activeTab = optionalPartnerTab;
    }
    if (typeof renderPartnerPortal === "function") {
      renderPartnerPortal();
    }
  } else {
    renderHome();
    renderProviders();
    renderSubscription();
    navigateTo(state.currentScreen);
  }

  window.scrollTo({ top: 0, behavior: "instant" });
}

// Switch visible Student screen
function navigateTo(screenName) {
  if (state.appMode !== "student") {
    switchAppMode("student");
  }
  state.currentScreen = screenName;
  const isFunnel = screenName === "plans" || screenName === "customize";

  // On mobile phones, hide global header & bottom bar inside step-1/step-2 checkout funnel
  document.getElementById("mainTopbar").classList.toggle("hidden-mobile-funnel", isFunnel);
  document.getElementById("bottomBar").classList.toggle("hidden", isFunnel);
  document.getElementById("screensWrap").classList.toggle("in-funnel", isFunnel);

  document.querySelectorAll(".screen").forEach((sec) => {
    sec.classList.toggle("active", sec.id === `screen-${screenName}`);
  });

  document.querySelectorAll(".tab-btn, .d-nav-link").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.nav === screenName);
  });

  window.scrollTo({ top: 0, behavior: "instant" });
}

// ============================================================================
// Screen 1: Dabba Home
// ============================================================================
function renderHome() {
  const kitchens = getAllKitchens();
  const hostel = HOSTELS[state.hostelId];
  hostelSelect.value = state.hostelId;
  locationSubtext.textContent = hostel.area;

  const activeSubEl = document.getElementById("homeActiveSub");
  if (state.activeSubscription) {
    const sub = state.activeSubscription;
    const isPaused = sub.status === "Paused";
    activeSubEl.classList.remove("hidden");
    activeSubEl.innerHTML = `
      <div>
        <strong>${sub.kitchenName} · ${sub.planTitle}</strong>
        <span>${sub.diet} · ${sub.windowLabel} · Tap to manage</span>
      </div>
      <span class="active-sub-pill ${isPaused ? "paused" : ""}">${isPaused ? "PAUSED" : "ACTIVE"}</span>
    `;
    activeSubEl.onclick = () => {
      renderSubscription();
      navigateTo("subscription");
    };
  } else {
    activeSubEl.classList.add("hidden");
  }

  const windows = DELIVERY_WINDOWS[state.mealSlot];
  const primaryWin = windows[0];
  const shortHostel = hostel.name.split("·")[0].trim();

  homeBatchStrip.innerHTML = `
    <span><strong>${primaryWin.batchStudents} students</strong> at ${shortHostel} in ${primaryWin.label} batch</span>
    <span>Free drop</span>
  `;

  document.querySelectorAll(".slot-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.slot === state.mealSlot);
  });

  homePreviewHeading.textContent = `Serving ${state.mealSlot} near ${shortHostel}`;
  document.getElementById("seeAllKitchensBtn").textContent = `See all ${kitchens.length}`;

  const previewKitchens = kitchens.slice(0, 3);
  homeKitchenPreview.innerHTML = previewKitchens
    .map((k) => {
      const rate = getSlotPrice(k, state.mealSlot);
      return `
        <div class="preview-kitchen-row" data-open-kitchen="${k.id}">
          <img src="${k.image}" alt="${k.name}" class="preview-thumb" />
          <div class="preview-info">
            <div class="preview-name-line">
              ${fssaiBadgeHTML(k.pureVeg)}
              <strong>${k.name}</strong>
            </div>
            <p class="preview-dish">${k.todayMeals[state.mealSlot]}</p>
            <div class="preview-meta">
              <span class="rating-pill">★ ${k.rating}</span>
              <span>${k.distance}</span>
              <span>· ₹${rate}/meal</span>
            </div>
          </div>
          <span class="preview-cta-arrow">View plans →</span>
        </div>
      `;
    })
    .join("");

  homeKitchenPreview.querySelectorAll("[data-open-kitchen]").forEach((row) => {
    row.addEventListener("click", () => {
      openPlansForKitchen(row.dataset.openKitchen);
    });
  });
}

// ============================================================================
// Screen 2: Provider Listings (Kitchens)
// ============================================================================
function renderProviders() {
  const kitchens = getAllKitchens();
  const hostel = HOSTELS[state.hostelId];
  const shortHostel = hostel.name.split("·")[0].trim();
  listingHeading.textContent = `Kitchens serving ${shortHostel}`;

  const q = state.searchQuery.trim().toLowerCase();

  const filtered = kitchens.filter((k) => {
    const rate = getSlotPrice(k, state.mealSlot);
    if (state.filter === "veg" && !k.pureVeg) return false;
    if (state.filter === "budget" && rate >= 120) return false;
    if (state.filter === "top" && k.rating < 4.6) return false;

    if (q) {
      const haystack = `${k.name} ${k.cookNote} ${k.todayMeals[state.mealSlot]}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  listingSub.textContent = `${filtered.length} FSSAI-verified local tiffin ${
    filtered.length === 1 ? "kitchen" : "kitchens"
  } · ${state.mealSlot} menu`;

  if (filtered.length === 0) {
    kitchenListContainer.innerHTML = `
      <div class="empty-state">
        No kitchens match that filter. Try clearing search or switching filters.
      </div>
    `;
    return;
  }

  kitchenListContainer.innerHTML = filtered
    .map((k) => {
      const rate = getSlotPrice(k, state.mealSlot);
      const weeklyTotal = rate * 5;
      const isMenuOpen = Boolean(state.openMenus[k.id]);

      const weeklyRows = k.weeklyMenu
        .map(
          (row) => `
          <div class="weekly-row">
            <span class="weekly-day">${row.day}</span>
            <span class="weekly-dishes">${row.menu}</span>
          </div>
        `
        )
        .join("");

      return `
        <article class="kitchen-card">
          <div class="kc-top">
            <div class="kc-image-wrap">
              <img src="${k.image}" alt="${k.name}" class="kc-image" />
            </div>
            <div class="kc-main">
              <div class="kc-badges-line">
                ${fssaiBadgeHTML(k.pureVeg)}
                <span class="diet-label">${k.pureVeg ? "Pure Veg" : "Veg & Non-Veg"}</span>
                <span class="fssai-code">FSSAI ${k.fssai.slice(0, 6)}...</span>
              </div>
              <h2 class="kc-name">${k.name}</h2>
              <p class="kc-note">${k.cookNote}</p>
              <div class="kc-meta-row">
                <span class="rating-pill">★ ${k.rating}</span>
                <span>(${k.reviews})</span>
                <span>· ${k.distance}</span>
              </div>
            </div>
          </div>

          <div class="kc-today-box">
            <p class="kc-today-label">Today's ${state.mealSlot}</p>
            <p class="kc-today-items">${k.todayMeals[state.mealSlot]}</p>
          </div>

          <button type="button" class="menu-toggle-btn" data-toggle-menu="${k.id}">
            ${isMenuOpen ? "Hide Mon–Fri rotating menu ▲" : "View Mon–Fri rotating menu ▼"}
          </button>

          <div class="weekly-drawer ${isMenuOpen ? "" : "hidden"}">
            ${weeklyRows}
          </div>

          <div class="kc-footer">
            <div class="kc-price-block">
              <strong>₹${rate}</strong> <span>/ meal</span>
              <span class="kc-weekly-hint">5-day weekly plan from ₹${weeklyTotal}</span>
            </div>
            <button type="button" class="btn-outline-brand" data-view-plans="${k.id}">
              View plans
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  kitchenListContainer.querySelectorAll("[data-toggle-menu]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.toggleMenu;
      state.openMenus[id] = !state.openMenus[id];
      renderProviders();
    });
  });

  kitchenListContainer.querySelectorAll("[data-view-plans]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openPlansForKitchen(btn.dataset.viewPlans);
    });
  });
}

// ============================================================================
// Screen 3: Subscription Plans
// ============================================================================
function getDraftBaseMealRate(kitchen, mealType) {
  if (mealType === "Breakfast") return kitchen.breakfastPrice;
  if (mealType === "Combo") return kitchen.pricePerMeal * 2 - 15;
  return kitchen.pricePerMeal;
}

function getPlanOptions(kitchen, mealType) {
  const dailyRate = getDraftBaseMealRate(kitchen, mealType);
  const mealsPerDay = mealType === "Combo" ? 2 : 1;
  const monthlyPerDay = Math.round(dailyRate * 0.95);

  return [
    {
      key: "daily",
      title: "1-Day Trial",
      days: 1,
      mealCount: 1 * mealsPerDay,
      total: dailyRate,
      perMeal: Math.round(dailyRate / mealsPerDay),
      sub: "Try one dabba tomorrow before subscribing",
      badge: ""
    },
    {
      key: "weekly",
      title: "Weekly Plan",
      days: 5,
      mealCount: 5 * mealsPerDay,
      total: dailyRate * 5,
      perMeal: Math.round(dailyRate / mealsPerDay),
      sub: `5 weekdays (Mon–Fri) · ${5 * mealsPerDay} meals total`,
      badge: "POPULAR"
    },
    {
      key: "monthly",
      title: "Monthly Plan",
      days: 20,
      mealCount: 20 * mealsPerDay,
      total: monthlyPerDay * 20,
      perMeal: Math.round(monthlyPerDay / mealsPerDay),
      sub: `20 weekdays (4 weeks) · ${20 * mealsPerDay} meals total`,
      badge: "SAVE 5%"
    }
  ];
}

function openPlansForKitchen(kitchenId) {
  state.draft.kitchenId = kitchenId;
  state.draft.mealType = state.mealSlot;
  state.draft.planKey = "weekly";
  renderPlans();
  navigateTo("plans");
}

function renderPlans() {
  const kitchens = getAllKitchens();
  const kitchen = kitchens.find((k) => k.id === state.draft.kitchenId) || kitchens[0];
  document.getElementById("plansKitchenTitle").textContent = kitchen.name;

  document.getElementById("plansKitchenSummary").innerHTML = `
    <img src="${kitchen.image}" alt="${kitchen.name}" class="kms-thumb" />
    <div class="kms-body">
      <div class="kms-title">
        ${fssaiBadgeHTML(kitchen.pureVeg)}
        <span>${kitchen.name}</span>
        <span class="rating-pill">★ ${kitchen.rating}</span>
      </div>
      <p class="kms-sub">${kitchen.packaging} · FSSAI ${kitchen.fssai}</p>
    </div>
  `;

  const mealChoices = [
    { type: "Breakfast", time: "8:00 – 9:00 AM window", price: kitchen.breakfastPrice, unit: "/meal" },
    { type: "Lunch", time: "12:30 – 1:30 PM window", price: kitchen.pricePerMeal, unit: "/meal" },
    { type: "Dinner", time: "7:30 – 8:30 PM window", price: kitchen.pricePerMeal, unit: "/meal" },
    {
      type: "Combo",
      label: "Lunch + Dinner",
      time: "Both afternoon & evening drops",
      price: kitchen.pricePerMeal * 2 - 15,
      unit: "/day"
    }
  ];

  const mealRadiosEl = document.getElementById("planMealRadios");
  mealRadiosEl.innerHTML = mealChoices
    .map((m) => {
      const selected = state.draft.mealType === m.type;
      return `
        <button type="button" class="radio-row ${selected ? "selected" : ""}" data-meal-type="${m.type}">
          <span class="radio-dot"></span>
          <span class="radio-main">
            <strong>${m.label || m.type}</strong>
            <span>${m.time}</span>
          </span>
          <span class="radio-price">₹${m.price}${m.unit}</span>
        </button>
      `;
    })
    .join("");

  mealRadiosEl.querySelectorAll("[data-meal-type]").forEach((row) => {
    row.addEventListener("click", () => {
      state.draft.mealType = row.dataset.mealType;
      renderPlans();
    });
  });

  const plans = getPlanOptions(kitchen, state.draft.mealType);
  const durationEl = document.getElementById("planDurationCards");
  durationEl.innerHTML = plans
    .map((p) => {
      const selected = state.draft.planKey === p.key;
      return `
        <button type="button" class="plan-card ${selected ? "selected" : ""}" data-plan-key="${p.key}">
          <div class="pc-left">
            <div class="pc-title-line">
              <strong>${p.title}</strong>
              ${p.badge ? `<span class="save-tag">${p.badge}</span>` : ""}
            </div>
            <p class="pc-sub">${p.sub}</p>
          </div>
          <div class="pc-right">
            <span class="pc-total">₹${p.total.toLocaleString("en-IN")}</span>
            <span class="pc-per-meal">₹${p.perMeal}/meal</span>
          </div>
        </button>
      `;
    })
    .join("");

  durationEl.querySelectorAll("[data-plan-key]").forEach((card) => {
    card.addEventListener("click", () => {
      state.draft.planKey = card.dataset.planKey;
      renderPlans();
    });
  });

  const activePlan = plans.find((p) => p.key === state.draft.planKey) || plans[1];
  const mealLabel = state.draft.mealType === "Combo" ? "Lunch + Dinner" : state.draft.mealType;
  document.getElementById("plansBarMeta").textContent = `${activePlan.title} · ${activePlan.mealCount} ${
    activePlan.mealCount === 1 ? "meal" : "meals"
  } (${mealLabel})`;
  document.getElementById("plansBarTotal").textContent = `₹${activePlan.total.toLocaleString("en-IN")}`;
}

// ============================================================================
// Screen 4: Customize Subscription
// ============================================================================
const PORTION_OPTIONS = [
  { label: "Standard (3 Phulka + Rice)", detail: "3 soft phulkas, half jeera rice, dal & sabzi" },
  { label: "All Roti (5 Phulka, no rice)", detail: "5 phulka rotis with dal, sabzi & salad" },
  { label: "Rice Bowl (Extra Rice + 2 Roti)", detail: "Full steamed rice portion, 2 phulkas, dal & sabzi" }
];

const SPICE_OPTIONS = ["Low oil & mild", "Medium", "Extra spicy"];

function getAvailableWindows(mealType) {
  if (mealType === "Combo") {
    return [
      { id: "c1", label: "12:30–1:00 PM & 7:30–8:00 PM", batchStudents: 15, tag: "Main lunch + dinner drops" },
      { id: "c2", label: "1:00–1:30 PM & 8:00–8:30 PM", batchStudents: 9, tag: "Late class + library batch" }
    ];
  }
  return DELIVERY_WINDOWS[mealType] || DELIVERY_WINDOWS.Lunch;
}

function openCustomizeScreen() {
  const kitchens = getAllKitchens();
  const kitchen = kitchens.find((k) => k.id === state.draft.kitchenId) || kitchens[0];
  if (kitchen.pureVeg) {
    state.draft.diet = "Veg";
  }
  const wins = getAvailableWindows(state.draft.mealType);
  if (!wins.some((w) => w.id === state.draft.windowId)) {
    state.draft.windowId = wins[0].id;
  }
  renderCustomize();
  navigateTo("customize");
}

function renderCustomize() {
  const kitchens = getAllKitchens();
  const kitchen = kitchens.find((k) => k.id === state.draft.kitchenId) || kitchens[0];
  const plans = getPlanOptions(kitchen, state.draft.mealType);
  const activePlan = plans.find((p) => p.key === state.draft.planKey) || plans[1];
  const mealLabel = state.draft.mealType === "Combo" ? "Lunch + Dinner" : state.draft.mealType;
  const hostel = HOSTELS[state.hostelId];

  document.getElementById("customizePlanRecap").innerHTML = `
    <img src="${kitchen.image}" alt="${kitchen.name}" class="kms-thumb" />
    <div class="kms-body">
      <div class="kms-title">
        <span>${kitchen.name}</span>
      </div>
      <p class="kms-sub">${activePlan.title} · ${activePlan.mealCount} ${
    activePlan.mealCount === 1 ? "meal" : "meals"
  } (${mealLabel})</p>
    </div>
  `;

  const addonPerMeal = kitchen.nonVegAddon || 20;
  const dietEl = document.getElementById("dietSelector");
  const pureVegNotice = document.getElementById("pureVegNotice");
  pureVegNotice.classList.toggle("hidden", !kitchen.pureVeg);

  dietEl.innerHTML = `
    <button type="button" class="diet-card ${state.draft.diet === "Veg" ? "selected" : ""}" data-diet="Veg">
      <div class="diet-card-top">
        ${fssaiBadgeHTML(true)}
        <strong>Vegetarian</strong>
      </div>
      <span>Daily homestyle dal, seasonal sabzi, roti &amp; rice</span>
    </button>

    <button
      type="button"
      class="diet-card ${state.draft.diet === "Non-Veg" ? "selected" : ""} ${kitchen.pureVeg ? "disabled" : ""}"
      data-diet="Non-Veg"
      ${kitchen.pureVeg ? "disabled" : ""}
    >
      <div class="diet-card-top">
        ${fssaiBadgeHTML(false)}
        <strong>Non-Veg</strong>
      </div>
      <span>${kitchen.pureVeg ? "Not served here" : `Egg / chicken 3x week (+₹${addonPerMeal}/meal)`}</span>
    </button>
  `;

  dietEl.querySelectorAll("[data-diet]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      state.draft.diet = btn.dataset.diet;
      renderCustomize();
    });
  });

  const portionEl = document.getElementById("portionSelector");
  portionEl.innerHTML = PORTION_OPTIONS.map((opt) => {
    const selected = state.draft.portion === opt.label;
    return `
      <button type="button" class="radio-row ${selected ? "selected" : ""}" data-portion="${opt.label}">
        <span class="radio-dot"></span>
        <span class="radio-main">
          <strong>${opt.label}</strong>
          <span>${opt.detail}</span>
        </span>
      </button>
    `;
  }).join("");

  portionEl.querySelectorAll("[data-portion]").forEach((row) => {
    row.addEventListener("click", () => {
      state.draft.portion = row.dataset.portion;
      renderCustomize();
    });
  });

  const spiceEl = document.getElementById("spiceSelector");
  spiceEl.innerHTML = SPICE_OPTIONS.map((sp) => {
    const selected = state.draft.spice === sp;
    return `<button type="button" class="choice-pill ${selected ? "selected" : ""}" data-spice="${sp}">${sp}</button>`;
  }).join("");

  spiceEl.querySelectorAll("[data-spice]").forEach((pill) => {
    pill.addEventListener("click", () => {
      state.draft.spice = pill.dataset.spice;
      renderCustomize();
    });
  });

  const wins = getAvailableWindows(state.draft.mealType);
  const selectedWin = wins.find((w) => w.id === state.draft.windowId) || wins[0];
  state.draft.windowId = selectedWin.id;

  const winEl = document.getElementById("windowSelector");
  winEl.innerHTML = wins
    .map((w) => {
      const selected = w.id === state.draft.windowId;
      return `
        <button type="button" class="radio-row ${selected ? "selected" : ""}" data-win="${w.id}">
          <span class="radio-dot"></span>
          <span class="radio-main">
            <strong>${w.label}</strong>
            <span>${w.tag} · ${w.batchStudents} students in hostel batch</span>
          </span>
          <span class="radio-price" style="color: var(--rating-green);">FREE</span>
        </button>
      `;
    })
    .join("");

  winEl.querySelectorAll("[data-win]").forEach((row) => {
    row.addEventListener("click", () => {
      state.draft.windowId = row.dataset.win;
      renderCustomize();
    });
  });

  document.getElementById("customizeHostelName").textContent = hostel.name;
  document.getElementById("customizeHostelArea").textContent = hostel.area;

  document.querySelectorAll("#startDaySelector [data-start]").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.start === state.draft.startDay);
    chip.onclick = () => {
      state.draft.startDay = chip.dataset.start;
      renderCustomize();
    };
  });

  const nonVegExtra =
    state.draft.diet === "Non-Veg" && !kitchen.pureVeg ? addonPerMeal * activePlan.mealCount : 0;
  const finalPayable = activePlan.total + nonVegExtra;
  const savedDelivery = activePlan.mealCount * 30;

  document.getElementById("billBreakdown").innerHTML = `
    <div class="bill-row">
      <span>Meal plan (${activePlan.mealCount} ${activePlan.mealCount === 1 ? "meal" : "meals"})</span>
      <span>₹${activePlan.total.toLocaleString("en-IN")}</span>
    </div>
    ${
      nonVegExtra > 0
        ? `<div class="bill-row">
             <span>Non-Veg plan upgrade</span>
             <span>+₹${nonVegExtra.toLocaleString("en-IN")}</span>
           </div>`
        : ""
    }
    <div class="bill-row">
      <span>Hostel gate batch delivery</span>
      <span class="bill-free"><s>₹${savedDelivery}</s> FREE</span>
    </div>
    <div class="bill-row">
      <span>Sealed dabba packaging</span>
      <span>₹0</span>
    </div>
    <div class="bill-total-row">
      <span>To Pay</span>
      <span>₹${finalPayable.toLocaleString("en-IN")}</span>
    </div>
  `;

  document.getElementById("confirmBarMeta").textContent = `${activePlan.title} · ${state.draft.diet}`;
  document.getElementById("confirmBarTotal").textContent = `₹${finalPayable.toLocaleString("en-IN")}`;
}

// ============================================================================
// Screen 5: My Subscription (Manage, Pause/Skip & Track)
// ============================================================================
const UPCOMING_WEEKDAYS = [
  { id: "Tue", label: "Tomorrow · Tue" },
  { id: "Wed", label: "Wednesday" },
  { id: "Thu", label: "Thursday" },
  { id: "Fri", label: "Friday" },
  { id: "Mon", label: "Next Monday" }
];

const TRACKER_STAGES = [
  "Order locked after 9:00 AM cutoff",
  "Kitchen cooking & tamper-sealing batch",
  "Out for delivery in hostel gate crate",
  "Dropped at mapped hostel gate rack"
];

function saveSubscription() {
  if (state.activeSubscription) {
    localStorage.setItem("dabba_active_sub", JSON.stringify(state.activeSubscription));
  } else {
    localStorage.removeItem("dabba_active_sub");
  }
}

function loadSampleSubscription() {
  const kitchens = getAllKitchens();
  const k = kitchens[0];
  const hostel = HOSTELS[state.hostelId];
  state.activeSubscription = {
    kitchenId: k.id,
    kitchenName: k.name,
    planKey: "weekly",
    planTitle: "Weekly Plan",
    mealType: "Lunch",
    mealCount: 5,
    diet: "Veg",
    portion: "Standard (3 Phulka + Rice)",
    spice: "Medium",
    windowLabel: "12:30 – 1:00 PM",
    hostelId: state.hostelId,
    hostelName: hostel.name,
    startDay: "Tomorrow",
    totalPaid: 600,
    perMealValue: 120,
    status: "Active",
    trackStage: 1,
    pausedDays: [],
    credits: 0
  };
  saveSubscription();
  renderHome();
  renderSubscription();
  showToast("Sample Weekly Lunch plan loaded");
}

function renderSubscription() {
  const container = document.getElementById("mySubscriptionContainer");
  const sub = state.activeSubscription;

  if (!sub) {
    container.innerHTML = `
      <div class="empty-plan-box panel-box">
        <h2>No active dabba subscription</h2>
        <p>Subscribe to a verified campus kitchen for daily gate deliveries, or load a sample plan to test pause, skip, and live batch tracking.</p>
        <div class="empty-plan-actions">
          <button type="button" class="btn-primary" id="emptyBrowseBtn">Browse kitchens</button>
          <button type="button" class="btn-secondary" id="emptySampleBtn">Load sample active plan</button>
        </div>
      </div>
    `;
    document.getElementById("emptyBrowseBtn").onclick = () => navigateTo("providers");
    document.getElementById("emptySampleBtn").onclick = () => loadSampleSubscription();
    return;
  }

  const kitchens = getAllKitchens();
  const kitchen = kitchens.find((k) => k.id === sub.kitchenId) || kitchens[0];
  const isPaused = sub.status === "Paused";
  const pausedDays = sub.pausedDays || [];
  const perMeal = sub.perMealValue || Math.round(sub.totalPaid / Math.max(1, sub.mealCount));
  const stageIdx = typeof sub.trackStage === "number" ? sub.trackStage : 1;

  const scheduleDays = UPCOMING_WEEKDAYS.slice(0, Math.min(5, sub.mealCount));
  const nextActiveDay = scheduleDays.find((d) => !pausedDays.includes(d.id));
  const nextMenuObj = nextActiveDay
    ? kitchen.weeklyMenu.find((m) => m.day === nextActiveDay.id) || kitchen.weeklyMenu[0]
    : null;

  const activeDeliveriesLeft = Math.max(0, sub.mealCount - pausedDays.length);

  container.innerHTML = `
    <div class="sub-desktop-grid">
      <div class="sub-left-col">
        <div class="plan-overview-block panel-box">
          <div class="po-top">
            <div class="po-kitchen-row">
              <img src="${kitchen.image}" alt="${kitchen.name}" class="po-thumb" />
              <div>
                <h1>${kitchen.name}</h1>
                <p class="po-meta">${sub.planTitle} · ${sub.mealType} · ${sub.diet}</p>
                <p class="po-meta">${sub.portion} · ${sub.spice}</p>
              </div>
            </div>
            <span class="status-tag ${isPaused ? "paused" : ""}">${isPaused ? "PAUSED" : "ACTIVE"}</span>
          </div>

          <div class="po-metrics">
            <div class="po-metric">
              <span>Scheduled</span>
              <strong>${isPaused ? "On hold" : `${activeDeliveriesLeft} meals`}</strong>
            </div>
            <div class="po-metric">
              <span>Skipped days</span>
              <strong>${pausedDays.length}</strong>
            </div>
            <div class="po-metric">
              <span>Wallet credit</span>
              <strong class="credit-val">₹${(sub.credits || 0).toLocaleString("en-IN")}</strong>
            </div>
          </div>
        </div>

        <div class="section-divider mobile-only-divider"></div>

        <!-- Upcoming Schedule with Per-Day Skip / Resume -->
        <div class="form-section panel-box">
          <div class="block-head">
            <h2 class="form-heading">Upcoming meals</h2>
            <span class="cutoff-hint">+₹${perMeal} credit per skip</span>
          </div>

          <div class="schedule-list">
            ${scheduleDays
              .map((d) => {
                const menuObj = kitchen.weeklyMenu.find((m) => m.day === d.id) || kitchen.weeklyMenu[0];
                const isSkipped = pausedDays.includes(d.id);
                return `
                  <div class="sched-row ${isSkipped ? "skipped" : ""}">
                    <div class="sched-info">
                      <div class="sched-day-line">
                        <strong>${d.label}</strong>
                        ${isSkipped ? `<span class="skip-badge">SKIPPED</span>` : ""}
                      </div>
                      <p class="sched-menu">${menuObj.menu}</p>
                    </div>
                    <button
                      type="button"
                      class="skip-toggle-btn ${isSkipped ? "resume" : ""}"
                      data-skip-day="${d.id}"
                    >
                      ${isSkipped ? "Resume" : "Skip"}
                    </button>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>
      </div>

      <div class="sub-right-col">
        <div class="section-divider mobile-only-divider"></div>

        <!-- Next Meal & Live Batch Tracker -->
        <div class="form-section panel-box">
          <div class="next-drop-card">
            <div class="nd-head">
              <span class="nd-eyebrow">${isPaused ? "SUBSCRIPTION PAUSED" : "NEXT SCHEDULED DROP"}</span>
              <span class="nd-cutoff">Edit before 9:00 AM</span>
            </div>
            ${
              isPaused
                ? `<p class="nd-title">Deliveries paused</p>
                   <p class="nd-dish">Resume your plan anytime before 9:00 AM to join the next hostel gate batch.</p>`
                : !nextActiveDay
                ? `<p class="nd-title">All upcoming days skipped</p>
                   <p class="nd-dish">₹${(sub.credits || 0).toLocaleString("en-IN")} saved in wallet credit. Resume any day to schedule delivery.</p>`
                : `<p class="nd-title">${nextActiveDay.label} · ${sub.windowLabel}</p>
                   <p class="nd-dish">${nextMenuObj.menu}</p>
                   <div class="tracker-steps">
                     ${TRACKER_STAGES.map((label, idx) => {
                       const cls = idx < stageIdx ? "done" : idx === stageIdx ? "current" : "";
                       return `
                         <div class="track-row ${cls}">
                           <span class="track-dot"></span>
                           <span>${label}</span>
                         </div>
                       `;
                     }).join("")}
                   </div>
                   <div class="nd-track-footer">
                     <span class="nd-gate">Drop: ${sub.hostelName}</span>
                     <button type="button" class="text-link" id="advanceTrackerBtn">
                       ${stageIdx < 3 ? "Simulate next stage →" : "Reset tracker"}
                     </button>
                   </div>`
            }
          </div>
        </div>

        <div class="section-divider mobile-only-divider"></div>

        <!-- Manage & Support Controls -->
        <div class="form-section panel-box">
          <h2 class="form-heading">Plan controls</h2>
          <div class="manage-actions-grid">
            <button type="button" class="btn-secondary" id="modifySubBtn">
              Modify order
            </button>
            <button type="button" class="btn-secondary" id="togglePausePlanBtn">
              ${isPaused ? "Resume plan" : "Pause plan"}
            </button>
          </div>

          <div class="support-strip">
            <div>
              <strong>Missed drop or broken seal?</strong>
              <span>Instant wallet refund without waiting on chat</span>
            </div>
            <button type="button" class="text-link" id="claimIssueCreditBtn">Claim ₹${perMeal}</button>
          </div>

          <button type="button" class="danger-link" id="switchKitchenBtn">
            Cancel current plan &amp; switch kitchen
          </button>
        </div>
      </div>
    </div>
  `;

  const advBtn = document.getElementById("advanceTrackerBtn");
  if (advBtn) {
    advBtn.onclick = () => {
      sub.trackStage = stageIdx < 3 ? stageIdx + 1 : 0;
      saveSubscription();
      if (typeof setKitchenBatchStage === "function") {
        setKitchenBatchStage(sub.kitchenId, sub.trackStage);
      }
      renderSubscription();
    };
  }

  container.querySelectorAll("[data-skip-day]").forEach((btn) => {
    btn.onclick = () => {
      const dayId = btn.dataset.skipDay;
      const idx = sub.pausedDays.indexOf(dayId);
      if (idx === -1) {
        sub.pausedDays.push(dayId);
        sub.credits = (sub.credits || 0) + perMeal;
        showToast(`Skipped ${dayId} · ₹${perMeal} added to wallet credit`);
      } else {
        sub.pausedDays.splice(idx, 1);
        sub.credits = Math.max(0, (sub.credits || 0) - perMeal);
        showToast(`Resumed ${dayId} delivery`);
      }
      saveSubscription();
      renderSubscription();
    };
  });

  document.getElementById("modifySubBtn").onclick = () => {
    state.draft.kitchenId = sub.kitchenId;
    state.draft.planKey = sub.planKey || "weekly";
    state.draft.mealType = sub.mealType === "Lunch + Dinner" ? "Combo" : sub.mealType;
    state.draft.diet = sub.diet;
    state.draft.portion = sub.portion;
    state.draft.spice = sub.spice;
    openCustomizeScreen();
  };

  document.getElementById("togglePausePlanBtn").onclick = () => {
    sub.status = isPaused ? "Active" : "Paused";
    saveSubscription();
    renderHome();
    renderSubscription();
    showToast(sub.status === "Paused" ? "Plan paused — no meals billed" : "Plan resumed");
  };

  document.getElementById("claimIssueCreditBtn").onclick = () => {
    if (sub.issueClaimed) {
      showToast("Gate issue credit already applied for today");
      return;
    }
    sub.issueClaimed = true;
    sub.credits = (sub.credits || 0) + perMeal;
    saveSubscription();
    renderSubscription();
    showToast(`₹${perMeal} instant credit added to wallet`);
  };

  document.getElementById("switchKitchenBtn").onclick = () => {
    state.activeSubscription = null;
    saveSubscription();
    renderHome();
    renderSubscription();
    navigateTo("providers");
    showToast("Previous plan cleared — pick a new kitchen");
  };
}

// ============================================================================
// Global Event Bindings
// ============================================================================
document.getElementById("plansBackBtn").addEventListener("click", () => navigateTo("providers"));
document.getElementById("goToCustomizeBtn").addEventListener("click", () => openCustomizeScreen());
document.getElementById("customizeBackBtn").addEventListener("click", () => navigateTo("plans"));

document.getElementById("confirmPlanBtn").addEventListener("click", () => {
  const kitchens = getAllKitchens();
  const kitchen = kitchens.find((k) => k.id === state.draft.kitchenId) || kitchens[0];
  const plans = getPlanOptions(kitchen, state.draft.mealType);
  const activePlan = plans.find((p) => p.key === state.draft.planKey) || plans[1];
  const wins = getAvailableWindows(state.draft.mealType);
  const selectedWin = wins.find((w) => w.id === state.draft.windowId) || wins[0];
  const hostel = HOSTELS[state.hostelId];
  const addonPerMeal = kitchen.nonVegAddon || 20;
  const nonVegExtra =
    state.draft.diet === "Non-Veg" && !kitchen.pureVeg ? addonPerMeal * activePlan.mealCount : 0;
  const finalPayable = activePlan.total + nonVegExtra;
  const mealLabel = state.draft.mealType === "Combo" ? "Lunch + Dinner" : state.draft.mealType;

  const newSub = {
    kitchenId: kitchen.id,
    kitchenName: kitchen.name,
    planKey: activePlan.key,
    planTitle: activePlan.title,
    mealType: mealLabel,
    mealCount: activePlan.mealCount,
    diet: state.draft.diet,
    portion: state.draft.portion,
    spice: state.draft.spice,
    windowLabel: selectedWin.label,
    hostelId: state.hostelId,
    hostelName: hostel.name,
    startDay: state.draft.startDay,
    totalPaid: finalPayable,
    perMealValue: Math.round(finalPayable / activePlan.mealCount),
    status: "Active",
    trackStage: 1,
    pausedDays: [],
    credits: 0
  };

  state.activeSubscription = newSub;
  saveSubscription();

  // Point partner portal default selection to this kitchen so switching to Partner shows it immediately!
  if (typeof partnerState !== "undefined") {
    partnerState.selectedKitchenId = kitchen.id;
    localStorage.setItem("dabba_partner_kitchen", kitchen.id);
  }

  document.getElementById("confirmModalText").textContent =
    `Your ${newSub.mealType.toLowerCase()} dabba from ${newSub.kitchenName} begins ${newSub.startDay.toLowerCase()}.`;

  document.getElementById("confirmModalDetails").innerHTML = `
    <div class="receipt-line"><span>Plan</span><strong>${newSub.planTitle} (${newSub.mealCount} meals)</strong></div>
    <div class="receipt-line"><span>Preference</span><strong>${newSub.diet} · ${newSub.spice}</strong></div>
    <div class="receipt-line"><span>Portion</span><strong>${newSub.portion}</strong></div>
    <div class="receipt-line"><span>Drop window</span><strong>${newSub.windowLabel}</strong></div>
    <div class="receipt-line"><span>Drop point</span><strong>${newSub.hostelName}</strong></div>
    <div class="receipt-line"><span>Paid</span><strong>₹${newSub.totalPaid.toLocaleString("en-IN")}</strong></div>
  `;

  document.getElementById("confirmModal").classList.remove("hidden");
});

document.getElementById("modalManageBtn").addEventListener("click", () => {
  document.getElementById("confirmModal").classList.add("hidden");
  renderHome();
  renderSubscription();
  navigateTo("subscription");
});

document.getElementById("modalDoneBtn").addEventListener("click", () => {
  document.getElementById("confirmModal").classList.add("hidden");
  renderHome();
  renderSubscription();
  navigateTo("home");
});

hostelSelect.addEventListener("change", (e) => {
  state.hostelId = e.target.value;
  localStorage.setItem("dabba_hostel", state.hostelId);
  renderHome();
  renderProviders();
});

document.querySelectorAll(".slot-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    state.mealSlot = tab.dataset.slot;
    localStorage.setItem("dabba_slot", state.mealSlot);
    renderHome();
    renderProviders();
  });
});

document.getElementById("homeExploreBtn").addEventListener("click", () => navigateTo("providers"));
document.getElementById("seeAllKitchensBtn").addEventListener("click", () => navigateTo("providers"));
document.getElementById("brandHomeTrigger").addEventListener("click", () => navigateTo("home"));
document.getElementById("homeRegisterKitchenCta").addEventListener("click", () => {
  switchAppMode("partner", "register");
});

kitchenSearchInput.addEventListener("input", (e) => {
  state.searchQuery = e.target.value;
  renderProviders();
});

document.querySelectorAll(".filter-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    state.filter = chip.dataset.filter;
    document.querySelectorAll("#kitchenFilters .filter-chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.filter === state.filter);
    });
    renderProviders();
  });
});

document.querySelectorAll(".tab-btn, .d-nav-link").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.nav;
    if (target === "subscription") {
      renderSubscription();
    }
    navigateTo(target);
  });
});

document.getElementById("modeStudentBtn").addEventListener("click", () => switchAppMode("student"));
document.getElementById("modePartnerBtn").addEventListener("click", () => switchAppMode("partner"));

// Initial render
renderHome();
renderProviders();
renderSubscription();

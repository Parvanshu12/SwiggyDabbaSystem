// ============================================================================
// Swiggy Dabba — Phase 2 Logic (Dabba Home + Provider Listings)
// ============================================================================

const state = {
  currentScreen: "home",
  hostelId: localStorage.getItem("dabba_hostel") || "hostel-a",
  mealSlot: localStorage.getItem("dabba_slot") || "Lunch",
  filter: "all",
  searchQuery: "",
  openMenus: {},
  // Funnel state (Screens 3 & 4)
  draft: {
    kitchenId: "katori",
    mealType: "Lunch", // Breakfast | Lunch | Dinner | Combo
    planKey: "weekly", // daily | weekly | monthly
    diet: "Veg",       // Veg | Non-Veg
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
  toastTimeout = setTimeout(() => toastEl.classList.remove("visible"), 2300);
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

// Switch visible screen
function navigateTo(screenName) {
  state.currentScreen = screenName;
  const isFunnel = screenName === "plans" || screenName === "customize";

  document.getElementById("mainTopbar").classList.toggle("hidden", isFunnel);
  document.getElementById("bottomBar").classList.toggle("hidden", isFunnel);
  document.getElementById("screensWrap").style.paddingBottom = isFunnel ? "0px" : "72px";

  document.querySelectorAll(".screen").forEach((sec) => {
    sec.classList.toggle("active", sec.id === `screen-${screenName}`);
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.nav === screenName);
  });

  window.scrollTo({ top: 0, behavior: "instant" });
}

// ============================================================================
// Phase 3: Subscription Plans (Screen 3)
// ============================================================================

function getDraftBaseMealRate(kitchen, mealType) {
  if (mealType === "Breakfast") return kitchen.breakfastPrice;
  if (mealType === "Combo") return kitchen.pricePerMeal * 2 - 15; // ₹15/day combo discount
  return kitchen.pricePerMeal;
}

function getPlanOptions(kitchen, mealType) {
  const dailyRate = getDraftBaseMealRate(kitchen, mealType);
  const mealsPerDay = mealType === "Combo" ? 2 : 1;
  const monthlyPerDay = Math.round(dailyRate * 0.95); // 5% monthly discount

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
  const kitchen = KITCHENS.find((k) => k.id === state.draft.kitchenId) || KITCHENS[0];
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

  // 1. Meal type options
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

  // 2. Plan duration cards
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

  // 3. Sticky bar summary
  const activePlan = plans.find((p) => p.key === state.draft.planKey) || plans[1];
  const mealLabel = state.draft.mealType === "Combo" ? "Lunch + Dinner" : state.draft.mealType;
  document.getElementById("plansBarMeta").textContent = `${activePlan.title} · ${activePlan.mealCount} ${
    activePlan.mealCount === 1 ? "meal" : "meals"
  } (${mealLabel})`;
  document.getElementById("plansBarTotal").textContent = `₹${activePlan.total.toLocaleString("en-IN")}`;
}

document.getElementById("plansBackBtn").addEventListener("click", () => {
  navigateTo("providers");
});

document.getElementById("goToCustomizeBtn").addEventListener("click", () => {
  openCustomizeScreen();
});

// ============================================================================
// Phase 4: Customize Subscription (Screen 4)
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
  const kitchen = KITCHENS.find((k) => k.id === state.draft.kitchenId) || KITCHENS[0];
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
  const kitchen = KITCHENS.find((k) => k.id === state.draft.kitchenId) || KITCHENS[0];
  const plans = getPlanOptions(kitchen, state.draft.mealType);
  const activePlan = plans.find((p) => p.key === state.draft.planKey) || plans[1];
  const mealLabel = state.draft.mealType === "Combo" ? "Lunch + Dinner" : state.draft.mealType;
  const hostel = HOSTELS[state.hostelId];

  // Top recap strip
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

  // 1. Veg / Non-Veg cards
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

  // 2. Portion base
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

  // 3. Spice pills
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

  // 4. Delivery windows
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

  // 5. Hostel drop point & start day
  document.getElementById("customizeHostelName").textContent = hostel.name;
  document.getElementById("customizeHostelArea").textContent = hostel.area;

  document.querySelectorAll("#startDaySelector [data-start]").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.start === state.draft.startDay);
    chip.onclick = () => {
      state.draft.startDay = chip.dataset.start;
      renderCustomize();
    };
  });

  // 6. Itemized Bill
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

document.getElementById("customizeBackBtn").addEventListener("click", () => {
  navigateTo("plans");
});

document.getElementById("confirmPlanBtn").addEventListener("click", () => {
  const kitchen = KITCHENS.find((k) => k.id === state.draft.kitchenId) || KITCHENS[0];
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
    status: "Active",
    pausedDays: [],
    credits: 0
  };

  state.activeSubscription = newSub;
  localStorage.setItem("dabba_active_sub", JSON.stringify(newSub));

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

document.getElementById("modalDoneBtn").addEventListener("click", () => {
  document.getElementById("confirmModal").classList.add("hidden");
  renderHome();
  navigateTo("home");
});

// Render top location details & home batch info
function renderHome() {
  const hostel = HOSTELS[state.hostelId];
  hostelSelect.value = state.hostelId;
  locationSubtext.textContent = hostel.area;

  // Show active subscription strip if user already confirmed a plan
  const activeSubEl = document.getElementById("homeActiveSub");
  if (state.activeSubscription) {
    const sub = state.activeSubscription;
    activeSubEl.classList.remove("hidden");
    activeSubEl.innerHTML = `
      <div>
        <strong>${sub.kitchenName} · ${sub.planTitle}</strong>
        <span>${sub.diet} · ${sub.windowLabel} · Starts ${sub.startDay.toLowerCase()}</span>
      </div>
      <span class="active-sub-pill">ACTIVE</span>
    `;
  } else {
    activeSubEl.classList.add("hidden");
  }

  const windows = DELIVERY_WINDOWS[state.mealSlot];
  const primaryWin = windows[0];

  homeBatchStrip.innerHTML = `
    <span><strong>${primaryWin.batchStudents} students</strong> at ${hostel.name.split("·")[0].trim()} in ${primaryWin.label} batch</span>
    <span>Free drop</span>
  `;

  document.querySelectorAll(".slot-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.slot === state.mealSlot);
  });

  const shortHostel = hostel.name.split("·")[0].trim();
  homePreviewHeading.textContent = `Serving ${state.mealSlot} near ${shortHostel}`;

  // Show top 2 kitchens on Home preview
  const previewKitchens = KITCHENS.slice(0, 2);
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
        </div>
      `;
    })
    .join("");

  homeKitchenPreview.querySelectorAll("[data-open-kitchen]").forEach((row) => {
    row.addEventListener("click", () => {
      navigateTo("providers");
    });
  });
}

// Render Screen 2: Provider Listings
function renderProviders() {
  const hostel = HOSTELS[state.hostelId];
  const shortHostel = hostel.name.split("·")[0].trim();
  listingHeading.textContent = `Kitchens serving ${shortHostel}`;

  const q = state.searchQuery.trim().toLowerCase();

  const filtered = KITCHENS.filter((k) => {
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

  // Bind menu toggle buttons
  kitchenListContainer.querySelectorAll("[data-toggle-menu]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.toggleMenu;
      state.openMenus[id] = !state.openMenus[id];
      renderProviders();
    });
  });

  // Bind View Plans buttons (connects to Phase 3 next)
  kitchenListContainer.querySelectorAll("[data-view-plans]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const kitchen = KITCHENS.find((item) => item.id === btn.dataset.viewPlans);
      if (typeof openPlansForKitchen === "function") {
        openPlansForKitchen(kitchen.id);
      } else {
        showToast(`Selected ${kitchen.name}`);
      }
    });
  });
}

// Event Listeners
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

document.getElementById("homeExploreBtn").addEventListener("click", () => {
  navigateTo("providers");
});

document.getElementById("seeAllKitchensBtn").addEventListener("click", () => {
  navigateTo("providers");
});

kitchenSearchInput.addEventListener("input", (e) => {
  state.searchQuery = e.target.value;
  renderProviders();
});

document.querySelectorAll(".filter-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    state.filter = chip.dataset.filter;
    document.querySelectorAll(".filter-chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.filter === state.filter);
    });
    renderProviders();
  });
});

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.nav;
    if (target === "home" || target === "providers") {
      navigateTo(target);
    } else {
      showToast("My Plan opens once you subscribe (Phase 5 management screen next)");
    }
  });
});

// Initial render
renderHome();
renderProviders();

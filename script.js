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
    planKey: "weekly"  // daily | weekly | monthly
  }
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
  if (typeof openCustomizeScreen === "function") {
    openCustomizeScreen();
  } else {
    showToast("Opening customization...");
  }
});

// Render top location details & home batch info
function renderHome() {
  const hostel = HOSTELS[state.hostelId];
  hostelSelect.value = state.hostelId;
  locationSubtext.textContent = hostel.area;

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

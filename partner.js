// ============================================================================
// Swiggy Dabba — Tiffin Kitchen Partner Portal (partner.js)
// 1. Live Deliveries & Hostel Gate Crate Manifest (two-way synced with Student App)
// 2. Daily Operational Cutoff Timetable & Editable Mon-Fri Rotating Menu
// 3. Register as a Dabba Service (publishes directly into Student Kitchens)
// ============================================================================

const partnerState = {
  selectedKitchenId: localStorage.getItem("dabba_partner_kitchen") || "katori",
  activeTab: "deliveries", // deliveries | timetable | register
  slotFilter: "All",
  batchStages: JSON.parse(localStorage.getItem("dabba_batch_stages") || "{}")
};

const PARTNER_BATCH_LABELS = [
  "9:00 AM Headcount Locked",
  "Cooking & Tamper-Sealing Batch",
  "Handed Over in Hostel Gate Crates",
  "Delivered at Hostel Gate Racks"
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getKitchenBatchStage(kitchenId) {
  const activeSub = state.activeSubscription;
  if (activeSub && activeSub.kitchenId === kitchenId && typeof activeSub.trackStage === "number") {
    return activeSub.trackStage;
  }
  return typeof partnerState.batchStages[kitchenId] === "number"
    ? partnerState.batchStages[kitchenId]
    : 1;
}

function setKitchenBatchStage(kitchenId, nextStage) {
  partnerState.batchStages[kitchenId] = nextStage;
  localStorage.setItem("dabba_batch_stages", JSON.stringify(partnerState.batchStages));

  // Two-way sync: if the student has an active plan with this kitchen, update their tracker too!
  if (state.activeSubscription && state.activeSubscription.kitchenId === kitchenId) {
    state.activeSubscription.trackStage = nextStage;
    saveSubscription();
  }
}

function getDeliveriesForKitchen(kitchenId) {
  const baseList = SEEDED_DELIVERIES.filter((d) => d.kitchenId === kitchenId).map((d) => ({
    ...d,
    isLiveStudent: false
  }));

  // Inject the live student subscription from Student App if it belongs to this kitchen!
  const sub = state.activeSubscription;
  if (sub && sub.kitchenId === kitchenId) {
    const skippedTomorrow = (sub.pausedDays || []).includes("Tue");
    const liveStatus =
      sub.status === "Paused"
        ? "Plan Paused"
        : skippedTomorrow
        ? "Skipped Today"
        : "Scheduled";

    baseList.unshift({
      orderId: "YOU-LIVE",
      kitchenId: kitchenId,
      student: "Your Student Account (Live)",
      hostelId: sub.hostelId,
      slot: sub.mealType === "Lunch + Dinner" ? "Lunch" : sub.mealType,
      window: sub.windowLabel,
      diet: sub.diet,
      portion: sub.portion,
      spice: sub.spice,
      plan: sub.planTitle,
      status: liveStatus,
      isLiveStudent: true
    });
  }

  // For newly registered custom kitchens that have 0 seeded rows, add 2 realistic campus pilot orders
  if (baseList.length === 0) {
    const kitchen = getAllKitchens().find((k) => k.id === kitchenId);
    baseList.push(
      {
        orderId: "DB-NEW1",
        kitchenId: kitchenId,
        student: "Siddharth Jain (Hostel Pilot)",
        hostelId: "hostel-a",
        slot: "Lunch",
        window: "12:30 – 1:00 PM",
        diet: "Veg",
        portion: "Standard (3 Phulka + Rice)",
        spice: "Medium",
        plan: "1-Day Trial",
        status: "Scheduled",
        isLiveStudent: false
      },
      {
        orderId: "DB-NEW2",
        kitchenId: kitchenId,
        student: "Meera Kapoor (Block B)",
        hostelId: "north-block-b",
        slot: "Lunch",
        window: "12:30 – 1:00 PM",
        diet: kitchen && !kitchen.pureVeg ? "Non-Veg" : "Veg",
        portion: "All Roti (5 Phulka, no rice)",
        spice: "Low oil & mild",
        plan: "Weekly Plan",
        status: "Scheduled",
        isLiveStudent: false
      }
    );
  }

  return baseList;
}

function renderPartnerPortal() {
  const kitchens = getAllKitchens();
  if (!kitchens.some((k) => k.id === partnerState.selectedKitchenId)) {
    partnerState.selectedKitchenId = kitchens[0].id;
  }

  const selectEl = document.getElementById("partnerKitchenSelect");
  selectEl.innerHTML = kitchens
    .map(
      (k) =>
        `<option value="${k.id}" ${k.id === partnerState.selectedKitchenId ? "selected" : ""}>${escapeHtml(
          k.name
        )} (${k.pureVeg ? "Pure Veg" : "Veg & Non-Veg"})</option>`
    )
    .join("");

  const activeKitchen = kitchens.find((k) => k.id === partnerState.selectedKitchenId) || kitchens[0];
  document.getElementById("partnerKitchenMeta").innerHTML = `
    ${fssaiBadgeHTML(activeKitchen.pureVeg)}
    <span>FSSAI Lic. <strong>${escapeHtml(activeKitchen.fssai)}</strong></span>
    <span>· ${escapeHtml(activeKitchen.packaging)}</span>
    <span>· Base ₹${activeKitchen.pricePerMeal}/meal</span>
  `;

  document.querySelectorAll(".p-subtab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.ptab === partnerState.activeTab);
  });

  const contentEl = document.getElementById("partnerTabContent");
  if (partnerState.activeTab === "deliveries") {
    renderPartnerDeliveries(contentEl, activeKitchen);
  } else if (partnerState.activeTab === "timetable") {
    renderPartnerTimetable(contentEl, activeKitchen);
  } else {
    renderPartnerRegistration(contentEl);
  }
}

// ----------------------------------------------------------------------------
// TAB 1: Deliveries & Hostel Gate Crate Manifest
// ----------------------------------------------------------------------------
function renderPartnerDeliveries(container, kitchen) {
  const allOrders = getDeliveriesForKitchen(kitchen.id);
  const filteredOrders =
    partnerState.slotFilter === "All"
      ? allOrders
      : allOrders.filter((o) => o.slot === partnerState.slotFilter);

  const activeOrders = allOrders.filter((o) => o.status === "Scheduled");
  const skippedOrders = allOrders.filter((o) => o.status !== "Scheduled");
  const vegCount = activeOrders.filter((o) => o.diet === "Veg").length;
  const nonVegCount = activeOrders.length - vegCount;

  // Net kitchen payout estimate (~70% kitchen take per Slide 04/05: ₹84 on ₹120 meal)
  const netPerMeal = Math.round(kitchen.pricePerMeal * 0.7);
  const weeklyPayoutEst = activeOrders.length * 5 * netPerMeal;

  // Group active orders by Hostel Drop Crate
  const crateCounts = {};
  activeOrders.forEach((o) => {
    crateCounts[o.hostelId] = (crateCounts[o.hostelId] || 0) + 1;
  });

  const stageIdx = getKitchenBatchStage(kitchen.id);

  container.innerHTML = `
    <!-- Operational KPIs -->
    <div class="partner-kpi-grid">
      <div class="p-kpi-card">
        <span>Locked active dabbas</span>
        <strong>${activeOrders.length} meals</strong>
        <small>Post-9:00 AM cutoff count</small>
      </div>
      <div class="p-kpi-card">
        <span>Diet prep split</span>
        <strong>${vegCount} Veg · ${nonVegCount} Non-Veg</strong>
        <small>Separate tamper-band labels</small>
      </div>
      <div class="p-kpi-card">
        <span>Pre-cutoff skips</span>
        <strong>${skippedOrders.length} skipped</strong>
        <small>Zero over-cooking waste</small>
      </div>
      <div class="p-kpi-card">
        <span>Est. 5-day settlement</span>
        <strong class="payout-green">₹${weeklyPayoutEst.toLocaleString("en-IN")}</strong>
        <small>₹${netPerMeal}/meal net payout</small>
      </div>
    </div>

    <!-- Live Batch Dispatch Bar -->
    <div class="batch-dispatch-panel">
      <div>
        <span class="dispatch-label">CURRENT BATCH STATUS</span>
        <strong class="dispatch-stage">${PARTNER_BATCH_LABELS[stageIdx]}</strong>
        <p class="dispatch-hint">Updating batch stage here automatically updates the live student tracker in "My Plan".</p>
      </div>
      <button type="button" class="btn-primary" id="partnerAdvanceBatchBtn">
        ${stageIdx < 3 ? "Advance batch stage →" : "Reset batch cycle"}
      </button>
    </div>

    <!-- Hostel Gate Insulated Crate Grouping -->
    <div class="crate-summary-section">
      <h2 class="p-section-title">Hostel gate crate packing (${activeOrders.length} sealed dabbas)</h2>
      <div class="crate-cards-grid">
        ${Object.keys(HOSTELS)
          .map((hId) => {
            const h = HOSTELS[hId];
            const count = crateCounts[hId] || 0;
            return `
              <div class="crate-box ${count > 0 ? "has-items" : ""}">
                <div class="crate-top">
                  <strong>${escapeHtml(h.name.split("·")[0].trim())} Crate</strong>
                  <span class="crate-count">${count} ${count === 1 ? "dabba" : "dabbas"}</span>
                </div>
                <p>${escapeHtml(h.area)} · Window ${h.defaultWindow}</p>
              </div>
            `;
          })
          .join("")}
      </div>
    </div>

    <!-- Deliveries Manifest Table -->
    <div class="manifest-section">
      <div class="manifest-header">
        <h2 class="p-section-title">Student delivery manifest</h2>
        <div class="slot-filter-pills">
          ${["All", "Breakfast", "Lunch", "Dinner"]
            .map(
              (s) =>
                `<button type="button" class="filter-chip ${
                  partnerState.slotFilter === s ? "active" : ""
                }" data-pslot="${s}">${s}</button>`
            )
            .join("")}
        </div>
      </div>

      <div class="manifest-table-wrap">
        <table class="manifest-table">
          <thead>
            <tr>
              <th>Order / Student</th>
              <th>Drop Gate &amp; Window</th>
              <th>Dabba Prep Spec</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${filteredOrders
              .map((o) => {
                const hostelName = HOSTELS[o.hostelId] ? HOSTELS[o.hostelId].name : o.hostelId;
                const isScheduled = o.status === "Scheduled";
                const statusBadgeText = isScheduled
                  ? stageIdx >= 2
                    ? stageIdx === 3
                      ? "Dropped at Gate"
                      : "In Rider Crate"
                    : "Locked for Prep"
                  : o.status;

                return `
                  <tr class="${o.isLiveStudent ? "live-student-row" : ""} ${
                  !isScheduled ? "muted-row" : ""
                }">
                    <td>
                      <div class="m-student-cell">
                        <span class="m-order-id">${escapeHtml(o.orderId)}</span>
                        <strong>${escapeHtml(o.student)}</strong>
                        <span class="m-plan-sub">${escapeHtml(o.plan)}</span>
                      </div>
                    </td>
                    <td>
                      <strong>${escapeHtml(hostelName)}</strong>
                      <span class="m-subline">${escapeHtml(o.slot)} · ${escapeHtml(o.window)}</span>
                    </td>
                    <td>
                      <div class="m-diet-line">
                        ${fssaiBadgeHTML(o.diet === "Veg")}
                        <strong>${escapeHtml(o.diet)}</strong>
                        <span>· ${escapeHtml(o.spice)}</span>
                      </div>
                      <span class="m-subline">${escapeHtml(o.portion)}</span>
                    </td>
                    <td>
                      <span class="m-status-pill ${isScheduled ? "active" : "skipped"}">
                        ${escapeHtml(statusBadgeText)}
                      </span>
                    </td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("partnerAdvanceBatchBtn").onclick = () => {
    const next = stageIdx < 3 ? stageIdx + 1 : 0;
    setKitchenBatchStage(kitchen.id, next);
    renderPartnerPortal();
    showToast(`Batch updated: ${PARTNER_BATCH_LABELS[next]}`);
  };

  container.querySelectorAll("[data-pslot]").forEach((chip) => {
    chip.onclick = () => {
      partnerState.slotFilter = chip.dataset.pslot;
      renderPartnerPortal();
    };
  });
}

// ----------------------------------------------------------------------------
// TAB 2: Daily Ops Timetable & Editable Mon-Fri Rotating Menu
// ----------------------------------------------------------------------------
function renderPartnerTimetable(container, kitchen) {
  container.innerHTML = `
    <div class="timetable-two-col">
      <!-- Left: Daily Operational Cutoff & Dispatch Schedule -->
      <div class="partner-card">
        <h2 class="p-section-title">Daily kitchen &amp; rider timetable</h2>
        <p class="p-section-sub">Fixed campus batch schedule keeps kitchen prep predictable and eliminates rush single-order chaos.</p>

        <div class="ops-timeline">
          ${KITCHEN_OPS_TIMETABLE.map(
            (item) => `
              <div class="ops-row">
                <div class="ops-time-col">
                  <strong>${escapeHtml(item.time)}</strong>
                  <span class="ops-slot-tag ${item.slot.toLowerCase()}">${escapeHtml(item.slot)}</span>
                </div>
                <div class="ops-detail-col">
                  <strong>${escapeHtml(item.stage)}</strong>
                  <p>${escapeHtml(item.detail)}</p>
                </div>
              </div>
            `
          ).join("")}
        </div>
      </div>

      <!-- Right: Editable Mon-Fri Rotating Menu Timetable -->
      <div class="partner-card">
        <h2 class="p-section-title">Mon – Fri rotating menu (${escapeHtml(kitchen.name)})</h2>
        <p class="p-section-sub">Edit any day's homestyle menu below — changes publish immediately to students browsing your kitchen.</p>

        <form id="menuTimetableForm" class="menu-edit-form">
          <div class="menu-field-group">
            <label>Today's featured Lunch dabba</label>
            <input type="text" name="todayLunch" value="${escapeHtml(kitchen.todayMeals.Lunch)}" required />
          </div>
          <div class="menu-field-group">
            <label>Today's featured Dinner dabba</label>
            <input type="text" name="todayDinner" value="${escapeHtml(kitchen.todayMeals.Dinner)}" required />
          </div>

          <div class="weekday-inputs-title">Weekly Lunch / Dinner Rotation</div>
          ${kitchen.weeklyMenu
            .map(
              (row, i) => `
                <div class="weekday-edit-row">
                  <span class="w-day-badge">${escapeHtml(row.day)}</span>
                  <input type="text" name="day_${i}" value="${escapeHtml(row.menu)}" required />
                </div>
              `
            )
            .join("")}

          <button type="submit" class="btn-primary full-width-btn" style="margin-top: 12px;">
            Save &amp; publish menu timetable
          </button>
        </form>
      </div>
    </div>
  `;

  document.getElementById("menuTimetableForm").onsubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const overrides = JSON.parse(localStorage.getItem("dabba_menu_overrides") || "{}");

    const updatedWeekly = kitchen.weeklyMenu.map((row, i) => ({
      day: row.day,
      menu: String(formData.get(`day_${i}`) || row.menu).trim()
    }));

    overrides[kitchen.id] = {
      todayMeals: {
        ...kitchen.todayMeals,
        Lunch: String(formData.get("todayLunch") || kitchen.todayMeals.Lunch).trim(),
        Dinner: String(formData.get("todayDinner") || kitchen.todayMeals.Dinner).trim()
      },
      weeklyMenu: updatedWeekly
    };

    localStorage.setItem("dabba_menu_overrides", JSON.stringify(overrides));
    renderHome();
    renderProviders();
    renderPartnerPortal();
    showToast(`Updated live menu timetable for ${kitchen.name}`);
  };
}

// ----------------------------------------------------------------------------
// TAB 3: Register New Tiffin / Dabba Service
// ----------------------------------------------------------------------------
function renderPartnerRegistration(container) {
  container.innerHTML = `
    <div class="register-layout">
      <div class="partner-card">
        <div class="reg-header-row">
          <div>
            <h2 class="p-section-title">Register as a Swiggy Dabba kitchen</h2>
            <p class="p-section-sub">Onboard your local tiffin service or home kitchen to serve nearby college hostels with guaranteed pre-cutoff meal counts.</p>
          </div>
          <button type="button" class="btn-secondary" id="prefillDemoKitchenBtn">
            Auto-fill sample tiffin service
          </button>
        </div>

        <form id="registerKitchenForm" class="reg-form-grid">
          <div class="reg-field">
            <label for="regName">Kitchen / Tiffin service name *</label>
            <input id="regName" name="name" type="text" placeholder="e.g. Annapurna Ghar Ka Dabba" required />
          </div>

          <div class="reg-field">
            <label for="regNote">Owner &amp; campus locality *</label>
            <input id="regNote" name="cookNote" type="text" placeholder="e.g. Run by Kavita Aunty · University Gate 3" required />
          </div>

          <div class="reg-field">
            <label for="regDiet">Kitchen dietary type *</label>
            <select id="regDiet" name="pureVeg">
              <option value="true">Pure Vegetarian Kitchen</option>
              <option value="false">Veg &amp; Non-Veg Kitchen</option>
            </select>
          </div>

          <div class="reg-field">
            <label for="regFssai">14-digit FSSAI License / Registration No. *</label>
            <input id="regFssai" name="fssai" type="text" pattern="[0-9]{14}" maxlength="14" placeholder="e.g. 20826001007845" required />
          </div>

          <div class="reg-field">
            <label for="regLunchPrice">Lunch / Dinner price per meal (₹) *</label>
            <input id="regLunchPrice" name="pricePerMeal" type="number" min="70" max="250" value="115" required />
          </div>

          <div class="reg-field">
            <label for="regBfPrice">Breakfast price per meal (₹) *</label>
            <input id="regBfPrice" name="breakfastPrice" type="number" min="50" max="180" value="80" required />
          </div>

          <div class="reg-field full-span">
            <label for="regPack">Dabba container &amp; seal standard *</label>
            <select id="regPack" name="packaging">
              <option value="3-tier stainless steel dabba (tamper-banded)">3-tier stainless steel dabba (tamper-banded)</option>
              <option value="Tamper-sealed 4-compartment meal box">Tamper-sealed 4-compartment meal box</option>
              <option value="Foil-insulated homestyle tiffin pack">Foil-insulated homestyle tiffin pack</option>
            </select>
          </div>

          <div class="reg-field full-span">
            <label for="regTodayLunch">Today's Lunch dabba menu *</label>
            <input id="regTodayLunch" name="todayLunch" type="text" placeholder="e.g. Arhar Dal Tadka, Paneer Matar, 4 Phulka Roti, Jeera Rice" required />
          </div>

          <div class="reg-field full-span">
            <label for="regTodayDinner">Today's Dinner dabba menu *</label>
            <input id="regTodayDinner" name="todayDinner" type="text" placeholder="e.g. Chana Masala, Aloo Gobhi, 4 Phulka Roti, Steamed Rice" required />
          </div>

          <div class="reg-field full-span">
            <label for="regTodayBf">Today's Breakfast menu *</label>
            <input id="regTodayBf" name="todayBf" type="text" placeholder="e.g. 2 Stuffed Gobhi Paratha, Fresh Curd & Pickle" required />
          </div>

          <div class="reg-submit-row full-span">
            <p class="compliance-note">
              By registering, you agree to 9:00 AM headcount locks, tamper-evident seals on every box, and scheduled batch crate pickup.
            </p>
            <button type="submit" class="btn-primary">
              Register &amp; publish to Student App
            </button>
          </div>
        </form>
      </div>
    </div>
  `;

  document.getElementById("prefillDemoKitchenBtn").onclick = () => {
    document.getElementById("regName").value = "Annapurna Ghar Ka Dabba";
    document.getElementById("regNote").value = "Run by Kavita Sharma · 500m from North Gate";
    document.getElementById("regDiet").value = "true";
    document.getElementById("regFssai").value = "20826001007845";
    document.getElementById("regLunchPrice").value = "115";
    document.getElementById("regBfPrice").value = "80";
    document.getElementById("regTodayLunch").value =
      "Gharwali Tur Dal, Matar Paneer, 4 Soft Phulka Roti, Jeera Rice";
    document.getElementById("regTodayDinner").value =
      "Moong Masoor Dal, Bhindi Masala, 4 Phulka Roti, Steamed Rice";
    document.getElementById("regTodayBf").value =
      "2 Aloo Methi Paratha, Fresh Dahi, Homemade Mango Pickle";
    showToast("Sample kitchen details filled — click Register to publish");
  };

  document.getElementById("registerKitchenForm").onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = String(fd.get("name")).trim();
    const pureVeg = fd.get("pureVeg") === "true";
    const lunchMenu = String(fd.get("todayLunch")).trim();
    const dinnerMenu = String(fd.get("todayDinner")).trim();
    const bfMenu = String(fd.get("todayBf")).trim();

    const newId = "custom-" + Date.now();
    const newKitchen = {
      id: newId,
      name: name,
      cookNote: String(fd.get("cookNote")).trim(),
      pureVeg: pureVeg,
      rating: 4.7,
      reviews: "New",
      distance: "0.5 km",
      pricePerMeal: Number(fd.get("pricePerMeal")) || 115,
      nonVegAddon: pureVeg ? 0 : 20,
      breakfastPrice: Number(fd.get("breakfastPrice")) || 80,
      fssai: String(fd.get("fssai")).trim(),
      image: pureVeg ? "images/kitchen-katori.jpg" : "images/kitchen-nimbu.jpg",
      packaging: String(fd.get("packaging")),
      todayMeals: {
        Breakfast: bfMenu,
        Lunch: lunchMenu,
        Dinner: dinnerMenu
      },
      weeklyMenu: [
        { day: "Mon", menu: lunchMenu },
        { day: "Tue", menu: dinnerMenu },
        { day: "Wed", menu: "Kadhi Pakora, Jeera Aloo, 4 Phulka Roti, Steamed Rice" },
        { day: "Thu", menu: "Rajma Masala, Seasonal Sabzi, 4 Phulka Roti, Jeera Rice" },
        { day: "Fri", menu: "Dal Tadka, Mix Veg Sabzi, 4 Phulka Roti, Pulao" }
      ]
    };

    const existing = JSON.parse(localStorage.getItem("dabba_custom_kitchens") || "[]");
    existing.push(newKitchen);
    localStorage.setItem("dabba_custom_kitchens", JSON.stringify(existing));

    partnerState.selectedKitchenId = newId;
    localStorage.setItem("dabba_partner_kitchen", newId);
    partnerState.activeTab = "deliveries";

    renderHome();
    renderProviders();
    renderPartnerPortal();
    showToast(`${name} registered & now live in Student Kitchens!`);
  };
}

// Partner Portal Event Listeners
document.getElementById("partnerKitchenSelect").addEventListener("change", (e) => {
  partnerState.selectedKitchenId = e.target.value;
  localStorage.setItem("dabba_partner_kitchen", partnerState.selectedKitchenId);
  renderPartnerPortal();
});

document.querySelectorAll(".p-subtab").forEach((tab) => {
  tab.addEventListener("click", () => {
    partnerState.activeTab = tab.dataset.ptab;
    renderPartnerPortal();
  });
});

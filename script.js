// ============================================================================
// Swiggy Dabba — Phase 1 Script (Dabba Home Interactions)
// Kept clean, readable, and easy to explain.
// ============================================================================

const HOSTEL_CLUSTERS = {
  "hostel-a": {
    title: "Hostel A Batch Active:",
    detail: " 14 students share the 12:30–1:00 PM gate drop."
  },
  "north-block-b": {
    title: "Block B Batch Active:",
    detail: " 19 students share the 12:30–1:15 PM gate drop."
  },
  "sector-4-pg": {
    title: "Sector 4 PG Batch Active:",
    detail: " 9 students share the 1:00–1:30 PM drop."
  }
};

const state = {
  selectedHostel: localStorage.getItem("dabba_hostel") || "hostel-a",
  selectedSlot: localStorage.getItem("dabba_slot") || "Lunch"
};

const hostelSelect = document.getElementById("hostelSelect");
const clusterText = document.getElementById("clusterText");
const mealSlotButtons = document.querySelectorAll(".meal-slot-card");
const findKitchenBtn = document.getElementById("findKitchenBtn");
const navButtons = document.querySelectorAll(".nav-item");
const toastEl = document.getElementById("toast");

let toastTimer = null;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("visible");
  }, 2400);
}

function updateClusterBanner() {
  const cluster = HOSTEL_CLUSTERS[state.selectedHostel];
  clusterText.innerHTML = `<strong>${cluster.title}</strong>${cluster.detail}`;
}

function updateSlotHighlight() {
  mealSlotButtons.forEach((btn) => {
    const isMatch = btn.dataset.slot === state.selectedSlot;
    btn.classList.toggle("selected", isMatch);
  });
}

// 1. Hostel location change
hostelSelect.value = state.selectedHostel;
updateClusterBanner();

hostelSelect.addEventListener("change", (event) => {
  state.selectedHostel = event.target.value;
  localStorage.setItem("dabba_hostel", state.selectedHostel);
  updateClusterBanner();
  showToast("Updated campus drop point");
});

// 2. Meal slot selection (Breakfast / Lunch / Dinner)
updateSlotHighlight();

mealSlotButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.selectedSlot = btn.dataset.slot;
    localStorage.setItem("dabba_slot", state.selectedSlot);
    updateSlotHighlight();
    showToast(`${state.selectedSlot} slot selected`);
  });
});

// 3. Find a Kitchen button (will connect to Screen 2 in Phase 2)
findKitchenBtn.addEventListener("click", () => {
  showToast(`Exploring ${state.selectedSlot} kitchens (Phase 2 next!)`);
});

// 4. Bottom navigation feedback
navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.nav;
    if (target === "home") return;
    showToast("Coming in the next phase!");
  });
});

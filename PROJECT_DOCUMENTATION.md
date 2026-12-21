# Swiggy Dabba — Complete Technical & Judge Documentation

**Live Public Web App:** [https://parvanshu12.github.io/SwiggyDabbaSystem/](https://parvanshu12.github.io/SwiggyDabbaSystem/)  
**Repository:** [https://github.com/Parvanshu12/SwiggyDabbaSystem](https://github.com/Parvanshu12/SwiggyDabbaSystem)

---

## 1. Executive Overview (For Judges)

**Swiggy Dabba** is an embedded campus tiffin subscription module designed for Swiggy. Instead of treating everyday student meals like expensive single on-demand orders (₹180–₹220/meal with individual delivery fees and packaging charges), Swiggy Dabba connects **verified local home kitchens and tiffin services** with **high-density student hostel & PG clusters**.

### Core Product Rules Demonstrated in the Prototype
1. **Honest 30-Minute Delivery Windows (Not False Minute ETAs):** Students pick a campus-aligned batch window (e.g., `12:30 – 1:00 PM` or `1:00 – 1:30 PM`) rather than a single-order dynamic timer.
2. **Batched Hostel-Gate Drops (`₹0` Delivery Fee):** Multiple subscriptions going to the same hostel gate in the same 30-minute window travel in one insulated crate, cutting per-meal delivery cost by >60%.
3. **9:00 AM Daily Operational Cutoff:** Students can skip or pause any upcoming meal before `9:00 AM` and receive **100% of that meal's value as Dabba Wallet Credit** toward their next renewal — while kitchens receive an exact, locked daily headcount at `9:00 AM` to prevent food waste.
4. **FSSAI & Hygiene Verification:** Every listed provider carries an FSSAI license/registration record, authentic Indian Veg/Non-Veg classification, and tamper-evident dabba packaging details.

---

## 2. Prototype Tech Stack & Database Architecture (For Programmers)

### Frontend & Runtime Stack
- **Architecture:** Responsive Device-Adaptive Single-Page Web Application built with semantic **HTML5**, modular **CSS3** (mobile-first phone shell below `820px` + full-screen multi-column `swiggy.com` desktop layout at `820px` and above), and **Vanilla ES6+ JavaScript** (`script.js` for Student App + `partner.js` for Tiffin Kitchen Partner Console).
- **Zero-Dependency Static Deployment:** Hosted on **GitHub Pages** over global CDN + HTTPS (`https://parvanshu12.github.io/SwiggyDabbaSystem/`). Choosing a zero-cold-start client architecture guarantees instant `<300ms` load times for evaluators on both mobile phones and desktop computers with zero risk of free-tier backend server hibernation.

### Which Database Does This Prototype Use?
For instant, zero-login public evaluation, this prototype uses a **two-layer client data store**:

1. **Structured In-Memory Seed Store (`data.js`):**
   - Stores normalized JSON collections for `HOSTELS` (campus drop clusters), `KITCHENS` (verified tiffin providers, pricing, FSSAI numbers, rotating menus), and `DELIVERY_WINDOWS` (batched 30-minute campus slots).
2. **Browser Web Storage (`window.localStorage`):**
   - Acts as a persistent client-side key-value document store so a judge's active subscription, skipped weekdays, wallet refund credits, live tracker stage, and selected hostel persist across page reloads.

#### Exact `localStorage` Keys & JSON Schema
| Key | Type | Purpose |
| :--- | :--- | :--- |
| `dabba_hostel` | `string` | Selected campus drop-zone ID (`"hostel-a"`, `"north-block-b"`, `"sector-4-pg"`) |
| `dabba_slot` | `string` | Active meal time browse filter (`"Breakfast"`, `"Lunch"`, `"Dinner"`) |
| `dabba_active_sub` | `JSON Object` | Active student subscription record (live-synced into Kitchen Partner manifest) |
| `dabba_custom_kitchens` | `JSON Array` | New tiffin services onboarded via the Kitchen Partner `+ Register Kitchen` form |
| `dabba_menu_overrides` | `JSON Object` | Live Mon–Fri menu timetable updates saved by kitchens in the Partner Console |
| `dabba_batch_stages` | `JSON Object` | Current batch dispatch stage per kitchen (two-way synced with Student live tracker) |

```json
{
  "kitchenId": "katori",
  "kitchenName": "Katori Home Kitchen",
  "planKey": "weekly",
  "planTitle": "Weekly Plan",
  "mealType": "Lunch",
  "mealCount": 5,
  "diet": "Veg",
  "portion": "Standard (3 Phulka + Rice)",
  "spice": "Medium",
  "windowLabel": "12:30 – 1:00 PM",
  "hostelId": "hostel-a",
  "hostelName": "Hostel A · Main Gate",
  "startDay": "Tomorrow",
  "totalPaid": 600,
  "perMealValue": 120,
  "status": "Active",
  "trackStage": 1,
  "pausedDays": ["Wed"],
  "credits": 120
}
```

---

## 3. Test Dataset Specification (Kitchens, Hostels & Pricing)

### A. 4 Test Tiffin Providers (`KITCHENS` in `data.js`)
Aligned directly with the **4-provider campus pilot model (2 Pure Veg + 2 Veg & Non-Veg)**:

| # | Kitchen Name | Diet Type | Rating | Distance | Base Lunch/Dinner | Breakfast | Non-Veg Add-on | Packaging & Test FSSAI ID |
| :- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Katori Home Kitchen** | Pure Veg | ★ 4.7 (`310+`) | `0.8 km` | `₹120/meal` | `₹85/meal` | N/A (Pure Veg) | 3-tier steel / foil-sealed · `20824001004128` |
| **2** | **Maa's Rasoi** | Pure Veg | ★ 4.8 (`480+`) | `1.1 km` | `₹115/meal` | `₹80/meal` | N/A (Pure Veg) | Tamper-sealed box · `20824001003892` |
| **3** | **Nimbu Tiffin Co.** | Veg & Non-Veg | ★ 4.6 (`245+`) | `1.4 km` | `₹125/meal` | `₹90/meal` | `+₹20/meal` | Tamper-banded steel dabba · `20824001005510` |
| **4** | **Campus Dabba Kitchen** | Veg & Non-Veg | ★ 4.4 (`195+`) | `0.6 km` | `₹110/meal` | `₹75/meal` | `+₹15/meal` | Foil-packed insulated box · `20824001002944` |

Each provider includes:
- Daily menu items for **Breakfast**, **Lunch**, and **Dinner** (`todayMeals`).
- A **5-day Monday–Friday rotating menu** (`weeklyMenu`) viewable directly inside Screen 2 (`Kitchens`) and dynamically linked to Screen 5 (`Upcoming meals`).

### B. 3 Test Campus Drop Clusters (`HOSTELS` in `data.js`)
| Cluster ID | Campus Drop Point | Drop Details | Sample Active Batch Size |
| :--- | :--- | :--- | :--- |
| `hostel-a` | **Hostel A · Main Gate** | North Campus · Gate Rack 2 | 14 students |
| `north-block-b` | **Hostel Block B · North Gate** | North Campus · Security Desk Drop | 19 students |
| `sector-4-pg` | **Sector 4 · Student PG Lane** | 0.9 km from Main Gate · Pocket C | 9 students |

### C. Pricing & Billing Formulas Implemented in `script.js`
- **Single Meal / 1-Day Trial (`daily`):** `1 weekday` at standard kitchen slot rate.
- **Weekly Plan (`weekly`):** `5 weekdays (Mon–Fri)` = `5 × dailyRate` (e.g., `5 × ₹120 = ₹600`).
- **Monthly Plan (`monthly`):** `20 weekdays (4 weeks Mon–Fri)` with an automatic **5% recurring discount** (`Math.round(dailyRate * 0.95) × 20`).
- **Lunch + Dinner Combo (`Combo`):** Includes a **`₹15/day` bundle discount** (`pricePerMeal × 2 - 15`).
- **Batched Delivery Savings:** Crosses out the ₹30/meal standalone delivery equivalent (`mealCount × ₹30`) and bills **`FREE` (`₹0`)** for hostel-gate batch drops.

---

## 4. Production Engineering Mapping: Which Databases Does Swiggy Actually Use?

In our **prototype**, data lives in `data.js` + `localStorage` so judges can test immediately in the browser. In **Swiggy's real-world production microservices architecture** (as documented on *Swiggy Bytes*, Swiggy's official engineering blog), Swiggy uses a **polyglot database architecture** where each database handles a specific workload.

Here is how **Swiggy Dabba** plugs into Swiggy's actual production stack:

```
Student App ──► API Gateway ──► Subscription Service (MySQL: ACID plans, billing & skip-credit wallet)
                                      │
                                      ├──► Daily Schedule Store (Amazon DynamoDB: per-day meal states & skips)
                                      ├──► Search & Filtering (Elasticsearch: nearby kitchens, veg/price filters)
                                      ├──► Batch & Capacity Cache (Redis: live hostel slot counts & rider GPS)
                                      └──► 9:00 AM Cutoff Event Bus (Apache Kafka / Confluent)
                                                ├──► Locks kitchen daily headcount (Provider App)
                                                └──► Generates grouped hostel-crate manifest (Delivery Fleet)
```

| Production Technology at Swiggy | Why Swiggy Uses It in Production | Exact Role in Swiggy Dabba |
| :--- | :--- | :--- |
| **MySQL** *(Relational / ACID RDBMS)* | Strict ACID transactions for money, orders, payments, and restaurant master records. | Stores **Subscription Contracts**, **UPI payment receipts**, **Dabba Skip-Credit Wallet ledgers**, **FSSAI compliance records**, and **weekly provider payout settlements**. |
| **Amazon DynamoDB** *(Managed NoSQL Key-Value/Document DB)* | Single-digit millisecond reads/writes during massive lunch & dinner traffic surges without relational join bottlenecks. | Stores **per-day meal delivery instances** (`Scheduled` / `Skipped` / `Delivered`), preference overrides (Roti/Rice/Spice), and 4-stage live batch tracking states. |
| **Redis** *(In-Memory Cache & Geospatial Store)* | Ultra-fast sub-millisecond reads, TTL caching, and real-time driver/cluster state. | Tracks **live hostel window batch density** (e.g., `14/20 slots filled at Hostel A 12:30 PM`), remaining kitchen daily capacity, and live delivery partner coordinates. |
| **Elasticsearch** *(Distributed Search Engine)* | Full-text dish/restaurant search, multi-attribute filtering, and geo-radius queries synced from MySQL. | Powers **Screen 2 (`Provider Listings`)**: searching dishes like *"rajma"* or *"paratha"* and filtering by `Pure Veg`, `Under ₹120`, and `Rated 4.6+` within `2 km` of a hostel pin. |
| **Apache Kafka (Confluent)** *(Distributed Event Streaming)* | Decouples high-volume order, payment, and logistics microservices asynchronously. | Fires the **9:00 AM Cutoff Event Stream**: locks active meal counts, sends exact prep quantities to tiffin kitchens, and groups hostel orders into single rider batch routes. |

---

## 5. Swiggy MCP Alignment vs. Simulated Scope

As noted in the business case slides:
- **Aligned with Existing Swiggy Rails:** Campus pin selection, kitchen discovery, menu browsing, rating/FSSAI display, and UPI checkout build directly on capabilities Swiggy already operates in production (and exposes in its Food MCP surface for discovery/cart/checkout).
- **New Dabba Subscription Engine (Simulated in Prototype):** Multi-week recurring schedules (`Weekly` / `Monthly`), `9:00 AM` cutoff enforcement, per-day `Skip → Wallet Credit` ledgering, and hostel-gate batch window clustering are new subscription primitives simulated end-to-end in this web app.

---

## 6. Codebase Guide & How to Run Locally

```text
swiggy-dabba-system/
├── index.html                 # Responsive shell for 5 Student screens + Kitchen Partner Console
├── style.css                  # Mobile (<820px) + Full-screen Desktop (>=820px) Swiggy design system
├── data.js                    # Seed data: 3 hostel clusters, 4 FSSAI kitchens, ops timetable & batch orders
├── script.js                  # Student 5-screen flow, pricing math, bill & skip-credit logic
├── partner.js                 # Kitchen Partner Console: deliveries, crate grouping, menu editor & onboarding
├── images/                    # Bundled local food, home-kitchen & hostel-gate handoff photos
├── README.md                  # Quick overview & live public link
└── PROJECT_DOCUMENTATION.md   # Full judge + developer technical reference (this file)
```

### Run Locally in Any Browser
Because the prototype has zero build-step lock-in, you can run it in either of two ways:
1. **Direct Open:** Double-click `index.html` in any modern browser, or
2. **Local HTTP Server:**
   ```bash
   npx serve -l 4173
   # or with Python:
   python -m http.server 4173
   ```
   Then visit `http://localhost:4173`.

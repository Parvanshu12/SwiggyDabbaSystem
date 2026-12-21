# Swiggy Dabba — Campus Home-Style Meal Subscriptions

**Live Public Web App:** [https://parvanshu12.github.io/SwiggyDabbaSystem/](https://parvanshu12.github.io/SwiggyDabbaSystem/)  
**Detailed Judge & Technical Documentation:** [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md)  
**Presentation Deck (with Real App Screenshots):** [Swiggy_Dabba_Presentation.pptx](./Swiggy_Dabba_Presentation.pptx) · [Swiggy_Dabba_Presentation.pdf](./Swiggy_Dabba_Presentation.pdf)

Swiggy Dabba integrates verified local tiffin (dabba) providers directly into Swiggy so college students in hostels, PGs, and rented flats can subscribe to affordable, regular, home-style meals with batched hostel-gate drops and flexible pause/skip controls.

## Responsive Device-Aware Design
- **On Computer / Laptop (`>= 820px`):** Full-screen `swiggy.com`-style web layout with top navigation, 2-column kitchen grids, split checkout summary, and full-width Partner operations dashboard.
- **On Mobile Phone (`< 820px`):** Edge-to-edge native mobile app layout with bottom tab navigation and sticky mobile checkout bars.

## Two Connected Portals (Live Two-Way Sync)

### 1. Student App (5 Core Prototype Screens)
1. **Dabba Home** — Campus drop-point selector, active subscription strip, Breakfast/Lunch/Dinner batch windows, and nearby kitchen previews.
2. **Provider Listings (Kitchens)** — FSSAI-verified local tiffin kitchens with dish search, Pure Veg / price / rating filters, and expandable Mon–Fri rotating menus.
3. **Subscription Plans** — Meal slot choice (`Breakfast`, `Lunch`, `Dinner`, `Lunch + Dinner`) across `1-Day Trial`, `Weekly (5 weekdays)`, and `Monthly (20 weekdays)` packages.
4. **Customize Subscription** — Veg/Non-Veg preference, Roti & Rice balance, spice level, 30-minute batched hostel delivery windows, and itemized zero-delivery-fee bill.
5. **My Subscription (My Plan)** — 4-stage live batch delivery tracker, per-day Skip/Resume with automatic wallet credit, full plan Pause/Resume, order modification, and instant gate-issue refund credit.

### 2. Tiffin Kitchen Partner Console
- **Deliveries & Hostel Crates:** Post-cutoff locked meal count, Veg/Non-Veg prep split, pre-cutoff skip tracking, insulated hostel crate packing summary, and full Student Delivery Manifest (live-synced with subscriptions and batch stage updates).
- **Daily Ops Timetable & Editable Menu:** Fixed campus cutoff/cooking/pickup timetable (`6:30 AM` to `7:10 PM`) plus an editable Monday–Friday rotating menu that updates Student listings immediately.
- **Register New Dabba Kitchen:** FSSAI-verified onboarding form that publishes new local tiffin providers directly into the Student `Kitchens` directory in real time.

## Project Structure
- `index.html` — Responsive shell for both Student App and Tiffin Kitchen Partner Console
- `style.css` — Mobile-first + full-screen desktop responsive stylesheet
- `data.js` — Hostel clusters, 4 seeded FSSAI kitchens, operational timetable, and seeded student batch deliveries
- `script.js` — Student 5-screen flow, dynamic billing, and `localStorage` subscription state
- `partner.js` — Kitchen Partner Console (delivery manifest, crate grouping, menu timetable editor, and kitchen registration)
- `images/` — Local kitchen, tiffin, and hostel-gate handoff photography

# Swiggy Dabba — Campus Home-Style Meal Subscriptions

**Live Public Prototype:** [https://parvanshu12.github.io/SwiggyDabbaSystem/](https://parvanshu12.github.io/SwiggyDabbaSystem/)  
**Detailed Judge & Technical Documentation:** [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md)

Swiggy Dabba integrates verified local tiffin (dabba) providers directly into Swiggy so college students in hostels, PGs, and rented flats can subscribe to affordable, regular, home-style meals with batched hostel-gate drops and flexible pause/skip controls.

## Five Core Prototype Screens
1. **Dabba Home** — Campus drop-point selector, active subscription strip, Breakfast/Lunch/Dinner batch windows, and nearby kitchen previews.
2. **Provider Listings (Kitchens)** — FSSAI-verified local tiffin kitchens with dish search, Pure Veg / price / rating filters, and expandable Mon–Fri rotating menus.
3. **Subscription Plans** — Meal slot choice (`Breakfast`, `Lunch`, `Dinner`, `Lunch + Dinner`) across `1-Day Trial`, `Weekly (5 weekdays)`, and `Monthly (20 weekdays)` packages.
4. **Customize Subscription** — Veg/Non-Veg preference, Roti & Rice balance, spice level, 30-minute batched hostel delivery windows, and itemized zero-delivery-fee bill.
5. **My Subscription (My Plan)** — 4-stage live batch delivery tracker, per-day Skip/Resume with automatic wallet credit, full plan Pause/Resume, order modification, and instant gate-issue refund credit.

## Project Structure
- `index.html` — Mobile-first app shell and 5 interactive screens
- `style.css` — Swiggy-aligned visual design system (responsive for mobile & desktop)
- `data.js` — Hostel clusters, FSSAI-verified local kitchens, rotating weekly menus, and delivery windows
- `script.js` — Screen navigation, plan calculator, customization billing, and `localStorage` subscription management
- `images/` — Local kitchen, tiffin, and hostel-gate handoff photography

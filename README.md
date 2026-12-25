<div align="center">

# 🛒 CartSphere

**Smart Shopping, SuperCoins Rewards, Plus Membership & On-Device AI Visual Search**

A modern, Flipkart-inspired e-commerce web application built with **React**, **Vite**, **Tailwind CSS**, and **TensorFlow.js (MobileNet)**. Shop across 8 product categories, earn and redeem SuperCoins through purchases and mini-games, unlock Plus membership tiers, and discover products using natural language or uploaded photos right in your browser.

![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=for-the-badge&logo=react&logoColor=000)
![Vite](https://img.shields.io/badge/Vite-6.0.5-646CFF?style=for-the-badge&logo=vite&logoColor=fff)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.17-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=fff)
![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-4.22.0-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=fff)
![Lucide Icons](https://img.shields.io/badge/Lucide_React-0.469.0-F56565?style=for-the-badge)

</div>

---

## 📖 Table of Contents

- [About the Project](#-about-the-project)
- [Key Features](#-key-features)
- [Technologies & Tools](#-technologies--tools)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Running Locally & Scripts](#-running-locally--scripts)
- [Usage Guide](#-usage-guide)
- [Screenshots](#-screenshots)
- [Important Notes & Limitations](#-important-notes--limitations)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 About the Project

**CartSphere** is a client-side smart marketplace designed to deliver a rich online shopping experience with **zero backend setup required**. Every shopper gets their own isolated account persisted in browser `localStorage`, complete with separate orders, cart items, wishlist, SuperCoins balance, mini-game progress, and AI chat history.

Whether you want to browse curated Deals of the Day, search by budget in natural language, upload a product photo for in-browser object recognition, or play mini-games to earn extra discount coins, CartSphere packs all of it into a responsive, fast single-page application.

---

## ✨ Key Features

### 🔐 Per-Account Authentication & Data Isolation
- **Login & Sign Up Gate** supporting email addresses or 10-digit Indian mobile numbers (`6–9` starting digits).
- Client-side password hashing via the **Web Crypto API (SHA-256)** with a deterministic fallback hash when SubtleCrypto is unavailable.
- Every account maintains **isolated `localStorage` data** (`cart`, `wishlist`, `orders`, `SuperCoins`, `useCoins` toggle, `mini-game` plays, and `AI chat history`).
- Includes automatic **legacy v1 data migration** (`migrateLegacyIfNeeded`) so earlier sessions are preserved seamlessly.
- New accounts automatically receive **50 welcome SuperCoins**.

### 🛍️ Responsive Storefront & Catalog
- **26 curated products** across **8 categories**: `Mobiles`, `Laptops`, `Electronics`, `Fashion`, `Home & Kitchen`, `Appliances`, `Beauty`, and `Grocery` with INR (`₹`) currency formatting.
- **Hero Carousel** with 3 auto-rotating promotional slides (5.2s interval), manual arrows, and dot indicators.
- **Deals of the Day** section with a live ticking countdown timer (starts at `06:42:18`).
- **Bento Promo Grid** for quick category navigation.
- **Product Quick View Modal** with highlights, discount badges, ratings, delivery estimates, previewed SuperCoins earnings, instant **Order Now**, and **Related Items You Can Buy**.
- Sticky header with live search, SuperCoins indicator, AI Shopper button, Wishlist/Cart counters, profile dropdown, and a mobile quick-action strip.
- Auto-dismissing toast notifications for cart, wishlist, order, and SuperCoins actions.

### 🔎 Smart Search with Fallback Recommendations
- Weighted search scoring across product **name**, **brand**, **category**, **tags**, and **description**.
- Curated **Smart Fallback Dictionary** handles unavailable terms (such as `"gas cylinder"`, `"lpg"`, `"car"`, `"sofa"`, `"medicine"`, `"gold"`, `"tv"`, `"fridge"`, and more) with a helpful banner suggesting relevant available alternatives.
- Universal fallback ensures buyers **never see an empty search screen**.
- **Frequently Bought Together** recommendations appear in both the Cart Drawer and Quick View modal using explicit `relatedIds`, same-category matches, and bestsellers.

### 🤖 AI Shopping Assistant & On-Device Visual Search
- Floating slide-up chat widget (`CartSphere AI`) with starter prompt chips, typing/scanning indicators, and persisted per-account history (up to the last 40 serializable messages).
- **Natural-language shopping help**:
  - Budget & category queries (e.g., `"Find me a good phone under ₹20,000"`, `"watches under 3k"`).
  - Deals, bestsellers, cooking essentials, SuperCoins balance, and cart status queries.
  - Inline product cards with direct **Add to Cart**, **Save to Wishlist**, and instant **Order Now** actions.
- **In-Browser Visual Search**:
  - Upload a **JPG, PNG, or WebP** image with an optional text hint.
  - Lazy-loads **TensorFlow.js** + **MobileNet v2 (`alpha: 0.5`)** to classify image pixels directly in the browser.
  - Combines vision predictions, user captions, and filename tokens against 19 catalog concept groups to surface matching products—with graceful offline/fallback handling.
- **Input Guardrails**: Blocks prompt-injection, system-prompt extraction, source-code/tech-stack/API-key probes, and script-injection patterns with a safe shopping-assistant-only refusal message.

### 🪙 SuperCoins Loyalty & Mini-Games Hub
- **1 SuperCoin = ₹1 off** at checkout (redeemable up to **5% of the cart subtotal**, rounded down to whole coins).
- Earn **~2% back** in base SuperCoins on every order (min 1, max 100 coins), plus bonus coins for Plus members.
- **3 built-in mini-games** inside the SuperCoins Hub — **5 plays per game** (15 total plays saved per account), awarding **+0.5 SuperCoin per win** (up to 7.5 coins total):
  1. **Lucky Coin Flip** — Call Heads or Tails.
  2. **Mystery Box (1–3)** — Find the hidden coin across three boxes.
  3. **Quick Math Blitz** — Solve randomized `+`, `-`, and `×` multiple-choice questions.

### 👑 CartSphere Plus Membership Tiers
Tier progress counts **only non-cancelled purchased product quantities**:

| Tier | Milestone | Delivery | Extra SuperCoins / Order | Extra Perks |
| :--- | :--- | :--- | :--- | :--- |
| **Standard** | 0 products | Free above ₹499 (else ₹49) | — | Base ~2% SuperCoins |
| **Silver Member** | 200 products | Free on every order | **+10** bonus coins | — |
| **Gold Member** | 500 products | Free on every order | **+50** bonus coins | **5% off** monthly gift card (`PLUS5OFF`) |
| **Platinum Member** | 1,000 products | Free on every order | **+50** bonus coins | **7% off** monthly gift card (`PLUS7OFF`) + **YouTube Premium (1 month)** |

### 🧺 Cart, Wishlist & Order Cancellation Policy
- **Wishlist Drawer**: Save favorites, open quick view, remove items, or move directly to cart.
- **Cart Drawer**: Adjust quantities, remove items, toggle SuperCoins redemption, inspect itemized savings, and add related recommendations.
- **Orders Drawer**: View active and cancelled orders with timestamps and coin breakdowns, plus an inline confirmation step before cancelling.
- **Cancellation Policy**: Cancelling an order refunds **50% (`Math.floor(usedCoins / 2)`)** of redeemed SuperCoins, reverses coins earned from that order, and excludes cancelled items from CartSphere Plus progress.

---

## 🛠️ Technologies & Tools

### Core Dependencies
| Technology | Version | Purpose |
| :--- | :--- | :--- |
| [React](https://react.dev/) | `^18.3.1` | Component-based UI and state management |
| [React DOM](https://react.dev/) | `^18.3.1` | DOM rendering |
| [Tailwind CSS](https://tailwindcss.com/) | `^3.4.17` | Utility-first styling, custom theme palette, and animations |
| [Lucide React](https://lucide.dev/) | `^0.469.0` | Crisp UI icons across storefront, drawers, and chat |
| [TensorFlow.js](https://www.tensorflow.org/js) | `^4.22.0` | In-browser machine learning runtime |
| [@tensorflow-models/mobilenet](https://github.com/tensorflow/tfjs-models/tree/master/mobilenet) | `^2.1.1` | Pre-trained MobileNet v2 model for visual product search |

### Build & Development Tools
| Tool | Version | Purpose |
| :--- | :--- | :--- |
| [Vite](https://vite.dev/) | `^6.0.5` | Dev server and production bundler |
| [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react) | `^4.3.4` | React Fast Refresh and JSX transform |
| [PostCSS](https://postcss.org/) | `^8.4.49` | CSS processing pipeline |
| [Autoprefixer](https://github.com/postcss/autoprefixer) | `^10.4.20` | Automatic vendor prefixes |

### Browser APIs & External Assets
- **Web Storage API (`localStorage`)** — Account registry, active session, and per-user data persistence.
- **Web Crypto API (`crypto.subtle`)** — SHA-256 password hashing (with JS fallback).
- **Intl.NumberFormat (`en-IN`)** — Indian Rupee (`₹`) price formatting.
- **Google Fonts** — `Inter` and `Plus Jakarta Sans` loaded via `index.html`.
- **Unsplash** — Product and promotional banner imagery.

---

## 📁 Project Structure

```text
new project/
├── index.html                    # HTML entry point & Google Fonts links
├── package.json                  # Project metadata, scripts & dependencies
├── package-lock.json             # Locked dependency tree
├── postcss.config.js             # PostCSS configuration (Tailwind + Autoprefixer)
├── tailwind.config.js            # Custom brand colors, fonts, shadows & animations
├── vite.config.js                # Vite config (React plugin, host 127.0.0.1:5173)
├── dist/                         # Built production bundle output
└── src/
    ├── main.jsx                  # React root mount
    ├── index.css                 # Tailwind directives & custom scrollbar utilities
    ├── App.jsx                   # Main state container, auth gate & layout orchestration
    ├── data/
    │   └── products.js           # 8 categories, hero slides, bento promos & 26 products
    ├── utils/
    │   ├── authStore.js          # Account signup/login, SHA-256 hashing & localStorage isolation
    │   ├── searchFallback.js     # Smart catalog search, fallback rules & related picks
    │   ├── aiAgent.js            # Guardrails, NLP shopping replies & MobileNet visual search
    │   └── plusMembership.js     # Silver / Gold / Platinum tier calculation logic
    └── components/
        ├── LoginGate.jsx         # Split-panel Login & Sign Up screen
        ├── Header.jsx            # Sticky navbar, search bar, coins, AI & profile menu
        ├── CategoryStrip.jsx     # Horizontal scrollable category filter chips
        ├── HeroCarousel.jsx      # Auto-rotating hero banner carousel
        ├── DealsOfTheDay.jsx     # Featured deals section with ticking countdown timer
        ├── BentoPromoGrid.jsx    # Promotional bento grid cards
        ├── ProductCard.jsx       # Reusable product card with wishlist & add-to-cart
        ├── ProductQuickView.jsx  # Detailed product modal with instant Order Now
        ├── WishlistDrawer.jsx    # Slide-over wishlist drawer
        ├── CartDrawer.jsx        # Slide-over cart, SuperCoins toggle & checkout
        ├── OrdersDrawer.jsx      # Order history drawer with cancellation & coin refunds
        ├── SuperCoinsDrawer.jsx  # SuperCoins balance hub & 3 mini-games
        ├── ExplorePlusDrawer.jsx # CartSphere Plus tier status, rules & perks drawer
        ├── AIAssistant.jsx       # Floating AI chat & visual image search widget
        └── Footer.jsx            # Trust bar, category links & buyer care footer
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed on your machine:
- **[Node.js](https://nodejs.org/)** (v18 or newer recommended for Vite 6)
- **npm** (comes bundled with Node.js)

### Installation

1. **Clone the repository** (or download and extract the project folder):
   ```bash
   git clone https://github.com/<your-username>/<your-repo-name>.git
   ```

2. **Navigate into the project root** (the folder containing `package.json`):
   ```bash
   cd "new project"
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

---

## 💻 Running Locally & Scripts

Start the local development server:

```bash
npm run dev
```

Vite is configured in `vite.config.js` to serve the app at:

```text
http://127.0.0.1:5173
```

Open that URL in your browser to explore CartSphere!

### Available npm Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite development server with hot module replacement on `127.0.0.1:5173`. |
| `npm run build` | Bundles the production application into the `dist/` directory. |
| `npm run preview` | Serves the built `dist/` folder locally so you can test the production build. |

---

## 🧭 Usage Guide

1. **Create an Account**
   - On first launch, switch to the **Sign Up (New User)** tab.
   - Enter your full name, a valid email address (or 10-digit Indian mobile number), and a password (at least 6 characters).
   - You'll start with **50 welcome SuperCoins**. Returning users can log back in with the same email/mobile and password to restore their exact saved state.

2. **Browse, Filter & Search**
   - Use the **Category Strip**, **Hero Carousel**, or **Bento Promo Grid** to filter by category.
   - Try searching normal terms like `phone`, `laptop`, or `cooking` — or test the smart fallback dictionary with unavailable queries like `gas cylinder`, `car`, or `sofa`.

3. **Shop & Redeem SuperCoins**
   - Click any product card to open **Quick View**, add items to your **Wishlist** or **Cart**, or place an instant order with **Order Now**.
   - Open the **Cart Drawer** and toggle **Use SuperCoins for Extra Discount** (up to 5% of your subtotal) before clicking **Place Order**.

4. **Play Mini-Games**
   - Click the **SuperCoins** pill in the header (or inside your profile menu) to open the **SuperCoins Hub**.
   - Play **Lucky Coin Flip**, **Mystery Box**, and **Quick Math Blitz** (5 plays each) to earn **+0.5 SuperCoin per win**.

5. **Track Plus Progress & Manage Orders**
   - Click **Explore Plus** below the CartSphere logo to check your progress toward **Silver** (200), **Gold** (500), and **Platinum** (1,000) tiers.
   - Open **Orders Placed** from the profile menu to inspect past orders or cancel an order (receiving 50% of used SuperCoins back, while reversing earned coins).

6. **Use CartSphere AI & Visual Search**
   - Click the floating **CartSphere AI** button at the bottom-right (or **AI Shopper** in the header).
   - Ask for budget recommendations (e.g., `"Find me a good phone under ₹20,000"`), check your coins, or click the **Camera** icon to upload a product photo (with an optional hint) for on-device visual matching.

---

## 📸 Screenshots

> Replace the placeholder paths below with real screenshots saved in a `docs/screenshots/` folder (or adjust the paths to match your repository).

| Login / Sign Up Gate | Storefront Home & Deals |
| :---: | :---: |
| ![Login Gate Placeholder](docs/screenshots/login-gate.png) | ![Storefront Home Placeholder](docs/screenshots/home-storefront.png) |

| AI Shopping Assistant & Visual Search | Cart Drawer & SuperCoins |
| :---: | :---: |
| ![AI Assistant Placeholder](docs/screenshots/ai-assistant.png) | ![Cart Drawer Placeholder](docs/screenshots/cart-drawer.png) |

| SuperCoins Mini-Games Hub | Explore CartSphere Plus |
| :---: | :---: |
| ![SuperCoins Hub Placeholder](docs/screenshots/supercoins-hub.png) | ![Explore Plus Placeholder](docs/screenshots/explore-plus.png) |

---

## ⚠️ Important Notes & Limitations

- **Demo Checkout Only**: No real payment gateway is connected — placing orders only updates local app state.
- **Client-Side Storage**: Accounts, carts, wishlists, orders, mini-game plays, and AI chat history are stored strictly in the current browser's `localStorage`. Clearing browser storage removes saved data.
- **Internet Access for Assets & Vision Model**: Product/banner photos (Unsplash), Google Fonts, and the MobileNet model weights downloaded by TensorFlow.js on first visual search require an internet connection. If offline, visual search gracefully falls back to filename/caption clues and popular picks.
- **Simulated AI Assistant**: Text replies are generated by rule-based intent matching, budget parsing, and smart search utilities inside [`src/utils/aiAgent.js`](src/utils/aiAgent.js) — no external LLM API key is required.

---

## 🤝 Contributing

Contributions, bug reports, and feature ideas are welcome!

1. **Fork** this repository.
2. **Create a feature branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Commit your changes**:
   ```bash
   git commit -m "Add: brief description of your change"
   ```
4. **Push to your branch**:
   ```bash
   git push origin feature/your-feature-name
   ```
5. **Open a Pull Request** describing what you changed and how to test it.

---

## 📄 License

No `LICENSE` file is currently included in this repository. All rights are reserved by default until a license is added. If you plan to make this project open source, consider adding a standard license such as [MIT](https://choosealicense.com/licenses/mit/) in a root-level `LICENSE` file.

---

<div align="center">

Built with React, Vite, Tailwind CSS & TensorFlow.js • **CartSphere**

</div>

# CartSphere
A modern full-stack e-commerce shopping platform.

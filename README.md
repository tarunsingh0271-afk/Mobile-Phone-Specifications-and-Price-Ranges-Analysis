<<<<<<< HEAD
# MobileScope – Smartphone Specifications & Price Analysis

MobileScope is a full-stack web application built for exploring, comparing, and analyzing smartphones across technical specifications, brands, and Indian Rupee (₹) price brackets.

## Features

- **Overview Dashboard**: Live KPI metrics (total models, min/max/average prices, 5G adoption), popular brand directory, featured smartphones, and instant search with autocomplete suggestions.
- **Smartphone Catalog & Explorer**: Multi-facet filtering by brand, 6 price brackets, RAM, internal storage, processor tier, battery capacity, camera megapixels, 5G support, and saved favorites, paired with sorting and pagination.
- **Price Range Analysis & Budget Recommender**: Distribution and pricing metrics across six INR tiers (`Under ₹10,000` through `Above ₹75,000`), brand-wise specification comparison table, interactive budget recommendation engine, and CSV report export.
- **Data Visualization Dashboard**: Five interactive Chart.js visualizations (Prices by Brand Bar Chart, Price Range Distribution Pie Chart, Catalog Price Curve Line Chart, Brand Share Doughnut Chart, and RAM & Storage Grouped Bar Chart).
- **Side-by-Side Comparison**: Compare up to four smartphones simultaneously with automatic best-value highlighting across price, memory, chipset, battery, camera, display, and 5G support.
- **Dark & Light Theme**: Persistent theme switching with accessible contrast across charts, tables, and cards.

## Project Structure

```text
├── data/
│   └── smartphones.json          # Demonstration dataset (25 models, 10 brands)
├── server/
│   └── db.ts                     # Data repository layer
├── server.ts                     # Express REST API + Vite middleware server
├── src/
│   ├── assets/images/            # Studio smartphone imagery
│   ├── components/
│   │   ├── ChartsDashboard.tsx   # 5 interactive Chart.js visualizations
│   │   ├── CompareView.tsx       # Side-by-side comparison matrix
│   │   ├── ExplorerView.tsx      # Search, filters, sorting & pagination
│   │   ├── HomeView.tsx          # Landing overview & KPIs
│   │   ├── Navbar.tsx            # Top navigation & theme toggle
│   │   ├── PhoneDetailModal.tsx  # Full 14-field specification modal
│   │   ├── PriceAnalysisView.tsx # 6 price brackets, recommender & CSV export
│   │   ├── SearchWithSuggestions.tsx
│   │   ├── SmartphoneCard.tsx
│   │   └── SmartphoneVisual.tsx
│   ├── types/
│   │   └── smartphone.ts         # Shared TypeScript interfaces & price brackets
│   ├── utils/
│   │   ├── analytics.ts          # Filtering, analytics, recommendations & CSV
│   │   └── analytics.test.ts     # Node unit tests (node:test)
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

## Running Locally in VS Code

### Prerequisites
- **Node.js** v20+ (v22 recommended)
- **npm** v9+
- **VS Code**

### Setup Steps
1. Open the project folder in **VS Code** (`File -> Open Folder...`).
2. Open the integrated terminal in VS Code (`Ctrl + \`` or `Terminal -> New Terminal`).
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the development server (Express API + Vite frontend on port 3000):
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3000` in your browser.

### Useful Commands
- **Run unit tests**:
  ```bash
  npx tsx --test src/utils/analytics.test.ts
  ```
- **Typecheck**:
  ```bash
  npm run lint
  ```
- **Production build & start**:
  ```bash
  npm run build
  NODE_ENV=production npm start
  ```

## Backend API Endpoints

- `GET /api/health` — Service health & dataset metadata
- `GET /api/smartphones` — Query, filter, sort, and paginate smartphone models
- `GET /api/smartphones/:id` — Retrieve full specifications for a single smartphone
- `GET /api/analytics` — Compute price bracket and brand comparison statistics
- `GET /api/recommendations?budget=30000&priority=balanced` — Budget-based recommendations
- `GET /api/export/csv` — Download smartphone dataset as CSV

## Demonstration Data Note

All smartphone specifications and INR (₹) pricing entries in `data/smartphones.json` are sample demonstration data created for educational and analytical evaluation and do not represent verified live retail pricing.
=======
# Mobile-Phone-Specifications-and-Price-Ranges-Analysis
>>>>>>> 703eaaaa2156bb45964fa5e5185434155d9d862d

# Eventor — Premier Event Services Marketplace

Eventor is a modern, full-featured web application that connects customers planning events (weddings, birthdays, corporate events, conferences, parties, etc.) with verified professional service providers (photographers, DJs, caterers, venues, decorators, florists, etc.).

> **Architecture & diagrams:** see [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the full app block-diagram (pages ↔ components ↔ services ↔ data) and [`docs/PAYMENTS.md`](docs/PAYMENTS.md) for the payment flow and server contract.

---

## 🌟 Key Platform Features

### 1. Customer Event Planning Workspace
- **7-Step Event Creation Wizard**: Select event type, date & time, city, guest count, estimated budget, needed services, and custom vision notes.
- **Milestone Countdown Clock**: Live days, hours, minutes, and seconds countdown to the celebration.
- **Interactive Budget Tracker**: Budget utilization progress with **Recharts** interactive donut chart, category line items, and dynamic allocated/spent tracking.
- **Auto-Generated Checklist**: Curated tasks based on event type with custom task addition and check-off functionality.
- **Event Timeline Schedule**: Chronological milestone schedule (e.g. 15:00 Guest arrival, 16:00 Ceremony, 18:30 Dinner, 20:30 First dance).
- **Broadcast Requests & Side-by-Side Offer Comparison**: Compare received offers on price, deliverables, hours of coverage, ratings, and response times.
- **PayPal Escrow Deposit Checkout & Capture**: Two-phase checkout and payment capture (PayPal wallet, Pay in 4, and card) with escrow protection and official receipt generation.
- **Direct Real-Time Messaging**: Chat directly with vendors with online status indicators, timestamps, and attachment simulation.
- **Multi-Criteria Reviews**: 5-category criteria ratings (Overall, Communication, Quality, Value, Professionalism) with verified booking badges and vendor replies.

### 2. Business Provider Portal
- **KPI Metrics Dashboard**: Monthly performance tracking (Leads, Offers, Bookings, Revenue) with **Recharts** monthly revenue and weekly profile views charts.
- **High-Match Lead Discovery**: Matched customer requests with computed **Match Score %** (category, city, budget, date availability).
- **Sub-60-Second Offer Creator**: Mobile-first proposal modal with price, coverage duration, pitch note, deliverable checklist, and validity date.
- **Interactive Availability Calendar**: Visual month calendar showing confirmed bookings and allowing one-click date blocking.
- **Package & Add-on Manager**: Multi-tier package builder with customizable features, pricing, and duration.
- **Masonry Portfolio with Lightbox**: Filterable media gallery with event category tags and high-resolution lightbox viewer.
- **Official Verification**: Document submission system for Bulgarian Commercial Register and accreditation certificates.

### 3. Enterprise Admin Control Center
- **Platform Overview**: High-level platform KPIs: Total Users (12,482), Customers (10,842), Businesses (1,640), Active Events (3,284), Monthly Bookings (1,248), GMV (€124,820), Platform Revenue (€24,820).
- **User Management**: Searchable user directory with role filters and account status toggles.
- **Verification Review Queue**: Review submitted compliance documents and award official `✓ VERIFIED` trust badges.
- **Categories CMS**: Manage marketplace taxonomies, icons, cover imagery, and descriptions.
- **Promotions & Sponsored Placement**: Schedule featured spotlight banners with start and end dates.
- **Subscription Tiers**: Configure SaaS pricing (Free, Pro €29, Premium €69) and feature quotas.
- **Security & Audit Logs**: Immutable audit log of all platform financial and administrative actions.

---

## 🔐 Demo Accounts & 1-Click Persona Switcher

The application includes an instant **Demo Switcher** floating pill in the bottom-right corner of every screen, as well as 1-click quick login buttons on the `/login` page:

| Role | Email | Password | Persona & Context |
| :--- | :--- | :--- | :--- |
| **Customer** | `customer@eventor.demo` | `password123` | **Maria Petrova** (Planning Sofia Wedding 2027) |
| **Business** | `business@eventor.demo` | `password123` | **Elegant Moments Photography** (Verified Top Provider) |
| **Admin** | `admin@eventor.demo` | `password123` | **Alexander Dimitrov** (Platform Administrator) |

---

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Bootstrap 5 + Bootstrap Icons + Custom SCSS Design Tokens (`src/styles/variables.scss` & `src/styles/main.scss`)
  - Custom brand colors: Primary `#7C3AED`, Secondary `#EC4899`, Accent `#F59E0B`, Success `#10B981`, Danger `#EF4444`, Dark `#111827`, Background `#F8FAFC`.
  - Modern typography with Google Fonts (*Plus Jakarta Sans* and *Inter*).
  - Rounded 16px/12px cards, soft elevations, glassmorphism sticky header.
- **Animations**: Framer Motion
- **Data Visualizations**: Recharts (PieChart, BarChart, AreaChart, LineChart)
- **Routing**: React Router v6
- **Database Architecture**: Prisma Schema (`server/prisma/schema.prisma`) with 28+ relational models.

---

## 🚀 Running Locally

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start Vite Dev Server**:
   ```bash
   npm run dev
   ```
   The application will be accessible at: `http://localhost:5173`

3. **Build for Production**:
   ```bash
   npm run build
   ```

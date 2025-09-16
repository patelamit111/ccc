# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Essential Commands

### Development
```bash
# Start both frontend and backend (two terminals needed)
npm run dev          # Frontend on http://localhost:5173 (or 5174 if port in use)
npm run server       # Backend API on http://localhost:3003

# Development with auto-reload
npm run server:dev   # Backend with nodemon
```

### Database Operations
```bash
npx prisma db push          # Apply schema changes without migration
npx prisma migrate dev      # Create and apply migrations
npm run db:seed             # Seed initial data
npm run db:studio           # Open Prisma Studio GUI
node scripts/update-card-images.js  # Update card images from GitHub API
```

### Testing Card Data
```bash
# The app uses demo user (ID: 2) by default
# Authentication is currently bypassed in ResponsiveMyWallet.jsx
```

## Architecture Overview

### Tech Stack
- **Frontend**: React 18 + Vite + Tailwind CSS 3.4 + Framer Motion + Zustand
- **Backend**: Express.js + Prisma ORM + SQLite
- **Design System**: Bartix-inspired with rainbow gradients (#ff8041, #edc74a, #2e2af6, #f54f4f)

### Key Architectural Decisions

#### Authentication Status
The app had authentication added by Codex but it's currently bypassed:
- `src/components/ResponsiveMyWallet.jsx` uses hardcoded userId: 2
- `server.js` has auth middleware removed from key endpoints
- To re-enable: uncomment authentication checks and implement login flow

#### Data Flow
1. **Card Data Source**: External API at `https://raw.githubusercontent.com/andenacitelli/credit-card-bonuses-api/main/exports/data.json`
2. **Card Images**: Dynamic fetching via `/api/card-image/:cardId` endpoint with fallback gradients
3. **Benefits**: 600+ pre-populated benefits across 25+ categories in database
4. **Demo User**: ID 2 with Chase Sapphire Reserve, Amex Platinum, Capital One Venture X

#### Component Structure
- **Landing Page** (`ResponsiveLandingPage.jsx`): High-converting with testimonials, card carousel, ROI calculator
- **My Wallet** (`ResponsiveMyWallet.jsx`): Three tabs - My Cards, Browse Cards, Recommendations
- **Card Comparison** (`CardComparison.jsx`): Side-by-side comparison of up to 3 cards
- **ROI Calculator** (`ROICalculator.jsx`): Spending analysis with personalized recommendations

### Database Schema Highlights
- **UserCard**: Links users to cards with personal notes, annual fee dates, signup bonus deadlines
- **CardBenefit**: Defines benefits per card with frequency (annual/monthly/per incident)
- **UserBenefit**: Tracks actual benefit usage with checkboxes for usable benefits only

### API Endpoints Pattern
- User cards: `/api/users/:userId/cards` (GET, POST)
- Card operations: `/api/cards/:id` (GET), `/api/cards/:id/benefits` (GET)
- User card management: `/api/user-cards/:userCardId` (PUT, DELETE)
- Card images: `/api/card-image/:cardId` (GET - fetches from GitHub API)

### Monetization Implementation
- Affiliate links integrated in card "Apply Now" buttons
- Links point to actual application pages (Chase, Amex, Capital One, Citi)
- FTC disclosure text included for compliance
- Click tracking prepared for analytics integration

### Port Configuration
- Frontend typically runs on 5173 (falls back to 5174 if occupied)
- Backend runs on 3003
- Both configured for network access (0.0.0.0) for Tailscale compatibility

### Critical Files for Business Logic
- `server.js`: API endpoints, authentication (currently bypassed), card image fetching
- `src/components/ResponsiveMyWallet.jsx`: Main app interface, card management
- `src/components/ResponsiveLandingPage.jsx`: Conversion-focused landing page
- `scripts/update-card-images.js`: Syncs card images from GitHub API
- `prisma/schema.prisma`: Database structure and relationships

### Current State Notes
- 182 credit cards in database with 2025 updated data
- Demo user has $5,000+ in trackable annual benefits
- Authentication system exists but bypassed for demo purposes
- Multiple background processes may be running (check with `ps aux | grep node`)
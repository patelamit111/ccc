# Product Requirements Document (PRD)
# CreditCardChecklist

## Executive Summary

CreditCardChecklist is a web-based SaaS application that helps users track and maximize their credit card benefits. The platform provides a comprehensive database of credit cards with their associated benefits, allowing users to manage their card portfolio, track benefit usage, and monitor important dates like annual fees and signup bonus deadlines.

## Product Vision

**Mission:** Empower credit card users to never miss a benefit they're entitled to by providing an intuitive, visually appealing platform for tracking and managing credit card perks.

**Target Users:**
- Credit card enthusiasts who manage multiple cards
- Travel hackers optimizing rewards
- Individuals seeking to maximize their credit card benefits
- Anyone who wants to ensure they're using all available perks

## Core Features

### 1. Landing Page
- **Hero Section:** Eye-catching design with animated 3D credit card display
- **Search Functionality:** Real-time search for credit cards with benefit preview
- **Design Aesthetic:** Bartix-inspired with rainbow shadows, modern gradients (no purple)
- **App Preview:** Screenshot section showing the main application interface
- **CTA:** Clear path to access the main application

### 2. My Wallet (Main Application)
- **Card Grid Display:** Visual grid of user's credit cards with actual card images
- **Stats Sidebar:**
  - Total cards count
  - Benefits used/available tracking
  - Annual fees summary
  - Upcoming deadlines
- **Card Management:**
  - Add/remove cards from wallet
  - Personal notes for each card (e.g., "Amit's card", last 4 digits)
  - Annual fee date tracking
  - Signup bonus deadline tracking

### 3. Benefit Tracking System
- **Categorized Benefits:**
  - Travel (Airlines, Hotels, Rental Cars, etc.)
  - Shopping (Retail, Online, Groceries)
  - Dining & Entertainment
  - Insurance & Protection
  - Credits & Reimbursements
  - Other Perks
- **Usage Tracking:**
  - Checkbox toggles for usable benefits only
  - Frequency indicators (Annual, Monthly, Per Incident)
  - Usage history and notes
  - Expiration date tracking

### 4. Card Details Modal
- **Visual Card Display:** High-quality card image
- **Card Information:**
  - Issuer and card name
  - Annual fee
  - Personal notes
  - Important dates (annual fee, signup bonus deadline)
- **Benefits List:**
  - Organized by category
  - Clear benefit descriptions
  - Value amounts where applicable
  - Interactive checkboxes for tracking

## Technical Specifications

### Frontend
- **Framework:** React 18 with Vite
- **Routing:** React Router DOM
- **Styling:** Tailwind CSS 3.4.0
- **State Management:** Zustand
- **Animations:** Framer Motion
- **Icons:** Lucide React

### Backend
- **Server:** Express.js (Node.js)
- **Database:** SQLite with Prisma ORM
- **API:** RESTful endpoints
- **Port Configuration:**
  - Frontend: 5173
  - Backend: 3003
  - Network accessible (0.0.0.0) for Tailscale

### Database Schema
- **User:** User accounts
- **CreditCard:** Card information with images
- **Category:** Benefit categories
- **Subcategory:** Specific benefit types
- **CardBenefit:** Benefits per card
- **UserCard:** User's card portfolio
- **UserBenefit:** Benefit usage tracking

### Data Sources
- **Card Database:** Pre-populated with 166+ cards
- **Card Images:** GitHub API (andenacitelli/credit-card-bonuses-api)
- **Benefits:** 600+ categorized benefits

## Design Requirements

### Visual Design
- **Inspiration:** Bartix.framer.website aesthetic
- **Key Elements:**
  - Rainbow shadows on cards
  - Clean, modern interface
  - NO purple gradients
  - Orange-600 accent color for icons
  - 3D CSS hover effects on cards
  - Glass morphism elements

### Responsive Design
- **Mobile First:** Fully responsive on all devices
- **Breakpoints:**
  - Mobile: < 768px
  - Tablet: 768px - 1024px
  - Desktop: > 1024px

### User Experience
- **Search:** Instant search with real-time results
- **Navigation:** Simple two-page structure (Landing + App)
- **Interactions:**
  - Smooth animations
  - Clear visual feedback
  - Intuitive benefit tracking
  - Modal-based card details

## API Endpoints

### Categories
- `GET /api/categories` - List all categories with subcategories
- `GET /api/categories/:id` - Get single category

### Cards
- `GET /api/cards` - List all credit cards
- `GET /api/cards/:id` - Get single card with benefits
- `GET /api/cards/:cardId/benefits` - Get card benefits

### User Management
- `GET /api/users/:userId/cards` - Get user's cards
- `POST /api/users/:userId/cards` - Add card to wallet
- `PUT /api/user-cards/:userCardId` - Update user card details

### Benefit Tracking
- `POST /api/user-benefits` - Create benefit tracking
- `PUT /api/user-benefits/:id` - Update benefit usage
- `GET /api/users/:userId/expirations` - Get upcoming expirations

## Key User Flows

### 1. Adding a Card
1. User searches for card in modal
2. Selects card from results
3. Optionally adds personal notes
4. Sets annual fee date (if applicable)
5. Sets signup bonus deadline (if applicable)
6. Card appears in wallet grid

### 2. Tracking Benefits
1. User clicks on card in wallet
2. Modal opens with card details
3. User reviews categorized benefits
4. Clicks checkboxes for used benefits (only usable ones are clickable)
5. System tracks usage with timestamp

### 3. Managing Deadlines
1. Stats sidebar shows upcoming deadlines
2. User can view cards with approaching annual fees
3. Signup bonus deadlines highlighted
4. Benefit expirations tracked

## Future Enhancements (Pro Version)
- Advanced analytics and spending insights
- Benefit optimization recommendations
- Multi-user household management
- Email/SMS reminders for deadlines
- API integrations with banks
- Mobile native apps
- Chrome extension for benefit detection
- Automated benefit discovery

## Success Metrics
- User engagement: Daily active users
- Feature adoption: % of users tracking benefits
- Retention: Monthly active users
- Card coverage: Number of cards in database
- Benefit utilization: % of benefits tracked

## Technical Considerations
- **Performance:** Fast load times with optimized images
- **Security:** Secure user data handling
- **Scalability:** Database structure supports growth
- **Accessibility:** Network-accessible for remote access
- **Maintenance:** Automated data updates from external APIs

## Development Priorities
1. **Core Functionality:** Card management and benefit tracking
2. **User Experience:** Smooth interactions and responsive design
3. **Data Quality:** Comprehensive card and benefit database
4. **Visual Polish:** Consistent Bartix-inspired aesthetic
5. **Mobile Experience:** Full functionality on mobile devices

## Deployment
- **Environment:** Node.js 20+
- **Database:** SQLite (portable, file-based)
- **Network:** Configured for Tailscale access
- **Scripts:** Automated data population and updates

## Notes for Developers
- Follow existing Bartix design patterns (no purple gradients)
- Maintain rainbow shadow effects on cards
- Only usable benefits should have interactive checkboxes
- Card images must be high quality and properly sized
- Ensure mobile responsiveness at all breakpoints
- Use orange-600 for icon colors for visibility
- Follow existing API patterns for new endpoints
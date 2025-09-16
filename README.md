# 💳 Credit Card Checklist

A modern, card-centric dashboard for tracking credit card benefits, expirations, and annual fees. Manage your wallet, track benefit usage, and never miss a signup bonus or important deadline.

## 🚀 Features

### Card-Centric Dashboard
- **Visual Card Display**: Beautiful card designs with gradients and animations
- **Personal Wallet**: Track your own credit cards with acquisition dates
- **Benefit Tracking**: Monitor usage of credits, perks, and rewards
- **Expiration Alerts**: Never miss annual fees, signup bonuses, or benefit deadlines
- **Usage Analytics**: Track how much of each benefit you've used

### Modern UI/UX
- **React + Vite**: Fast, modern frontend with hot module replacement
- **Tailwind CSS**: Beautiful, responsive design with custom animations
- **Framer Motion**: Smooth animations and transitions
- **Glassmorphism**: Modern UI with glass effects and gradients

### Smart Tracking
- **Annual Fee Reminders**: Track when fees are due
- **Signup Bonus Deadlines**: Monitor spending requirements and deadlines
- **Benefit Expiration**: Know when credits and perks expire
- **Usage Limits**: Track limited-use benefits

## 📁 Project Structure

```
CreditCardChecklist/
├── src/
│   ├── components/       # React components
│   │   ├── Dashboard.jsx # Main dashboard
│   │   ├── CreditCard.jsx # Card display component
│   │   ├── BenefitCard.jsx # Benefit tracking card
│   │   └── ExpirationAlert.jsx # Alert component
│   ├── stores/           # Zustand state management
│   ├── styles/           # CSS and Tailwind styles
│   ├── App.jsx          # Main App component
│   └── main.jsx         # React entry point
├── prisma/
│   ├── schema.prisma    # Database schema
│   ├── seed.js          # Seed data script
│   ├── seed-demo.js     # Demo user creation
│   └── dev.db           # SQLite database
├── server.js            # Express API server
├── vite.config.js       # Vite configuration
├── tailwind.config.js   # Tailwind CSS config
├── package.json         # Dependencies
└── .env                 # Environment variables
```

## 🛠️ Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Set up Database**
   ```bash
   npx prisma migrate dev
   npm run db:seed
   node prisma/seed-demo.js  # Creates demo user with cards
   ```

3. **Start Both Servers**
   ```bash
   # Terminal 1: Start API server
   npm run server

   # Terminal 2: Start React dev server
   npm run dev
   ```

4. **Access the Application**
   - React App: http://localhost:5173
   - API Server: http://localhost:3003/api
   - Demo User: demo@example.com / demo1234 (override password with `DEMO_USER_PASSWORD`)

## 📊 Database Schema

### Categories
- `id`: Primary key
- `name`: Category name
- `emoji`: Visual emoji
- `description`: Optional description
- `colorHex`: Theme color
- `sortOrder`: Display order
- `isActive`: Active status

### Subcategories
- `id`: Primary key
- `categoryId`: Foreign key to category
- `name`: Subcategory name
- `emoji`: Optional emoji
- `description`: Optional description
- `typicalValue`: Monetary value if applicable
- `sortOrder`: Display order
- `isActive`: Active status

### Credit Cards
- `id`: Primary key
- `name`: Card name
- `issuer`: Card issuer (Chase, Amex, etc.)
- `annualFee`: Annual fee amount
- `imageUrl`: Optional card image
- `applicationUrl`: Optional application link
- `isActive`: Active status

### Card Benefits
- Links credit cards to specific subcategory benefits
- Stores benefit details, value amount, and frequency

### User Cards
- Tracks which cards each user owns
- Stores acquisition date, annual fee date, signup bonus deadline
- Personal notes and completion status

### User Benefits
- Tracks individual benefit usage per user
- Monitors expiration dates and usage counts
- Records value used for credits and limits

## 🔌 API Endpoints

### User Management
- `POST /api/users` - Create a new user
- `GET /api/users/:userId/cards` - Get user's cards with benefits
- `POST /api/users/:userId/cards` - Add card to user's wallet
- `GET /api/users/:userId/expirations` - Get upcoming expirations

### User Card Management
- `PUT /api/user-cards/:userCardId` - Update user card details
- `POST /api/user-cards/:userCardId/benefits` - Track new benefit
- `PUT /api/user-cards/:userCardId/benefits/:benefitId` - Update benefit usage

### Categories
- `GET /api/categories` - Get all categories with subcategories
- `GET /api/categories/:id` - Get single category

### Credit Cards
- `GET /api/cards` - Get all credit cards
- `GET /api/cards/:id` - Get single card with benefits
- `GET /api/cards/:cardId/benefits` - Get benefits for a card
- `POST /api/cards/:cardId/benefits` - Add benefit to card

### Health Check
- `GET /api/health` - API health status

## 📝 Available Scripts

- `npm run dev` - Start Vite React development server
- `npm run build` - Build React app for production
- `npm run server` - Start Express API server
- `npm run server:dev` - Start API server with nodemon
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed the database
- `npm run db:studio` - Open Prisma Studio for database management

## 🎨 Credit Card Benefit Categories

1. **💰 Rewards & Earnings** - Base rates, multipliers, bonuses
2. **💳 Credits & Rebates** - Travel, dining, shopping credits
3. **✈️ Travel Perks** - Lounges, airline/hotel benefits
4. **🛡️ Protections & Insurance** - Travel, purchase, warranty protection
5. **🌟 Lifestyle & Partner Perks** - Rideshare, delivery, streaming
6. **⚙️ Account Features** - APR, payment plans, credit score
7. **💸 Fees & Costs** - Annual fees, transaction fees
8. **🏦 Banking/Financial Perks** - Relationship bonuses, discounts
9. **🎭 Access & Community** - Concierge, events, experiences
10. **🔒 Legal/Security** - Identity protection, monitoring

## 🔄 Next Steps

- Add user authentication and personal card tracking
- Implement benefit comparison between cards
- Add search and filter functionality
- Create benefit recommendation engine
- Add data import/export features
- Integrate with credit card issuer APIs

## 📄 License

ISC

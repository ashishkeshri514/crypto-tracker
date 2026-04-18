# 🚀 Cryptocurrency Tracker

A modern, responsive web application for tracking real-time cryptocurrency prices and managing your favorite coins. Built with Angular 18 and Node.js/Express.

## ✨ Features

### Frontend (Angular)
- **Real-time Dashboard**: Display top cryptocurrencies with live prices and market data
- **Detailed Coin Views**: In-depth information with price charts and historical data
- **Personal Watchlist**: Save and track your favorite cryptocurrencies
- **Advanced Search**: Find cryptocurrencies by name or symbol
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Modern UI**: Clean, intuitive interface with smooth animations

### Backend (Node.js/Express)
- **RESTful API**: Well-structured endpoints for cryptocurrency data
- **Data Caching**: Intelligent caching to reduce API calls and improve performance
- **Watchlist Management**: CRUD operations for user watchlists
- **Error Handling**: Comprehensive error handling and logging
- **SQLite Database**: Lightweight database for storing user data

## 🛠️ Tech Stack

### Frontend
- **Angular 18** with standalone components
- **TypeScript** for type safety
- **SCSS** for styling
- **RxJS** for reactive programming
- **Chart.js** for price charts (optional)
- **Angular Material** for UI components

### Backend
- **Node.js** with Express.js
- **SQLite3** for database
- **Axios** for HTTP requests
- **Node-cache** for caching
- **CORS** for cross-origin requests
- **Helmet** for security
- **Morgan** for logging

### External APIs
- **CoinGecko API** for cryptocurrency data

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- npm (v8 or higher)
- Angular CLI (`npm install -g @angular/cli`)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/ashishkeshri514/crypto-tracker
   cd crypto-tracker
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ..
   npm install
   ```

4. **Environment Setup**
   ```bash
   cd backend
   cp env.example .env
   # The default configuration should work for local development
   ```

### Running the Application

5. **Start the backend server**
   ```bash
   cd backend
   npm run dev
   ```
   Server will start on `http://localhost:3000`

6. **Start the frontend application**
   ```bash
   # In a new terminal, from the root directory
   ng serve
   ```
   Application will be available at `http://localhost:4200`

### 🔧 Troubleshooting

**Backend Server Issues:**
- Ensure the `data` directory exists in the backend folder
- Check that the `.env` file is present (copy from `env.example`)
- Verify all npm dependencies are installed

**Frontend Issues:**
- Make sure Angular CLI is installed globally
- Check that the backend is running on port 3000
- Verify all npm dependencies are installed

## 📁 Project Structure

```
crypto-tracker/
├── backend/                 # Node.js/Express backend
│   ├── config/             # Database configuration
│   ├── routes/             # API routes
│   ├── services/           # Business logic
│   ├── tests/              # Backend tests
│   ├── data/               # SQLite database
│   └── server.js           # Main server file
├── src/                    # Angular frontend
│   ├── app/
│   │   ├── components/     # Page components
│   │   ├── shared/         # Reusable components
│   │   ├── services/       # Angular services
│   │   ├── models/         # TypeScript interfaces
│   │   └── ...
│   └── ...
└── README.md
```

## 🔌 API Endpoints

### Cryptocurrency Data
- `GET /api/crypto/coins` - Get list of cryptocurrencies
- `GET /api/crypto/coins/:id` - Get detailed coin information
- `GET /api/crypto/coins/:id/history` - Get historical price data
- `GET /api/crypto/search` - Search cryptocurrencies

### Watchlist Management
- `GET /api/watchlist` - Get user's watchlist
- `POST /api/watchlist` - Add coin to watchlist
- `DELETE /api/watchlist/:coinId` - Remove coin from watchlist
- `GET /api/watchlist/check/:coinId` - Check if coin is in watchlist

### Health Check
- `GET /api/health` - Server health status

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
ng test
```

### Coverage Reports
```bash
# Backend
cd backend
npm run test:coverage

# Frontend
ng test --code-coverage
```

## 🔧 Configuration

### Backend Environment Variables
```env
NODE_ENV=development
PORT=3000
FRONTEND_URL=http://localhost:4200
COINGECKO_API_KEY=your_api_key_here
DB_PATH=./data/crypto_tracker.db
CACHE_TTL=300
LOG_LEVEL=info
```

### Frontend Configuration
- API base URL is configured in the crypto service
- Default settings can be modified in `src/environments/`

## 📱 Features in Detail

### Dashboard
- **Grid Layout**: Responsive card-based layout for cryptocurrency display
- **Real-time Updates**: Live price updates with color-coded changes
- **Search Functionality**: Debounced search with API integration
- **Infinite Scroll**: Load more cryptocurrencies on demand
- **Sorting Options**: Sort by market cap, price, or percentage change

### Coin Details
- **Comprehensive Data**: Price, market cap, volume, supply information
- **Interactive Charts**: Price history with multiple timeframes
- **ATH/ATL Information**: All-time high and low prices
- **Watchlist Integration**: Add/remove from watchlist directly

### Watchlist
- **Personal Collection**: Save favorite cryptocurrencies
- **Quick Access**: Easy navigation to detailed views
- **Bulk Management**: Add/remove multiple coins efficiently

## 🎨 Design Features

### Responsive Design
- **Mobile-First**: Optimized for mobile devices
- **Tablet Support**: Adapted layouts for tablet screens
- **Desktop Enhancement**: Full-featured desktop experience

### User Experience
- **Loading States**: Smooth loading animations
- **Error Handling**: User-friendly error messages
- **Accessibility**: ARIA labels and keyboard navigation
- **Performance**: Optimized bundle size and lazy loading

## 🔒 Security Features

- **CORS Protection**: Configured for specific origins
- **Helmet Integration**: Security headers for Express
- **Input Validation**: Server-side validation for all inputs
- **Error Sanitization**: Safe error messages for users

## 📈 Performance Optimization

### Frontend
- **Lazy Loading**: Route-based code splitting
- **OnPush Strategy**: Change detection optimization
- **TrackBy Functions**: Efficient list rendering
- **Image Optimization**: Optimized cryptocurrency logos

### Backend
- **Response Caching**: Intelligent caching with TTL
- **Database Indexing**: Optimized database queries
- **Connection Pooling**: Efficient database connections
- **Compression**: Gzip compression for responses

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🙏 Acknowledgments

- [CoinGecko](https://www.coingecko.com/) for providing cryptocurrency data
- [Angular Team](https://angular.io/) for the excellent framework
- [Chart.js](https://www.chartjs.org/) for beautiful charts
- Community contributors and testers
---

**Happy Trading! 📊💰**

# Expense & Loans Tracker {NOT DEPLOYED TESTING PHASAE}

A lightweight, local-only React Native mobile app for tracking daily expenses and managing loans (IOUs). Built with Expo, TypeScript, and SQLite for offline-first functionality.

## Features

### Expenses
- Add transactions with amount, date, category, and notes
- View daily and monthly totals
- Custom categories with color coding
- Monthly spending visualization (bar chart by day)

### Loans/IOUs
- Track money lent and owed
- Person name, amount, date, reason
- Urgency levels (0-3) with visual badges
- Mark loans as returned (optionally create matching transaction)
- Color-coded: Lent (teal), Owed (amber)

### Dashboard
- Today's total spending
- Current month total
- Loans summary (total lent/owed unpaid, urgent count)
- Today's transaction list
- Monthly spending chart

## Tech Stack

- **React Native** with Expo SDK 52
- **TypeScript** for type safety
- **expo-sqlite** for local persistence
- **react-navigation** for navigation
- **victory-native** for charts
- **@expo/vector-icons** for icons

## Prerequisites

- Node.js 18+ (LTS recommended)
- npm or yarn
- Expo Go app on your mobile device (for testing)

## Installation & Setup

### 1. Clone and Install Dependencies

```bash
cd expense-loans-app
npm install
```

### 2. Run the App

#### Development Mode (Expo Go)

```bash
npx expo start
```

This will start the Metro bundler and show a QR code. You can:
- Scan the QR code with the Expo Go app (iOS/Android)
- Press `a` to open in Android emulator
- Press `i` to open in iOS simulator (macOS only)

#### Run on Specific Platform

```bash
# Android
npm run android

# iOS (macOS only)
npm run ios

# Web (limited functionality)
npm run web
```

### 3. Testing with Sample Data

On first launch, the app automatically creates:
- 5 default categories: Food, Transport, Entertainment, Subscription, Other

To quickly test the app:
1. Add a few transactions with different categories
2. Add loans (both lent and owed)
3. Try marking loans as returned
4. View the monthly chart on the dashboard

## Building for Production

### Using EAS Build (Recommended)

#### Setup

```bash
# Install EAS CLI globally
npm install -g eas-cli

# Login to Expo account (create free account at expo.dev)
eas login

# Configure the project
eas build:configure
```

#### Build APK (Android)

```bash
# Development build
eas build -p android --profile development

# Production build
eas build -p android --profile production
```

#### Build for iOS

```bash
# Requires Apple Developer account ($99/year)
eas build -p ios --profile production
```

#### Install the Build

After building:
1. Download the APK/IPA from the EAS dashboard
2. For Android: Install APK directly on device
3. For iOS: Submit to TestFlight or App Store

### Alternative: Local Build

```bash
# Android APK
npx expo run:android --variant release

# iOS (macOS only, requires Xcode)
npx expo run:ios --configuration Release
```

## Project Structure

```
/expense-loans-app
├── App.tsx                          # Main app entry, navigation setup
├── app.json                         # Expo configuration
├── package.json                     # Dependencies
├── tsconfig.json                    # TypeScript config
├── /src
│   ├── types.ts                     # TypeScript interfaces
│   ├── /components
│   │   ├── LoanRow.tsx             # Loan list item component
│   │   ├── TransactionRow.tsx      # Transaction list item
│   │   └── SimpleChart.tsx         # Victory bar chart
│   ├── /db
│   │   ├── db.ts                   # Database initialization
│   │   └── repository.ts           # All DB operations
│   └── /screens
│       ├── DashboardScreen.tsx     # Main screen
│       ├── AddTransactionScreen.tsx
│       ├── CategoriesScreen.tsx
│       ├── LoansScreen.tsx
│       └── AddLoanScreen.tsx
└── README.md
```

## Database Schema

### categories
- `id` INTEGER PRIMARY KEY
- `name` TEXT
- `color` TEXT
- `created_at` TEXT

### transactions
- `id` INTEGER PRIMARY KEY
- `amount` REAL
- `date` TEXT (YYYY-MM-DD)
- `categoryId` INTEGER (FK)
- `note` TEXT
- `created_at` TEXT

### loans
- `id` INTEGER PRIMARY KEY
- `direction` TEXT ('lent' | 'owed')
- `person_name` TEXT
- `amount` REAL
- `date` TEXT (YYYY-MM-DD)
- `reason` TEXT
- `urgency` INTEGER (0-3)
- `returned` INTEGER (0 or 1)
- `created_at` TEXT

## Key Functions

### Database Operations
- `addTransaction(amount, date, categoryId, note)` - Create transaction
- `getTotalForDate(date)` - Get daily total
- `getTotalForMonth(year, month)` - Get monthly total
- `getMonthlySpendByDay(year, month)` - Data for chart
- `addLoan(direction, person, amount, date, reason, urgency)` - Create loan
- `markLoanReturned(id, createTransaction, categoryId)` - Mark loan returned
- `getTotalsForLoans()` - Get lent/owed totals and urgent count

## UI/UX Guidelines

### Colors
- **Lent**: Background `#E6F9F1`, Accent `#2BB673`
- **Owed**: Background `#FFF4E6`, Accent `#FF8A00`
- **Urgent**: Background `#FFEBEB`, Text `#FF3B30`
- **Primary**: `#3B82F6`
- **Text**: Dark `#111827`, Muted `#6B7280`

### Typography
- Headers: 20-26px
- Body: 14-16px
- Rounded corners: 8-12px

## Publishing to App Stores

### Google Play Store
1. Build production APK/AAB with EAS
2. Create Google Play Developer account ($25 one-time fee)
3. Upload to Google Play Console
4. Complete store listing
5. Submit for review

### Apple App Store
1. Build production IPA with EAS
2. Apple Developer account required ($99/year)
3. Upload to App Store Connect
4. Complete store listing
5. Submit for review

## Troubleshooting

### Database Not Initializing
- Clear app data and restart
- Check console for SQLite errors

### Build Errors
- Run `npm install` again
- Clear cache: `npx expo start -c`
- Delete `node_modules` and reinstall

### Victory Charts Not Showing
- Ensure `react-native-svg` is installed
- Restart Metro bundler

## Development Notes

- Database is local-only (no cloud sync)
- All dates stored as YYYY-MM-DD strings
- SQLite booleans are stored as INTEGER (0 or 1)
- No authentication required
- Minimal dependencies for fast performance

## License

MIT License - Free to use and modify

## Support

For issues or questions:
1. Check console logs for errors
2. Verify database initialization
3. Ensure all dependencies are installed
4. Test on physical device (not just simulator)

---

**Built with ❤️ using Expo & React Native**

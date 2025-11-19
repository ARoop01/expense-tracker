# Quick Start Guide - Expense & Loans Tracker

## Instant Setup (3 minutes)

### Step 1: Install Dependencies
```bash
cd expense-loans-app
npm install
```

### Step 2: Run the App
```bash
npx expo start
```

### Step 3: Test on Your Phone
1. Install **Expo Go** from App Store (iOS) or Play Store (Android)
2. Scan the QR code shown in terminal
3. App will load on your phone

## What You'll See

### Dashboard
- **Today's Total**: Shows all spending today
- **Month Total**: Current month's expenses
- **Loans Summary**: Quick view of lent/owed money
- **Chart**: Daily spending visualization
- **Add Transaction Button**: Blue button at bottom

### Try These Actions

1. **Add a Transaction**
   - Tap blue "Add Transaction" button
   - Enter: ₹500
   - Pick category: Food
   - Add note: "Dinner"
   - Save

2. **Add a Loan**
   - Navigate to "Loans" from Dashboard
   - Tap "Add Loan"
   - Select "I Lent" or "I Owe"
   - Enter person name, amount
   - Set urgency (!, !!, !!!)
   - Save

3. **Mark Loan Returned**
   - Go to Loans screen
   - Tap checkmark on any loan
   - Choose to create transaction or not

## Key Features

✅ **Offline-first** - Works without internet
✅ **Local storage** - All data stays on your device
✅ **Categories** - Customize expense categories
✅ **Charts** - Visual monthly spending
✅ **IOUs** - Track money lent and owed
✅ **Urgency** - Priority levels for loans

## Project Structure

```
expense-loans-app/
├── App.tsx                      # Main entry point
├── src/
│   ├── components/              # Reusable UI components
│   ├── screens/                 # All app screens
│   ├── db/                      # Database logic
│   └── types.ts                 # TypeScript types
├── package.json                 # Dependencies
└── README.md                    # Full documentation
```

## Common Commands

```bash
# Start development server
npx expo start

# Clear cache and restart
npx expo start -c

# Install new dependency
npm install package-name

# Run on Android emulator
npm run android

# Run on iOS simulator (macOS only)
npm run ios
```

## Testing Tips

1. **Sample Data**: Uncomment seedSampleData() in DashboardScreen to populate test data
2. **Categories**: Default categories load automatically on first run
3. **Date Format**: Use YYYY-MM-DD (e.g., 2024-12-25)
4. **Amount**: Decimal values supported (e.g., 250.50)

## Troubleshooting

**App won't start?**
```bash
rm -rf node_modules
npm install
npx expo start -c
```

**Database errors?**
- Clear app data in phone settings
- Restart the app

**Charts not showing?**
- Add some transactions first
- Ensure dates are current month

## Next Steps

1. ✅ Run `npm install`
2. ✅ Run `npx expo start`
3. ✅ Scan QR with Expo Go
4. ✅ Add your first transaction
5. ✅ Test loan tracking
6. 📖 Read full README.md for building production app

## Build for Production

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Build Android APK
eas build -p android --profile production
```

See full README.md for complete build instructions.

---

**Ready to track expenses!** 🚀

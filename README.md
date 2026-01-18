# RoSuSo - Receipt & Invoice Scanner

RoSuSo is a mobile application for iOS and Android that uses your phone's camera to scan receipts and invoices in Japan, extract information using OCR, and export the data to Excel with automated monthly and yearly summaries.

## Features

- **Camera Integration**: Take pictures of receipts and invoices directly from the app
- **OCR Text Extraction**: Automatically extract information from Japanese receipts using Claude API with vision capabilities
- **Smart Data Entry**: Auto-filled form with manual editing capability
- **Business Purpose Detection**: Automatically suggests business purpose based on receipt content
- **Local Database**: SQLite database for storing all receipt data
- **Excel Export**: Export all receipts to Excel with:
  - Main sheet with all receipt details
  - Monthly summary sheet with totals
  - Yearly summary sheet with totals (January 1 - December 31)
- **Cross-Platform**: Runs on both iOS and Android using React Native and Expo

## Data Fields

The app extracts and stores the following information:

- **Date** (YYYY-MM-DD)
- **Time** (HHMM, 24-hour format)
- **Address**
- **Name of Restaurant, Shop, or Transportation Method**
- **Pax** (number of people)
- **Total Paid** (including tax and service charges)
- **Tax Rate** (8% or 10% dropdown)
- **Business Purpose** (dropdown with auto-suggestion):
  - Networking Meals & Entertainment
  - Client Meals & Entertainment
  - Small Gifts
- **Photo of Receipt**
- **Notes**

## Getting Started

### Prerequisites

- Node.js >= 20
- npm or yarn
- Expo CLI (installed globally): `npm install -g expo-cli`
- For iOS development: macOS with Xcode
- For Android development: Android Studio

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd rosuso
```

2. Install dependencies:
```bash
npm install
```

3. Configure Claude API (for OCR):
   - Copy the example OCR file:
     ```bash
     cp src/services/ocr.example.ts src/services/ocr.ts
     ```
   - Get your API key from [Anthropic Console](https://console.anthropic.com/)
   - Open `src/services/ocr.ts` and add your API key:
     ```typescript
     const ANTHROPIC_API_KEY = 'YOUR_API_KEY_HERE';
     ```
   - The `ocr.ts` file is in `.gitignore` so your API key won't be committed

### Running the App

Start the Expo development server:

```bash
npm start
```

This will open Expo Developer Tools in your browser. From there you can:

- Press `i` to run on iOS Simulator
- Press `a` to run on Android Emulator
- Scan the QR code with Expo Go app on your physical device

Or run directly on specific platforms:

```bash
# iOS
npm run ios

# Android
npm run android

# Web (limited functionality)
npm run web
```

## Project Structure

```
rosuso/
├── src/
│   ├── screens/          # App screens
│   │   ├── HomeScreen.tsx
│   │   ├── CameraScreen.tsx
│   │   ├── ReceiptFormScreen.tsx
│   │   ├── ReceiptListScreen.tsx
│   │   └── ReceiptDetailScreen.tsx
│   ├── services/         # Business logic
│   │   ├── database.ts   # SQLite database operations
│   │   ├── ocr.ts        # OCR and data extraction
│   │   └── excelExport.ts # Excel file generation
│   ├── types/            # TypeScript type definitions
│   │   ├── Receipt.ts
│   │   └── navigation.ts
│   └── utils/            # Utility functions
├── assets/               # App icons and images
├── App.tsx               # Main app component
├── app.json              # Expo configuration
└── package.json          # Dependencies
```

## Building for Production

### iOS

1. Configure your app in `app.json` (bundle identifier, version, etc.)
2. Build using EAS:
```bash
npx expo build:ios
```

### Android

1. Configure your app in `app.json` (package name, version, etc.)
2. Build using EAS:
```bash
npx expo build:android
```

For more details, see [Expo's deployment documentation](https://docs.expo.dev/distribution/introduction/).

## Technologies Used

- **React Native** - Cross-platform mobile framework
- **Expo** - Development and deployment platform
- **TypeScript** - Type-safe JavaScript
- **React Navigation** - Navigation library
- **Expo Camera** - Camera functionality
- **Expo SQLite** - Local database
- **Claude API (Anthropic)** - OCR and intelligent data extraction with vision
- **SheetJS (xlsx)** - Excel file generation
- **Expo File System** - File management
- **Expo Sharing** - File sharing functionality

## Development Notes

- The OCR service requires an Anthropic API key. Without it, the app will still work but won't auto-extract data from images.
- All receipt data is stored locally on the device using SQLite.
- Excel exports include formulas for automatic monthly and yearly summaries.
- The app supports Japanese text recognition optimized for receipts and invoices.

## Future Enhancements

Potential features to add:
- Cloud backup and sync
- Multiple currency support
- Advanced search and filtering
- Receipt analytics and insights
- Category-based reporting
- PDF export option
- Receipt templates for common vendors

## License

This project is licensed under the MIT License.

## Support

For issues, questions, or contributions, please open an issue on the GitHub repository.

# Mini Digilocker Web App

A professional, responsive React web application that mimics a simplified Digilocker. Users can sign up, sign in, store their basic information, and upload PDF documents.

## Features

- **Authentication**: Email/password signup and signin using Firebase Auth
- **User Profile Management**: Store and update personal information (name, age, blood group, medical history)
- **Document Upload**: Upload and manage PDF documents with Firebase Storage
- **Responsive Design**: Professional Material-UI design optimized for desktop and mobile
- **Secure**: User-specific data access with Firebase security rules

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **UI Framework**: Material-UI (MUI) v5
- **Backend**: Firebase (Auth, Firestore, Storage)
- **Routing**: React Router v6
- **Build Tool**: Vite

## Firebase Setup

1. **Create a Firebase Project**:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project
   - Enable Authentication, Firestore Database, and Storage

2. **Configure Authentication**:
   - Go to Authentication > Sign-in method
   - Enable Email/Password provider

3. **Set up Firestore Database**:
   - Create a Firestore database in production mode
   - Add these security rules:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
     }
   }
   ```

4. **Configure Storage**:
   - Set up Firebase Storage
   - Add these security rules:
   ```javascript
   rules_version = '2';
   service firebase.storage {
     match /b/{bucket}/o {
       match /documents/{userId}/{allPaths=**} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
     }
   }
   ```

5. **Get Firebase Configuration**:
   - Go to Project Settings > General
   - In the "Your apps" section, add a web app
   - Copy the Firebase config object

6. **Update Configuration**:
   - Replace the placeholder config in `src/firebase/config.ts` with your actual Firebase configuration:
   ```typescript
   const firebaseConfig = {
     apiKey: "your-actual-api-key",
     authDomain: "your-project-id.firebaseapp.com",
     projectId: "your-project-id",
     storageBucket: "your-project-id.appspot.com",
     messagingSenderId: "123456789",
     appId: "your-app-id"
   };
   ```

## Installation & Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Firebase**:
   - Update `src/firebase/config.ts` with your Firebase configuration

3. **Start Development Server**:
   ```bash
   npm run dev
   ```

4. **Build for Production**:
   ```bash
   npm run build
   ```

## Project Structure

```
src/
├── components/           # Reusable components
│   ├── DocumentUpload.tsx    # PDF upload and management
│   ├── PrivateRoute.tsx      # Route protection
│   └── UserProfileForm.tsx   # User profile form
├── context/             # React context providers
│   └── AuthContext.tsx      # Authentication context
├── firebase/            # Firebase configuration
│   └── config.ts
├── pages/               # Main application pages
│   ├── AuthPage.tsx         # Sign in/Sign up page
│   └── Dashboard.tsx        # Main dashboard
├── theme/               # Material-UI theme configuration
│   └── theme.ts
└── App.tsx              # Main app component
```

## Usage

1. **Sign Up/Sign In**: 
   - Visit the application
   - Create a new account or sign in with existing credentials

2. **Profile Management**:
   - Fill out your personal information (name, age, blood group, medical history)
   - Edit your profile anytime by clicking the "Edit" button

3. **Document Upload**:
   - Upload PDF documents (max 10MB each)
   - View, download, or delete uploaded documents
   - All documents are securely stored and only accessible to you

4. **Navigation**:
   - Use the logout button to sign out and return to the login page

## Security Features

- User authentication with Firebase Auth
- User-specific data access (users can only see their own data)
- Secure file upload with type validation
- Firebase Security Rules for database and storage protection

## Responsive Design

- Mobile-first responsive design
- Optimized for desktop, tablet, and mobile devices
- Clean, professional Material-UI components
- Consistent spacing and typography throughout

## Development Notes

- The app uses React Context for state management
- All Firebase operations are properly error-handled
- Form validation is implemented for all user inputs
- Progress indicators are shown during upload operations
- The design follows Material Design principles

## Future Enhancements

- File preview functionality
- Advanced search and filtering
- File categorization and tagging
- Bulk file operations
- Export/backup functionality
- Enhanced security with two-factor authentication
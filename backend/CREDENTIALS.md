# Credentials Setup Guide

This document explains how to set up your credentials for the ISRO project.

## Frontend Credentials

1. Create a `.env` file in the `frontend` directory with the following Firebase credentials:

```
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-auth-domain
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

## Backend Credentials

### Option 1: Using Environment Variables

Create a `.env` file in the `backend` directory with:

```
# Firebase credentials
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_ID=your-private-key-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email
FIREBASE_CLIENT_ID=your-client-id
FIREBASE_CLIENT_X509_CERT_URL=your-client-x509-cert-url

# Gemini API credentials
GEMINI_API_KEY=your-gemini-api-key
```

### Option 2: Using Firebase Credentials JSON

Place your Firebase service account JSON file in the backend directory as `firebase-credentials.json`:

```json
{
  "type": "service_account",
  "project_id": "your-project-id",
  "private_key_id": "your-private-key-id",
  "private_key": "your-private-key",
  "client_email": "your-client-email",
  "client_id": "your-client-id",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
  "client_x509_cert_url": "your-client-x509-cert-url"
}
```

## Where to Get Credentials

1. **Firebase Credentials**:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Select your project
   - Go to Project Settings > Service accounts
   - Generate a new private key

2. **Gemini API Key**:
   - Go to [Google AI Studio](https://ai.google.dev/)
   - Create or access your API key in the API Keys section

## Security Best Practices

- Never commit these files to your repository
- Keep your API keys private
- Regularly rotate keys for production environments
- Use environment variables for deployment environments 
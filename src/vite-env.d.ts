/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PAYPAL_CLIENT_ID?: string;
  readonly VITE_PAYPAL_CURRENCY?: string;
  readonly VITE_PAYPAL_ENVIRONMENT?: string;
  /** Base URL of the trusted Eventor payments API. Leave empty for demo mode. */
  readonly VITE_PAYMENTS_API_URL?: string;
  /** Optional reCAPTCHA v3 site key used to enable Firebase App Check. */
  readonly VITE_RECAPTCHA_V3_SITE_KEY?: string;
  /** Set to 'true' in local dev to emit an App Check debug token. */
  readonly VITE_APP_CHECK_DEBUG?: string;
  readonly VITE_FIREBASE_API_KEY?: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string;
  readonly VITE_FIREBASE_PROJECT_ID?: string;
  readonly VITE_FIREBASE_STORAGE_BUCKET?: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  readonly VITE_FIREBASE_APP_ID?: string;
  readonly VITE_FIREBASE_MEASUREMENT_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

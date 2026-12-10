// Settings for the PRODUCTION build (`npm run build`).
// apiUrl is where the admin finds the backend API. If the backend runs on another domain,
// that backend's CLIENT_ORIGIN setting must include this frontend's URL (CORS).
// For `npm run dev`, angular.json swaps this file for environment.development.ts.
export const environment = {
  production: true,
  apiUrl: 'https://api.byndinfinity.com/api',
  // Journey API address (must end in /api).
  journeyApiUrl: 'https://api.byndinfinity.com/api',
  // The user app's public address (no "/" at the end). Used for links people share, like the referral link
  // when the backend sends none.
  appUrl: 'https://www.byndinfinity.com',
};

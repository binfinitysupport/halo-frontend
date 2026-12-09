// Settings for local development (`npm run dev`).
// "/api" requests go to the Angular dev server, which forwards them to the backend on
// http://localhost:5050 (see proxy.conf.json).
export const environment = {
  production: false,
  apiUrl: '/api',
  // Journey API (register, login, journey calls). The browser calls the backend directly; it allows the
  // Angular dev origin (CORS), so no proxy is needed.
  journeyApiUrl: 'http://localhost:8888/api',
  // The user app's public address (no "/" at the end). Shared links point to the live site, also in development.
  appUrl: 'https://www.byndinfinity.com',
};

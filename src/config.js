// Central Configuration for API URLs

// Check if we are running in Capacitor (Native Mobile App)
const isCapacitor = window.Capacitor !== undefined;

// Define the Production Backend URL
// API lives at root /api, not inside /tri-trainer
const PROD_URL = 'https://lix.health';

export const API_BASE_URL = isCapacitor
    ? PROD_URL // On Mobile, always use the remote server
    : (import.meta.env.DEV ? 'http://localhost:3000' : ''); // On Web: Localhost (Dev) or Relative (Prod)

export const AUTH_URL = isCapacitor
    ? PROD_URL // Mobile auth needs absolute path to server
    : (import.meta.env.DEV ? 'http://localhost:3000' : ''); 

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { initSupabaseSync } from "./lib/sync";

// --- EMERGENCY DATA CLEANUP ---
try {
  const storeKey = 'novakin-store';
  const raw = localStorage.getItem(storeKey);
  if (raw && (raw.includes('Williams') || raw.includes('williams'))) {
    console.log('Cleaning legacy data...');
    const data = JSON.parse(raw);
    if (data.state && data.state.users) {
      data.state.users = data.state.users.map((u: any) => {
        if (u.id === 'admin-1' && u.name.toLowerCase().includes('williams')) {
          u.name = 'CEO';
        }
        return u;
      });
      localStorage.setItem(storeKey, JSON.stringify(data));
    }
  }
} catch (e) {
  console.error('Cleanup failed', e);
}
// -----------------------------

// Kick off Supabase sync in the background.
// If not configured (no env vars), this is a no-op and the app runs
// entirely on localStorage via zustand-persist.
initSupabaseSync();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

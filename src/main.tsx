import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// ─── One-time migration: move users from old planora-store into planora_users ───
try {
    const raw = localStorage.getItem('planora-store');
    if (raw) {
        const parsed = JSON.parse(raw);
        const stateObj = parsed?.state ?? parsed;
        if (Array.isArray(stateObj?.users) && stateObj.users.length > 0) {
            const existing = JSON.parse(localStorage.getItem('planora_users') || '[]');
            const existingIds = new Set(existing.map((u: { id: string }) => u.id));
            const existingEmails = new Set(existing.map((u: { email: string }) => u.email));
            for (const user of stateObj.users) {
                if (!existingIds.has(user.id) && !existingEmails.has(user.email)) {
                    existing.push({
                        ...user,
                        authMethod: user.authMethod || 'email',
                        avatar: user.avatar || '',
                        phone: user.phone || '',
                    });
                }
            }
            localStorage.setItem('planora_users', JSON.stringify(existing));

            // Also migrate current session if the user was previously logged in
            if (stateObj.currentUser && !localStorage.getItem('planora_session')) {
                localStorage.setItem('planora_session', JSON.stringify({
                    userId: stateObj.currentUser.id,
                    email: stateObj.currentUser.email,
                    name: stateObj.currentUser.name,
                    loginTime: new Date().toISOString(),
                }));
            }

            // Remove users from the old store to avoid re-migration
            delete stateObj.users;
            delete stateObj.currentUser;
            if (parsed?.state) {
                parsed.state = stateObj;
            }
            localStorage.setItem('planora-store', JSON.stringify(parsed));
        }
    }
} catch {
    // Migration failed silently — new users will work fine
}

createRoot(document.getElementById("root")!).render(<App />);

// localStorage helpers (so the login session, cart and wallet survive reloads); every access is guarded (storage can be blocked).
// Corrupted JSON, or a value of the wrong shape (e.g. an object where an array is expected), falls back to `fallback`.
export const load = (key, fallback) => {
    try {
        const v = localStorage.getItem(key);
        if (v === null) return fallback;
        const p = JSON.parse(v);
        const sameShape = typeof p === typeof fallback && Array.isArray(p) === Array.isArray(fallback) && p !== null;
        return fallback === null || sameShape ? p : fallback;
    } catch {
        return fallback;
    }
};

// Returns false when the value could not be stored (blocked or full storage).
export const save = (key, value) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch {
        return false; // app still works without persistence
    }
};

export const remove = (key) => {
    try {
        localStorage.removeItem(key);
    } catch {
        /* ignore */
    }
};

const hex = (bytes) => Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");

// shortcut: salted SHA-256 kept in the browser is not real security (fast to brute-force, readable by anyone at the device); move accounts to a server with bcrypt/argon2 before handling real credentials.
export const hashPassword = async (password, salt) => {
    if (!globalThis.crypto?.subtle) throw new Error("Passwords need a secure page (HTTPS or localhost).");
    return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + password)));
};

// Registered accounts: { [id]: { salt, hash } } (older accounts may also have a name).
export const loadUsers = () => load("users", {});

// Returns the account when student number and password match, else null (same result for unknown student number and wrong password).
export const verifyLogin = async (id, password) => {
    id = id.trim();
    const users = loadUsers();
    const account = Object.hasOwn(users, id) ? users[id] : null;
    if (!account || !password) return null;
    return (await hashPassword(password, account.salt)) === account.hash ? account : null;
};

// Returns an error message, or null once the account is stored.
export const signUp = async ({ id, password, confirm }) => {
    id = id.trim();
    if (!id || !password || !confirm) return "Please fill in all fields.";
    if (!/^\d+$/.test(id)) return "Student number must contain digits only.";
    if (password !== confirm) return "Passwords do not match.";
    const users = loadUsers();
    if (Object.hasOwn(users, id)) return "That student number is already registered.";
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    users[id] = { salt, hash: await hashPassword(password, salt) };
    return save("users", users) ? null : "Could not save your account on this device.";
};

export const DEFAULT_WALLET = { balance: 250, points: 120, stamps: 14, history: [] };

// Rewards spent at checkout. `cat` = item category the reward discounts one unit of; `off` = flat amount.
export const REWARDS = [
    { name: "Free Pastry", pts: 50, cat: "Pastries" },
    { name: "Free Iced Coffee", pts: 100, cat: "Iced Coffee" },
    { name: "₱20 Off", pts: 80, off: 20 },
];

// "₱20 Off" -> "20-off": stable element ids for the Selenium tests (scripts/tests).
export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Discount for a reward on a cart; 0 means not applicable. Cart items carry their product's category.
export const rewardDiscount = (r, cart, subtotal) => {
    if (!r) return 0;
    if (!r.cat) return Math.min(r.off, subtotal);
    return Math.max(0, ...cart.filter((i) => i.category === r.cat).map((i) => i.price));
};

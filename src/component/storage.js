// sessionStorage helpers; every access is guarded (storage can be blocked).
export const load = (key, fallback) => {
    try {
        const v = sessionStorage.getItem(key);
        return v === null ? fallback : JSON.parse(v);
    } catch {
        return fallback;
    }
};

export const save = (key, value) => {
    try {
        sessionStorage.setItem(key, JSON.stringify(value));
    } catch {
        /* ignore: app still works without persistence */
    }
};

export const remove = (key) => {
    try {
        sessionStorage.removeItem(key);
    } catch {
        /* ignore */
    }
};

export const DEFAULT_WALLET = { balance: 250, points: 120, stamps: 14, history: [] };

// Rewards spent at checkout. `cat` = item category the reward discounts one unit of; `off` = flat amount.
export const REWARDS = [
    { name: "Free Pastry", pts: 50, cat: "Pastries" },
    { name: "Free Iced Coffee", pts: 100, cat: "Iced Coffee" },
    { name: "₱20 Off", pts: 80, off: 20 },
];

// Discount for a reward on a cart; 0 means not applicable. Cart items carry their product's category.
export const rewardDiscount = (r, cart, subtotal) => {
    if (!r) return 0;
    if (!r.cat) return Math.min(r.off, subtotal);
    return Math.max(0, ...cart.filter((i) => i.category === r.cat).map((i) => i.price));
};

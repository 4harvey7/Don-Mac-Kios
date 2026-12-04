import { useState, useEffect, useRef } from "react";
import "./checkout.css";
import donmacLogo from "../assets/donmac/images-removebg-preview 1.png";
import { load, save, remove, slug, DEFAULT_WALLET, REWARDS, rewardDiscount } from "./storage.js";
import ticketIcon from "../assets/figma/icons/icons8-ticket-100.png";
import walletIcon from "../assets/figma/icons/icons8-wallet-96.png";
import ewalletIcon from "../assets/figma/icons/icons8-ewallet-64.png";
import cashIcon from "../assets/figma/icons/icons8-cash-in-hand-48.png";
import cardIcon from "../assets/figma/icons/icons8-credit-card-48.png";
import gcashIcon from "../assets/figma/icons/icons8-gcash-100.png";
import mayaIcon from "../assets/figma/icons/icons8-paymaya-100.png";
import touchIcon from "../assets/figma/icons/icons8-touch-100.png";
import confettiIcon from "../assets/figma/icons/icons8-confetti-100.png";
import qrCode from "../assets/figma/qr-code.png";


const METHODS = [
    { id: "wallet", label: "Don Mac Wallet", icon: walletIcon },
    { id: "ewallet", label: "E-Wallet (GCash/Maya)", icon: ewalletIcon },
    { id: "cash", label: "Pay at Counter (Cash)", icon: cashIcon },
    { id: "card", label: "Credit / Debit Card", icon: cardIcon },
];

const PAID_LABEL = {
    wallet: "Don Mac Wallet",
    ewallet: "E-Wallet",
    cash: "Pay at Counter",
    card: "Credit / Debit Card",
};

const peso = (n) => `₱${n.toFixed(2)}`;

// Simulated gateway delays (ms).
// shortcut: no real payment backend, replace these timers with real callbacks when one exists.
const QR_PAY_AFTER = 5000;
const QR_TTL = 120;
const CASHIER_AFTER = 6000;
const CARD_TAP_AFTER = 4000;
const STEP_AFTER = 3000;

function Shell({ children }) {
    return (
        <div className="co-page">
            <header className="co-header">
                <img src={donmacLogo} alt="Don Macchiatos Logo" />
                <h1>DON MACCHIATOS</h1>
            </header>
            {children}
        </div>
    );
}

function Checkout({ cart, onCancel, onBack, onNewOrder }) {
    const [wallet, setWallet] = useState(() => load("wallet", DEFAULT_WALLET));
    const [method, setMethod] = useState("wallet");
    const [ewallet, setEwallet] = useState("GCash");
    // select | ewallet | qr | counter | card | processing | received | receipt
    const [step, setStep] = useState("select");
    const [orderNo, setOrderNo] = useState(null);
    const [secondsLeft, setSecondsLeft] = useState(QR_TTL);
    const [chosen, setReward] = useState(null);
    const [picking, setPicking] = useState(null);
    const [redeemed, setRedeemed] = useState(null); // reward captured at payment time for the receipt
    const paid = useRef(false); // guards against double deduct/award

    const subtotal = cart.reduce((t, i) => t + i.price * i.quantity, 0);
    const totalItems = cart.reduce((t, i) => t + i.quantity, 0);
    const totalPoints = cart.reduce((t, i) => t + i.points * i.quantity, 0);
    // Guard: an applied reward that no longer fits the cart is ignored.
    const reward = chosen && rewardDiscount(chosen, cart, subtotal) > 0 ? chosen : null;
    const discount = rewardDiscount(reward, cart, subtotal);
    const total = subtotal - discount;

    const reason = (r) =>
        wallet.points < r.pts ? "Not enough points"
        : rewardDiscount(r, cart, subtotal) === 0 ? `Add ${r.cat === "Pastries" ? "a pastry" : "an iced coffee"} to use this`
        : "";
    const pickedReward = REWARDS.find((r) => r.name === picking);
    const free = total === 0; // a reward can cover the whole order: skip payment entirely
    const paidWith = free ? "Reward (no payment needed)" : method === "ewallet" ? ewallet : PAID_LABEL[method];
    const orderLabel = orderNo ? String(orderNo).padStart(3, "0") : "";
    const paidDetail =
        free ? paidWith
        : method === "card" ? "Card ending at 6789"
        : method === "cash" ? `Order #${orderLabel}`
        : paidWith;

    // Reserve an order number once; persisted so it increments across orders
    const reserveOrderNo = () => {
        if (orderNo) return;
        const next = load("lastOrderNo", 41) + 1;
        save("lastOrderNo", next);
        setOrderNo(next);
    };

    const completePayment = () => {
        if (paid.current) return;
        paid.current = true;
        const now = new Date().toLocaleString();
        const used = reward && wallet.points >= reward.pts ? reward : null;
        const updated = {
            ...wallet,
            balance: method === "wallet" ? wallet.balance - total : wallet.balance,
            points: wallet.points + totalPoints - (used ? used.pts : 0),
            stamps: wallet.stamps + 1,
            history: [
                { date: now, items: cart.map((i) => i.name).join(", "), points: totalPoints },
                ...(used ? [{ date: now, items: `Redeemed ${used.name}`, points: -used.pts }] : []),
                ...wallet.history,
            ].slice(0, 10),
        };
        setRedeemed(reward ? { name: reward.name, pts: used ? used.pts : 0, off: discount } : null);
        setWallet(updated);
        save("wallet", updated);
        setStep("received");
    };

    const handlePlaceOrder = () => {
        if (method === "wallet" && wallet.balance < total) {
            alert("Insufficient wallet balance. Please choose another payment method.");
            return;
        }
        reserveOrderNo();
        if (free || method === "wallet") completePayment();
        else if (method === "ewallet") setStep("ewallet");
        else if (method === "cash") setStep("counter");
        else setStep("card");
    };

    const backToSelect = () => {
        setStep("select");
        setSecondsLeft(QR_TTL);
    };

    // Simulated flow transitions
    useEffect(() => {
        const plan = {
            qr: [QR_PAY_AFTER, completePayment],
            counter: [CASHIER_AFTER, completePayment],
            card: [CARD_TAP_AFTER, () => setStep("processing")],
            processing: [STEP_AFTER, completePayment],
            received: [STEP_AFTER, () => setStep("receipt")],
        }[step];

        if (!plan) return;
        const timer = setTimeout(plan[1], plan[0]);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [step]);

    // QR countdown; expiry returns to payment selection
    useEffect(() => {
        if (step !== "qr") return;
        const tick = setInterval(() => {
            setSecondsLeft((s) => Math.max(0, s - 1));
        }, 1000);
        const expire = setTimeout(() => { setStep("select"); setSecondsLeft(QR_TTL); }, QR_TTL * 1000);
        return () => { clearInterval(tick); clearTimeout(expire); };
    }, [step]);

    const mmss = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;

    if (step === "ewallet") {
        return (
            <Shell>
                <div className="co-card">
                    <h2>Pay with E-Wallet</h2>
                    <p>Total to pay: {peso(total)}</p>
                    <div className="co-ewallets">
                        {["GCash", "Maya"].map((name) => (
                            <button
                                key={name}
                                id={`btn-ewallet-${slug(name)}`}
                                className={`co-ewallet ${ewallet === name ? "active" : ""}`}
                                onClick={() => setEwallet(name)}
                            >
                                <img src={name === "GCash" ? gcashIcon : mayaIcon} alt="" className="ico" />
                                {name}
                            </button>
                        ))}
                    </div>
                    <div className="co-row">
                        <button id="btn-ewallet-back" className="co-secondary" onClick={backToSelect}>BACK</button>
                        <button
                            id="btn-show-qr"
                            className="co-primary"
                            onClick={() => { setSecondsLeft(QR_TTL); setStep("qr"); }}
                        >
                            SHOW QR CODE
                        </button>
                    </div>
                </div>
            </Shell>
        );
    }

    if (step === "qr") {
        return (
            <Shell>
                <div className="co-card">
                    <h2>Scan to pay in {ewallet}</h2>
                    <div className="co-qr"><img src={qrCode} alt="Payment QR code" /></div>
                    <p className="co-strong">Total to pay: {peso(total)}</p>
                    <div className="co-row">
                        <span>Order #{orderLabel}</span>
                        <span className="co-pill">QR Expire in {mmss}</span>
                    </div>
                    <p className="co-small">1. Open {ewallet} &nbsp; 2. Tap Scan QR &nbsp; 3. Confirm payment</p>
                    <button id="btn-cancel-payment" className="co-secondary" onClick={backToSelect}>CANCEL PAYMENT</button>
                </div>
            </Shell>
        );
    }

    if (step === "counter") {
        return (
            <Shell>
                <div className="co-card">
                    <h2>Please proceed to the counter</h2>
                    <div className="co-orderno">
                        <p>Your Order Number</p>
                        <strong>#{orderLabel}</strong>
                    </div>
                    <p>Total to pay: {peso(total)}</p>
                    <div className="co-illustration"><img src={touchIcon} alt="" className="ico" /></div>
                    <div className="co-secondary co-static">Show this to the cashier</div>
                    <p>Waiting for cashier...</p>
                    <div className="co-dots"><i /><i /><i /></div>
                    <button id="btn-cancel-payment" className="co-secondary" onClick={backToSelect}>CANCEL PAYMENT</button>
                </div>
            </Shell>
        );
    }

    if (step === "card") {
        return (
            <Shell>
                <div className="co-card">
                    <h2>Insert, tap, or swipe your card</h2>
                    <div className="co-illustration co-big"><img src={cardIcon} alt="" className="ico" /></div>
                    <p className="co-strong">Total to pay: {peso(total)}</p>
                    <p>VISA, MasterCard, Debit</p>
                    <button id="btn-cancel-payment" className="co-secondary" onClick={backToSelect}>CANCEL PAYMENT</button>
                </div>
            </Shell>
        );
    }

    if (step === "processing") {
        return (
            <Shell>
                <div className="co-card">
                    <div className="co-spinner" />
                    <h2>Processing Payment</h2>
                    <p className="co-strong">Order #{orderLabel} - {peso(total)}</p>
                    <p>Please don't remove the card</p>
                </div>
            </Shell>
        );
    }

    if (step === "received") {
        const title =
            free ? "Order Confirmed!"
            : method === "cash" ? "Cash Payment Received!"
            : method === "card" ? "Payment Approve!"
            : "Payment Received!";
        return (
            <Shell>
                <div className="co-card">
                    <div className="co-check"><svg viewBox="0 0 24 24" className="ico" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></div>
                    <h2>{title}</h2>
                    <p className="co-strong">{paidDetail} - {peso(total)}</p>
                    <p>Preparing your receipt...</p>
                    <div className="co-progress"><i /></div>
                </div>
            </Shell>
        );
    }

    if (step === "receipt") {
        return (
            <Shell>
                <div className="co-receipt-page">
                    <div className="co-check co-small-check"><img src={confettiIcon} alt="" className="ico" /></div>
                    <h2>Thank you!!</h2>
                    <div className="co-bignumber">#{orderLabel}</div>
                    <div className="co-receipt">
                        {cart.map((i) => (
                            <p key={i.cartKey} className="co-strong">
                                {i.quantity}x {i.name} ({i.size}) - {peso(i.price * i.quantity)}
                            </p>
                        ))}
                        {redeemed && redeemed.off > 0 && (
                            <p className="co-strong">Reward: {redeemed.name} (-{peso(redeemed.off)})</p>
                        )}
                        <hr />
                        <p>Paid with: {paidWith}</p>
                        <hr />
                        <h3>Total - {peso(total)}</h3>
                        <p>Points earned: +{totalPoints} pts</p>
                        {redeemed && redeemed.pts > 0 && <p>Points used: -{redeemed.pts} pts</p>}
                        <p>Stamp earned: +1</p>
                        <p>New Wallet Balance : <strong>{peso(wallet.balance)}</strong></p>
                    </div>
                    <button
                        id="btn-new-order"
                        className="co-primary co-wide"
                        onClick={() => { remove("cart"); onNewOrder(); }}
                    >
                        START NEW ORDER
                    </button>
                </div>
            </Shell>
        );
    }

    // step === "select"
    return (
        <Shell>
            <div className="co-select">
                <section className="co-summary">
                    <h2>Your Order</h2>
                    <p>({totalItems} items)</p>
                    <hr />
                    {cart.map((i) => (
                        <div className="co-line" key={i.cartKey}>
                            <span className="co-line-icon">{i.image}</span>
                            <div>
                                <strong>{i.quantity}x {i.name}</strong>
                                <p>Size - {i.size}</p>
                                <p>Points - {i.points * i.quantity}</p>
                                <p>Price - {peso(i.price * i.quantity)}</p>
                            </div>
                        </div>
                    ))}
                    <hr />
                    <p className="co-big-line">Subtotal - {peso(subtotal)}</p>
                    {reward && <p className="co-big-line">Reward - {reward.name} (-{peso(discount)})</p>}
                    <p>Total Points - {totalPoints}</p>
                    <h3>Total - {peso(total)}</h3>
                </section>

                <section className="co-methods">
                    <h2>Select Payment Method</h2>

                    {METHODS.map((m) => (
                        <button
                            key={m.id}
                            id={`btn-method-${m.id}`}
                            className={`co-method ${method === m.id ? "active" : ""}`}
                            onClick={() => setMethod(m.id)}
                        >
                            <span className="co-method-icon"><img src={m.icon} alt="" className="ico" /></span>
                            <span className="co-method-label">
                                {m.label}
                                {m.id === "wallet" && <small>Balance: {peso(wallet.balance)}</small>}
                            </span>
                            {method === m.id && <span className="co-tick">✓</span>}
                        </button>
                    ))}

                    {reward ? (
                        <div className="co-method">
                            <span className="co-method-icon"><img src={ticketIcon} alt="" className="ico" /></span>
                            <span className="co-method-label">{reward.name} applied</span>
                            <button id="btn-remove-reward" type="button" className="co-link" onClick={() => setReward(null)}>Remove</button>
                        </div>
                    ) : (
                        <button id="btn-open-rewards" type="button" className="co-method" onClick={() => setPicking("")}>
                            <span className="co-method-icon"><img src={ticketIcon} alt="" className="ico" /></span>
                            <span className="co-method-label">Have a reward ?</span>
                            <span className="co-link">APPLY REWARD</span>
                        </button>
                    )}

                    {free && <p className="co-note">Your reward covers the whole order. No payment needed.</p>}

                    <button id="btn-place-order" className="co-primary" disabled={cart.length === 0} onClick={handlePlaceOrder}>
                        {free ? "CONFIRM FREE ORDER →" : "CONFIRM & PLACE ORDER →"}
                    </button>
                    <button id="btn-back-to-menu" className="co-secondary" onClick={onBack}>← BACK TO MENU</button>
                    <button id="btn-checkout-cancel-order" className="co-secondary" onClick={() => window.confirm("Cancel this order?") && onCancel()}>
                        X CANCEL ORDER
                    </button>
                </section>
            </div>
            {picking !== null && (
                <div className="co-overlay">
                    <div className="co-modal">
                        <h2>Apply a Reward</h2>
                        <p>You have {wallet.points} pts</p>
                        {REWARDS.map((r) => (
                            <button
                                key={r.name}
                                id={`btn-reward-${slug(r.name)}`}
                                className={`co-method ${picking === r.name ? "active" : ""}`}
                                disabled={!!reason(r)}
                                onClick={() => setPicking(r.name)}
                            >
                                <span className="co-method-label">
                                    {r.name} - {r.pts} pts
                                    {reason(r) && <small>{reason(r)}</small>}
                                </span>
                                {picking === r.name && <span className="co-tick">✓</span>}
                            </button>
                        ))}
                        <h3>New Total: {peso(subtotal - (pickedReward && !reason(pickedReward) ? rewardDiscount(pickedReward, cart, subtotal) : 0))}</h3>
                        <div className="co-row">
                            <button id="btn-reward-cancel" className="co-secondary" onClick={() => setPicking(null)}>CANCEL</button>
                            <button
                                id="btn-reward-apply"
                                className="co-primary"
                                disabled={!pickedReward || !!reason(pickedReward)}
                                onClick={() => { if (!reason(pickedReward)) setReward(pickedReward); setPicking(null); }}
                            >
                                APPLY
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </Shell>
    );
}

export default Checkout;

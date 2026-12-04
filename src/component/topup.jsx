import { useState, useEffect, useRef } from "react";
import "./checkout.css";
import donmacLogo from "../assets/donmac/images-removebg-preview 1.png";
import { load, save } from "./storage.js";
import gcashIcon from "../assets/figma/icons/icons8-gcash-100.png";
import mayaIcon from "../assets/figma/icons/icons8-paymaya-100.png";
import cashIcon from "../assets/figma/icons/icons8-cash-in-hand-48.png";
import touchIcon from "../assets/figma/icons/icons8-touch-100.png";
import qrCode from "../assets/figma/qr-code.png";

const AMOUNTS = [100, 200, 500, 1000];
const pointsFor = (amount) => Math.floor(amount / 10); // 1 pt per P10 (P200 = 20 pts)
const peso = (n) => `₱${n.toFixed(2)}`;

// Simulated gateway delays (ms), same approach as checkout.
// shortcut: no real payment backend, replace these timers with real callbacks when one exists.
const QR_PAY_AFTER = 5000;
const QR_TTL = 120;
const CASHIER_AFTER = 6000;
const STEP_AFTER = 3000;

function TopUp({ wallet, onDone, onCancel }) {
    // amount | ewallet | qr | counter | received | success
    const [step, setStep] = useState("amount");
    const [amount, setAmount] = useState(200);
    const [ewallet, setEwallet] = useState("GCash");
    const [cash, setCash] = useState(false);
    const [refNo, setRefNo] = useState(null);
    const [secondsLeft, setSecondsLeft] = useState(QR_TTL);
    const [result, setResult] = useState(null); // { prev, next, earned }
    const credited = useRef(false);

    const method = cash ? "Cash" : ewallet;
    const refLabel = refNo ? `TU-${String(refNo).padStart(3, "0")}` : "";

    // Credit exactly once; the ref blocks any repeat call.
    const credit = () => {
        if (credited.current) return;
        credited.current = true;
        const current = load("wallet", wallet);
        const earned = pointsFor(amount);
        const updated = {
            ...current,
            balance: current.balance + amount,
            points: current.points + earned,
            history: [
                { date: new Date().toLocaleString(), items: `Top up (${method})`, points: earned, amount },
                ...current.history,
            ].slice(0, 10),
        };
        save("wallet", updated);
        setResult({ prev: current.balance, next: updated.balance, earned });
        setStep("received");
    };

    const reserveRef = () => {
        if (refNo) return;
        const next = load("lastTopUpNo", 20) + 1;
        save("lastTopUpNo", next);
        setRefNo(next);
    };

    const start = (isCash) => {
        setCash(isCash);
        if (isCash) { reserveRef(); setStep("counter"); }
        else setStep("ewallet");
    };

    // Simulated flow transitions; cleanup cancels pending timers on cancel/unmount.
    useEffect(() => {
        const plan = {
            qr: [QR_PAY_AFTER, credit],
            counter: [CASHIER_AFTER, credit],
            received: [STEP_AFTER, () => setStep("success")],
        }[step];
        if (!plan) return;
        const timer = setTimeout(plan[1], plan[0]);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [step]);

    // QR countdown; expiry returns to the amount screen without crediting
    useEffect(() => {
        if (step !== "qr") return;
        const tick = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
        const expire = setTimeout(() => { setStep("amount"); setSecondsLeft(QR_TTL); }, QR_TTL * 1000);
        return () => { clearInterval(tick); clearTimeout(expire); };
    }, [step]);

    const backToAmount = () => { setStep("amount"); setSecondsLeft(QR_TTL); };
    const mmss = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;

    let card;
    if (step === "ewallet") {
        card = (
            <>
                <h2>Top Up With E-Wallet</h2>
                <p>Current Balance: {peso(wallet.balance)}</p>
                <p className="co-strong">Top up Amount: {peso(amount)}</p>
                <div className="co-ewallets">
                    {["GCash", "Maya"].map((name) => (
                        <button key={name} id={`btn-topup-ewallet-${name.toLowerCase()}`} className={`co-ewallet ${ewallet === name ? "active" : ""}`} onClick={() => setEwallet(name)}>
                            <img src={name === "GCash" ? gcashIcon : mayaIcon} alt="" className="ico" />
                            {name}
                        </button>
                    ))}
                </div>
                <div className="co-row">
                    <button id="btn-topup-back" className="co-secondary" onClick={backToAmount}>BACK</button>
                    <button id="btn-generate-qr" className="co-primary" onClick={() => { setSecondsLeft(QR_TTL); setStep("qr"); }}>GENERATE QR</button>
                </div>
            </>
        );
    } else if (step === "qr") {
        card = (
            <>
                <h2>Top up in {ewallet}</h2>
                <div className="co-qr"><img src={qrCode} alt="Top up QR code" /></div>
                <p className="co-strong">Top up amount: {peso(amount)}</p>
                <div className="co-row"><span className="co-pill">QR Expire in {mmss}</span></div>
                <p className="co-small">1. Open {ewallet} &nbsp; 2. Tap Scan QR &nbsp; 3. Confirm payment</p>
                <button id="btn-topup-cancel-payment" className="co-secondary" onClick={backToAmount}>CANCEL PAYMENT</button>
            </>
        );
    } else if (step === "counter") {
        card = (
            <>
                <h2>Please proceed to the counter</h2>
                <div className="co-orderno">
                    <p>Top Up Reference</p>
                    <strong>{refLabel}</strong>
                </div>
                <p>Top up Amount: {peso(amount)}</p>
                <div className="co-illustration"><img src={touchIcon} alt="" className="ico" /></div>
                <div className="co-secondary co-static">Show this code to the cashier</div>
                <p>Waiting for cashier...</p>
                <div className="co-dots"><i /><i /><i /></div>
                <button id="btn-topup-cancel-payment" className="co-secondary" onClick={backToAmount}>CANCEL PAYMENT</button>
            </>
        );
    } else if (step === "received") {
        card = (
            <>
                <div className="co-check"><svg viewBox="0 0 24 24" className="ico" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></div>
                <h2>Money Received!</h2>
                <p className="co-strong">{method} - {peso(amount)}</p>
                <p>Updating your wallet...</p>
                <div className="co-progress"><i /></div>
            </>
        );
    } else if (step === "success") {
        card = (
            <>
                <div className="co-check co-small-check"><svg viewBox="0 0 24 24" className="ico" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></div>
                <h2>Top Up Successful</h2>
                <p className="co-strong tu-big">+{peso(amount)}</p>
                <div className="co-orderno">
                    <p>Previous Balance: {peso(result.prev)}</p>
                    <p className="co-strong">New Balance: {peso(result.next)}</p>
                    <p>+{result.earned} points earned</p>
                </div>
                <button id="btn-topup-done" className="co-primary" onClick={() => onDone(`Top up of ${peso(amount)} successful!`)}>DONE</button>
            </>
        );
    } else {
        card = (
            <>
                <h2>Top Up Wallet</h2>
                <p>Current Balance: {peso(wallet.balance)}</p>
                <div className="tu-amounts">
                    {AMOUNTS.map((a) => (
                        <button key={a} id={`btn-amount-${a}`} className={amount === a ? "co-primary" : "co-secondary"} onClick={() => setAmount(a)}>₱{a}</button>
                    ))}
                </div>
                <p className="co-small">Valid Points - {pointsFor(amount)} pts</p>
                <button id="btn-topup-pay-ewallet" className="co-primary" onClick={() => start(false)}>PAY WITH GCASH/MAYA</button>
                <button id="btn-topup-pay-cash" className="co-secondary" onClick={() => start(true)}>
                    <img src={cashIcon} alt="" className="ico" /> PAY AT COUNTER (CASH)
                </button>
                <button id="btn-topup-cancel" className="co-secondary" onClick={onCancel}>CANCEL</button>
            </>
        );
    }

    return (
        <div className="co-page">
            <header className="co-header">
                <img src={donmacLogo} alt="Don Macchiatos Logo" />
                <h1>DON MACCHIATOS</h1>
            </header>
            <div className="co-card tu-card">{card}</div>
        </div>
    );
}

export default TopUp;

import { useState } from "react";
import "./checkout.css";
import donmacLogo from "../assets/donmac/images-removebg-preview 1.png";
import { load, slug, DEFAULT_WALLET, REWARDS } from "./storage.js";
import TopUp from "./topup.jsx";
import coffeeIcon from "../assets/figma/icons/icons8-coffee-64.png";


const STAMP_SLOTS = 18;

function Wallet({ onBack }) {
    const [wallet, setWallet] = useState(() => load("wallet", DEFAULT_WALLET));
    const [topUp, setTopUp] = useState(false);
    const [msg, setMsg] = useState("");

    const redeem = (r) => {
        if (wallet.points < r.pts) return;
        setMsg(`${r.name}: tap "Have a reward?" at checkout to use it.`);
    };
    const user = load("user", null);

    if (topUp) {
        return (
            <TopUp
                wallet={wallet}
                onCancel={() => setTopUp(false)}
                onDone={(m) => { setWallet(load("wallet", DEFAULT_WALLET)); setMsg(m); setTopUp(false); }}
            />
        );
    }

    return (
        <div className="co-page">
            <header className="co-header">
                <img src={donmacLogo} alt="Don Macchiatos Logo" />
                <h1>DON MACCHIATOS</h1>
                <button id="btn-wallet-back" className="co-secondary co-back" onClick={onBack}>←-Back to Menu</button>
            </header>

            <div className="wl-body">
                <div className="wl-top">
                    <h2>Hi{(user?.name || user?.id) ? `, ${user.name || user.id}` : ""}!</h2>
                    {user && <span className="co-secondary">{user.type}</span>}
                </div>

                <div className="wl-card wl-balance">
                    <div>
                        <h3>Wallet Balance</h3>
                        <strong>₱{wallet.balance.toFixed(2)}</strong>
                    </div>
                    <button id="btn-top-up" className="co-primary" onClick={() => { setMsg(""); setTopUp(true); }}>TOP UP</button>
                </div>
                {msg && <p role="status"><strong>{msg}</strong></p>}

                <div className="wl-card">
                    <h3>Coffee Stamp Card</h3>
                    <div className="wl-stamps">
                        {Array.from({ length: STAMP_SLOTS }, (_, i) => (
                            <span key={i} className={`wl-stamp ${i < wallet.stamps ? "on" : ""}`}>
                                {i < wallet.stamps ? <img src={coffeeIcon} alt="" className="ico" /> : ""}
                            </span>
                        ))}
                    </div>
                </div>

                <h3>Your Points: <strong>{wallet.points} pts</strong></h3>
                <div className="wl-rewards">
                    {REWARDS.map((r) => (
                        <div className="wl-card wl-reward" key={r.name}>
                            <span>{r.name}<br />{r.pts} pts</span>
                            <button id={`btn-redeem-${slug(r.name)}`} className="co-primary" disabled={wallet.points < r.pts} onClick={() => redeem(r)}>REDEEM</button>
                        </div>
                    ))}
                </div>

                <h3>Recent Transactions</h3>
                {wallet.history.length === 0 ? (
                    <p>No transactions yet.</p>
                ) : (
                    wallet.history.map((t, i) => (
                        <div className="wl-tx" key={i}>
                            <span>{t.date} | {t.items}</span>
                            <span>{t.amount ? `+ ₱${t.amount}` : `${t.points < 0 ? "-" : "+"} ${Math.abs(t.points)} pts`}</span>
                        </div>
                    ))
                )}
            </div>

        </div>
    );
}

export default Wallet;

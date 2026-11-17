
import { useState } from "react";

import "./homepages.css";
import donmacLogo from "../assets/donmac/images-removebg-preview 1.png";

import FirstScreen from "./firstscreen.jsx";
import Login from "./login.jsx";
import MainOrder from "./odering/mainorder.jsx";
import Checkout from "./checkout.jsx";
import Wallet from "./wallet.jsx";
import { load, remove } from "./storage.js";

const FULL_SCREENS = ["order", "checkout", "wallet"];

function Homepage() {
    // A saved login session resumes on reload.
    const [currentScreen, setCurrentScreen] = useState(() => (load("user", null) ? "order" : "home"));

    return (
        <div className="homepage">

            {/* Homepage and Login Header */}
            {!FULL_SCREENS.includes(currentScreen) && (
                <div className="headers">
                    <img src={donmacLogo} alt="Don Mac Logo" />

                    <hr className="line" />

                    <h1>Welcome to Don Macchiatos!</h1>

                    <h2>
                        CEBU FIRST 39 PESOS COFFEE <br />
                        Affordable, Quality Coffee Starting at ₱39
                    </h2>
                </div>
            )}

            {/* Screen Navigation */}
            {currentScreen === "home" ? (

                <FirstScreen
                    onOrderNow={() => setCurrentScreen("login")}
                />

            ) : currentScreen === "login" ? (

                <Login
                    onBack={() => setCurrentScreen("home")}
                    onLoginSuccess={() => setCurrentScreen("order")}
                />

            ) : currentScreen === "order" ? (

                <MainOrder
                    onCheckout={() => setCurrentScreen("checkout")}
                    onWallet={() => setCurrentScreen("wallet")}
                />

            ) : currentScreen === "checkout" ? (

                <Checkout
                    cart={load("cart", [])}
                    onCancel={() => { remove("cart"); remove("user"); setCurrentScreen("home"); }}
                    onBack={() => setCurrentScreen("order")}
                    onNewOrder={() => setCurrentScreen("order")}
                />

            ) : currentScreen === "wallet" ? (

                <Wallet onBack={() => setCurrentScreen("order")} />

            ) : null}

            {/* Footer */}
            {!FULL_SCREENS.includes(currentScreen) && (
                <div className="footer">
                    <p>© 2024 Don Macchiatos. All rights reserved.</p>
                </div>
            )}

        </div>
    );
}

export default Homepage;

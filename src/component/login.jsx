import { useState } from "react";
import "./login.css";
import { save, verifyLogin, signUp } from "./storage.js";
import gradIcon from "../assets/figma/icons/icons8-graduation-50.png";


// Numeric keypad bound to a value setter; mouse-down is cancelled so the focused input keeps focus
function Keypad({ setValue }) {
    const add = (n) => setValue((prev) => prev + n);
    const keep = (e) => e.preventDefault();

    return (
        <div className="keypad">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
                <button key={number} id={`btn-key-${number}`} type="button" onMouseDown={keep} onClick={() => add(String(number))}>
                    {number}
                </button>
            ))}

            <button id="btn-key-clear" type="button" onMouseDown={keep} onClick={() => setValue("")}>Clear</button>
            <button id="btn-key-0" type="button" onMouseDown={keep} onClick={() => add("0")}>0</button>
            <button id="btn-key-backspace" type="button" aria-label="Backspace" onMouseDown={keep} onClick={() => setValue((prev) => prev.slice(0, -1))}>⌫</button>
        </div>
    );
}

function SignUp({ onSignedUp, onBack }) {
    const [form, setForm] = useState({ id: "", password: "", confirm: "" });
    const [activeField, setActiveField] = useState("id"); // field the keypad types into
    const set = (key, update) => setForm((f) => ({ ...f, [key]: typeof update === "function" ? update(f[key]) : update }));
    const field = (key) => ({
        value: form[key],
        onChange: (e) => set(key, key === "id" ? e.target.value.replace(/\D/g, "") : e.target.value),
        onFocus: () => setActiveField(key),
        required: true,
    });

    const handleSignUp = async (e) => {
        e.preventDefault();
        try {
            const error = await signUp(form);
            if (error) alert(error);
            else onSignedUp({ type: "CTU Student", id: form.id.trim() });
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div className="login-container">
            <form className="login-panel" onSubmit={handleSignUp}>
                <div className="login-header">
                    <div className="cap-icon"><img src={gradIcon} alt="" className="ico" /></div>
                    <h2>Create an Account</h2>
                </div>

                <label>Student Number<input id="input-signup-student-number" inputMode="numeric" autoComplete="username" {...field("id")} /></label>
                <label>Password<input id="input-signup-password" type="password" autoComplete="new-password" {...field("password")} /></label>
                <label>Confirm Password<input id="input-signup-confirm" type="password" autoComplete="new-password" {...field("confirm")} /></label>

                <Keypad setValue={(update) => set(activeField, update)} />

                <button id="btn-signup" type="submit" className="login-button">SIGN UP</button>
                <button id="btn-back-to-login" type="button" className="login-back" onClick={onBack}>← BACK TO LOG IN</button>
            </form>
        </div>
    );
}

function Login({ onLoginSuccess, onBack }) {
    const [idNumber, setIdNumber] = useState("");
    const [password, setPassword] = useState("");
    const [activeField, setActiveField] = useState("id"); // field the keypad types into
    const [signingUp, setSigningUp] = useState(false);

    const finish = (user) => {
        save("user", user);
        onLoginSuccess();
    };

    const handleStudentLogin = async (e) => {
        e.preventDefault();

        try {
            const account = await verifyLogin(idNumber, password);
            if (!account) {
                alert("Invalid student number or password");
                return;
            }
            finish({ type: "CTU Student", id: idNumber.trim(), name: account.name });
        } catch (err) {
            alert(err.message);
        }
    };

    if (signingUp) return <SignUp onSignedUp={finish} onBack={() => setSigningUp(false)} />;

    return (
        <div className="login-container">

            {/* CTU Student & Staff */}
            <form className="login-panel" onSubmit={handleStudentLogin}>
                <div className="login-header">
                    <div className="cap-icon"><img src={gradIcon} alt="" className="ico" /></div>
                    <h2>CTU Student & Staff</h2>
                    <p>
                        Scan your ID on the card reader or
                        enter your student number and password below:
                    </p>
                </div>

                <label>
                    Student Number
                    <input id="input-student-number" type="text" inputMode="numeric" autoComplete="username" required onFocus={() => setActiveField("id")} value={idNumber} onChange={(e) => setIdNumber(e.target.value.replace(/\D/g, ""))} />
                </label>

                <label>
                    Password
                    <input id="input-password" type="password" autoComplete="current-password" required onFocus={() => setActiveField("password")} value={password} onChange={(e) => setPassword(e.target.value)} />
                </label>

                <Keypad setValue={activeField === "id" ? setIdNumber : setPassword} />

                <button id="btn-login" type="submit" className="login-button">LOG IN</button>
                <button id="btn-go-signup" type="button" className="login-back" onClick={() => setSigningUp(true)}>NEW HERE? SIGN UP</button>
                <button id="btn-back-home" type="button" className="login-back" onClick={onBack}>← BACK</button>
            </form>

        </div>
    );
}

export default Login;

import { useState } from "react";
import "./login.css";
import { save, loadUsers, hashPassword, signUp } from "./storage.js";
import gradIcon from "../assets/figma/icons/icons8-graduation-50.png";


// One numeric keypad bound to a value setter
function Keypad({ setValue }) {
    const add = (n) => setValue((prev) => prev + n);

    return (
        <div className="keypad">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
                <button key={number} type="button" onClick={() => add(String(number))}>
                    {number}
                </button>
            ))}

            <button type="button" onClick={() => setValue("")}>Clear</button>
            <button type="button" onClick={() => add("0")}>0</button>
            <button type="button" onClick={() => setValue((prev) => prev.slice(0, -1))}>⌫</button>
        </div>
    );
}

function SignUp({ onSignedUp, onBack }) {
    const [form, setForm] = useState({ id: "", name: "", password: "", confirm: "" });
    const field = (key) => ({
        value: form[key],
        onChange: (e) => setForm({ ...form, [key]: e.target.value }),
        required: true,
    });

    const handleSignUp = async (e) => {
        e.preventDefault();
        try {
            const error = await signUp(form);
            if (error) alert(error);
            else onSignedUp({ type: "CTU Student", id: form.id.trim(), name: form.name.trim() });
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

                <label>Student/Staff ID Number<input inputMode="numeric" autoComplete="username" {...field("id")} /></label>
                <label>Name<input autoComplete="name" {...field("name")} /></label>
                <label>Password<input type="password" autoComplete="new-password" {...field("password")} /></label>
                <label>Confirm Password<input type="password" autoComplete="new-password" {...field("confirm")} /></label>

                <button type="submit" className="login-button">SIGN UP</button>
                <button type="button" className="login-back" onClick={onBack}>← BACK TO LOG IN</button>
            </form>
        </div>
    );
}

function Login({ onLoginSuccess, onBack }) {
    const [idNumber, setIdNumber] = useState("");
    const [password, setPassword] = useState("");
    const [signingUp, setSigningUp] = useState(false);

    const finish = (user) => {
        save("user", user);
        onLoginSuccess();
    };

    const handleStudentLogin = async (e) => {
        e.preventDefault();

        if (!idNumber.trim()) {
            alert("Please enter your Student/Staff ID Number.");
            return;
        }
        // Unregistered IDs keep the original ID-only login; registered ones must match their password.
        const account = loadUsers()[idNumber];
        try {
            if (account && (await hashPassword(password, account.salt)) !== account.hash) {
                alert("Wrong password for this ID Number.");
                return;
            }
        } catch (err) {
            alert(err.message);
            return;
        }
        finish({ type: "CTU Student", id: idNumber, name: account?.name ?? "" });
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
                        enter your ID number manually below:
                    </p>
                </div>

                <label>Student/Staff ID Number</label>
                <input type="text" value={idNumber} readOnly />

                <Keypad setValue={setIdNumber} />

                <label>
                    Password (only if you signed up)
                    <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </label>

                <button type="submit" className="login-button">LOG IN</button>
                <button type="button" className="login-back" onClick={() => setSigningUp(true)}>NEW HERE? SIGN UP</button>
                <button type="button" className="login-back" onClick={onBack}>← BACK</button>
            </form>

        </div>
    );
}

export default Login;

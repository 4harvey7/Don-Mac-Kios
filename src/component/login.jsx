import { useState } from "react";
import "./login.css";
import { save } from "./storage.js";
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

function Login({ onLoginSuccess, onBack }) {
    const [idNumber, setIdNumber] = useState("");

    const finish = (user) => {
        save("user", user);
        sessionStorage.setItem("userID", user.id); // kept for existing consumers
        onLoginSuccess();
    };

    const handleStudentLogin = (e) => {
        e.preventDefault();

        if (!idNumber.trim()) {
            alert("Please enter your Student/Staff ID Number.");
            return;
        }
        finish({ type: "CTU Student", id: idNumber, name: "" });
    };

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

                <button type="submit" className="login-button">LOG IN</button>
                <button type="button" className="login-back" onClick={onBack}>← BACK</button>
            </form>

        </div>
    );
}

export default Login;

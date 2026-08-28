import React, { useState, useContext } from "react";
import axios from "axios";
import "./CancelDeletionLogin.css";
import { StoreContext } from "../../context/StoreContext";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";


const CancelDeletionLogin = () => {
    const { url, setToken, showToast } = useContext(StoreContext);
    const navigate = useNavigate();

    const [data, setData] = useState({
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showDialog, setShowDialog] = useState(false);

    const onLogin = async (event) => {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            const loginUrl = `${url}/api/user/login`;
            const response = await axios.post(loginUrl, data);

            if (response.data.success) {
                const token = response.data.token;
                setToken(token);
                localStorage.setItem("token", token);

                // Backend already cancels requestDelete on login
                toast.success("Deletion request cancelled.");
                setShowDialog(true);

            } else {
                setError(response.data.message || "Login failed. Please try again.");
            }
        } catch (err) {
            setError("Unable to log in. Please check your credentials and try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleDialogClose = () => {
        setShowDialog(false);
        // Optional: redirect user after cancel
        // window.location.href = "/";
        navigate("/");
    };

    return (
        <div className="cancel-login-container">
            <div className="cancel-login-card">
                <h1 className="cancel-login-title">Login to Cancel Account Deletion</h1>
                <p className="cancel-login-description">
                    Your account has a pending deletion request.
                    Please log in again with your email and password to confirm that you want to
                    keep your account.
                    Once you successfully log in, the deletion request will be cancelled automatically.
                </p>

                <form onSubmit={onLogin} className="cancel-login-form">
                    <div className="form-group">
                        <label htmlFor="login-email">Email</label>
                        <input
                            id="login-email"
                            type="email"
                            placeholder="Enter your email"
                            value={data.email}
                            onChange={(e) => setData({ ...data, email: e.target.value })}
                            required
                            className="input-field"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="login-password">Password</label>
                        <input
                            id="login-password"
                            type="password"
                            placeholder="Enter your password"
                            value={data.password}
                            onChange={(e) => setData({ ...data, password: e.target.value })}
                            required
                            className="input-field"
                        />
                    </div>

                    {error && <p className="msg error">{error}</p>}

                    <button
                        type="submit"
                        className="login-btn"
                        disabled={loading}
                    >
                        {loading ? "Logging in..." : "Login & Cancel Deletion"}
                    </button>
                </form>
            </div>

            {/* Popup Dialog */}
            {showDialog && (
                <div className="dialog-overlay">
                    <div className="dialog-box">
                        <h2>Deletion Request Cancelled</h2>
                        <p>
                            You have successfully logged in.
                            Your account deletion request has been cancelled, and your account remains active.
                        </p>
                        <button className="dialog-btn" onClick={handleDialogClose}>
                            OK
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CancelDeletionLogin;

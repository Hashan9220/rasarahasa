import React, { useState, useContext } from "react";
import axios from "axios";
import "./AccountDeletion.css";
import { StoreContext } from "../../../context/StoreContext.jsx";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const AccountDeletion = () => {
  const { url, userData, token, setToken, showToast } = useContext(StoreContext);

  const [password, setPassword] = useState("");
  const [isVerified, setIsVerified] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const logOut = () => {
    localStorage.removeItem("token");
    setToken('');
    toast.success("Log out successfully.")
    navigate("/");

  }

  // Verify password by calling the login endpoint with (email + password)
  const handleVerifyPassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setVerifying(true);

    try {
      const loginUrl = `${url}/api/user/login`;

      const response = await axios.post(loginUrl, {
        email: userData.email,
        password,
      });

      if (response.data.success) {
        setIsVerified(true);
        setSuccess("Password verified successfully.");
      } else {
        setIsVerified(false);
        setError("Incorrect password.");
      }
    } catch (err) {
      setIsVerified(false);
      setError("Incorrect password.");
    } finally {
      setVerifying(false);
    }
  };

  const handleDeleteRequest = async () => {
    if (!isVerified) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete your account?\n\n" +
      "Your account will be deleted after 15 days of inactivity.\n" +
      "If you log in again within 15 days, the deletion request will be cancelled.\n" +
      "After 15 days, your data will be permanently deleted.\n\n" +
      "Continue?"
    );

    if (!confirmDelete) return;

    setDeleting(true);
    setError("");
    setSuccess("");

    try {
      const response = await axios.post(
        `${url}/api/user/request-account-deletion`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        setSuccess("Account deletion request submitted. Logging out...");
        toast.success("Account deletion request submitted");

        // log out user
        setTimeout(() => {
          logOut();
        }, 1500);
      } else {
        setError(response.data.message || "Failed to request account deletion.");
      }
    } catch (err) {
      setError("Server error while sending deletion request.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="delete-container">
      <div className="delete-card">
        <h1 className="delete-title">Delete My Account</h1>

        <p className="delete-description">
          You are requesting to delete your account.
          After submitting, your account will be permanently deleted after
          <strong> 15 days of no login activity</strong>.
          If you log in again within those 15 days, the request will be cancelled.
        </p>

        <div className="info-box">
          <h3>Account Information</h3>
          <p><strong>Name:</strong> {userData?.name}</p>
          <p><strong>Email:</strong> {userData?.email}</p>
        </div>

        <div className="warning-box">
          <h3>Important Notice</h3>
          <ul>
            <li>Deletion becomes permanent after 15 days of inactivity.</li>
            <li>You cannot recover your data after permanent deletion.</li>
            <li>To continue, verify your password below.</li>
          </ul>
        </div>

        <form onSubmit={handleVerifyPassword} className="verify-form">
          <label>Password</label>
          <input
            type="password"
            className="input-field"
            placeholder="Enter your account password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            className="verify-btn"
            disabled={verifying || isVerified}
          >
            {verifying ? "Verifying..." : isVerified ? "Verified" : "Verify Password"}
          </button>
        </form>

        {error && <p className="msg error">{error}</p>}
        {success && <p className="msg success">{success}</p>}

        <div className="delete-action">
          <button
            className={`delete-btn ${isVerified ? "active" : "disabled"}`}
            disabled={!isVerified || deleting}
            onClick={handleDeleteRequest}
          >
            {deleting ? "Processing..." : "Delete My Account"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AccountDeletion;

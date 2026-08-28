import React, { useState, useContext } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import './PasswordReset.css'
import { StoreContext } from "../../context/StoreContext";
import { t } from "i18next";


const ResetViaEmail = ({ resetPass, setUpdateMode, setResetPass }) => {
  const [email, setEmail] = useState("");
  const { url } = useContext(StoreContext)

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${url}/api/auth/forgot-password`, { email });
      if (res.data.success) {
        toast.success("Password reset link sent to your email!");
        setUpdateMode("");
      } else {
        toast.error(res.data.message);
      }
    } catch (err) {
      toast.error("Something went wrong!");
      console.log(err);
      
    }
  };

  return (
    <div className="reset-email">
      <h2 className="title">{t("resetViaEmail")}</h2>
      <p className="subtitle">
        {t("passwordResetInstruction")}
      </p>

      <form onSubmit={handleSubmit} className="reset-form">
        <div className="input-group">
          <input
            type="email"
            placeholder=" "
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <label>{t("emailAddress")}</label>
        </div>

        <button type="submit" className="submit-btn">
          {/* {Send Reset Link} */}OK
        </button>
      </form>
      { resetPass &&
        <p className="back-link" onClick={() => {
         
          setResetPass(false)

        }}>
          ← {t("backToOptions")}
        </p>}
    </div>
  );
};

export default ResetViaEmail;

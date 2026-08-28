import React, { useState } from "react";
import assets from "../../src/assets/assets.js"

const PortOneKcp = ({ orderData, checked }) => {
    const [status, setStatus] = useState("idle");
    const [message, setMessage] = useState("");

    const handlePayment = () => {
        const { IMP } = window;
        IMP.init("imp42784852"); 

        const merchantUid = "order_" + new Date().getTime();
        
        IMP.request_pay(
            {
                pg: "kcp", // or "kcp.A010000000"
                pay_method: "card",
                merchant_uid: merchantUid,
                name: "NHN KCP Payment",
                amount: 1000,
                buyer_email: "test@example.com",
                buyer_name: "Test Customer",
                buyer_tel: "01012345678",
                m_redirect_url: `${window.location.origin}/portone-result`,
            },
            async function (rsp) {
                console.log("Raw response from PortOne:", rsp);

                // --- Case 1: User completed payment (success) ---
                if (rsp.success) {
                    setStatus("pending");
                    setMessage("⏳ Payment success on client — verifying...");

                    try {
                        const verifyRes = await fetch("http://localhost:8080/api/payment/complete", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ paymentId: rsp.imp_uid }),
                        });
                        const data = await verifyRes.json();

                        if (data.status === "PAID") {
                            setStatus("success");
                            setMessage("✅ Payment verified successfully!");
                        } else {
                            setStatus("invalid");
                            setMessage("⚠️ Payment verification failed on server!");
                        }
                    } catch (err) {
                        console.error(err);
                        setStatus("error");
                        setMessage("🚫 Could not verify payment with server.");
                    }
                }

                // --- Case 2: User canceled the payment ---
                else if (rsp.error_code === "F1001" || rsp.error_msg.includes("취소")) {
                    setStatus("cancelled");
                    setMessage("🚫 Payment cancelled by user.");
                }

                // --- Case 3: Invalid input / network error / PG rejection ---
                else if (rsp.error_code || rsp.error_msg) {
                    setStatus("failed");
                    setMessage(`❌ Payment failed: ${rsp.error_msg}`);
                }

                // --- Case 4: Unknown response (should not happen) ---
                else {
                    setStatus("unknown");
                    setMessage("❓ Unknown payment state. Check console for details.");
                }
            }
        );
    };

    return (
        <div style={{ textAlign: "center", marginTop: "50px" }}>
            <button
                onClick={handlePayment}
                style={{
                    background: "#111827",
                    color: "#fff",
                    borderRadius: "8px",
                    padding: "10px 20px",
                    border: "none",
                    cursor: "pointer",
                }}
            >
                Test Payment
            </button>
            <div onClick className="img-warper"><img src={assets.card_pay} alt="icons" /></div><p>{t("payWithCard")}</p> <img className={`checkbox ${checked === 2 ? "checked" : ""}`} src={assets.checkbox} alt="" />

            <div style={{ marginTop: "20px", fontSize: "18px" }}>
                {status !== "idle" && <p>{message}</p>}

                {status === "success" && <p style={{ color: "#22c55e" }}>✔ Success!</p>}
                {status === "cancelled" && <p style={{ color: "#f97316" }}>🚫 Cancelled!</p>}
                {status === "failed" && <p style={{ color: "#ef4444" }}>❌ Failed!</p>}
                {status === "invalid" && <p style={{ color: "#eab308" }}>⚠ Invalid Verification!</p>}
                {status === "error" && <p style={{ color: "#dc2626" }}>⚠ Network/Server Error!</p>}
            </div>
        </div>
    );
};

export default PortOneKcp;


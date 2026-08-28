import { useContext, useState } from "react";
import "./PC.css";
import { StoreContext } from "../../../../context/StoreContext";

export default function DC({ setIsSuccess, setShowDC, amount, buyer_name, buyer_email, buyer_tel }) {
    const [form, setForm] = useState({
        card_number: "",
        expiry: "",
        birth: "",
        pwd_2digit: "",
        cvc: "",
    });
    const { url } = useContext(StoreContext);

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const FIXED_AMOUNT = amount;
    function handleCardNumber(value, index) {
        const onlyDigits = value.replace(/\D/g, "").slice(0, 4);

        // Get current card number parts
        const currentNumber = form.card_number.padEnd(16, " ");
        const parts = currentNumber.match(/.{1,4}/g) || ["", "", "", ""];

        // Update the specific part
        parts[index] = onlyDigits.padEnd(4, " ");

        // Join and trim
        const newCardNumber = parts.join("").trim();
        setForm((prev) => ({ ...prev, card_number: newCardNumber }));

        // Auto-focus next input if 4 digits entered
        if (onlyDigits.length === 4 && index < 3) {
            const nextInput = document.querySelector(`input[data-card-index="${index + 1}"]`);
            if (nextInput) nextInput.focus();
        }
    }

    function handleExpiry(value, type) {
        const onlyDigits = value.replace(/\D/g, "");
        const current = form.expiry.replace(/\D/g, "");
        let yy = current.slice(0, 2);
        let mm = current.slice(2, 4);

        if (type === "yy") {
            yy = onlyDigits.slice(0, 2);
        } else {
            mm = onlyDigits.slice(0, 2);
        }

        setForm((prev) => ({ ...prev, expiry: yy + mm }));
    }

    function handleCVC(value) {
        const onlyDigits = value.replace(/\D/g, "").slice(0, 3);
        setForm((prev) => ({ ...prev, cvc: onlyDigits }));
    }

    function handleBirth(value) {
        const onlyDigits = value.replace(/\D/g, "").slice(0, 6);
        setForm((prev) => ({ ...prev, birth: onlyDigits }));
    }

    function handlePwd(value) {
        const onlyDigits = value.replace(/\D/g, "").slice(0, 2);
        setForm((prev) => ({ ...prev, pwd_2digit: onlyDigits }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true);
        setResult(null);

        try {
            const payload = {
                amount: FIXED_AMOUNT,
                merchant_uid: `order_${Date.now()}`,
                card_number: form.card_number,
                expiry: "20" + form.expiry,
                birth: form.birth,
                pwd_2digit: form.pwd_2digit,
                cvc: form.cvc,
                buyer_name: buyer_name,
                buyer_email: buyer_email,
                buyer_tel: buyer_tel,
                saveBilling: false,
                customer_uid: "",
                pg: "kcp",
            };

            const res = await fetch(`${url}/api/payments/non-auth`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            setResult(data);
            if (data.ok) {
                setIsSuccess(true);
            }
        } catch (err) {
            setResult({ ok: false, message: err.message });
        } finally {
            setLoading(false);
        }
    }

    const cardParts = form.card_number.padEnd(16, " ").match(/.{1,4}/g) || ["", "", "", ""];

    const expiryYY = form.expiry.slice(0, 2);
    const expiryMM = form.expiry.slice(2, 4);

    return (
        <div className="payment-container">
            <div onClick={() => setShowDC(false)} className="close-dc-card">
                <h1>X</h1>
            </div>
            <div className="payment-card">

                <div className="price-section">
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "start" }}>
                        <div className="price-label">Total Amount</div>
                        <div className="price-amount">₩{FIXED_AMOUNT.toLocaleString()}</div>
                    </div>

                    <div className="security-badge">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                            <path
                                d="M12 2L4 6v6c0 5.5 3.8 10.7 8 12 4.2-1.3 8-6.5 8-12V6l-8-4z"
                                fill="currentColor"
                            />
                            <path
                                d="M10 12l2 2 4-4"
                                stroke="white"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                        <span>Your payment is fully protected</span>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-section">
                        <label className="field-label">Card Number</label>
                        <div className="hint">Enter 16-digit card number</div>
                        <div className="card-number-grid">
                            <input
                                type="text"
                                className="card-digit-input"
                                data-card-index="0"
                                value={cardParts[0].trim()}
                                onChange={(e) => handleCardNumber(e.target.value, 0)}
                                placeholder="0000"
                                maxLength="4"
                            />
                            <input
                                type="password"
                                className="card-digit-input masked"
                                data-card-index="1"
                                value={cardParts[1].trim()}
                                onChange={(e) => handleCardNumber(e.target.value, 1)}
                                placeholder="••••"
                                maxLength="4"
                            />
                            <input
                                type="password"
                                className="card-digit-input masked"
                                data-card-index="2"
                                value={cardParts[2].trim()}
                                onChange={(e) => handleCardNumber(e.target.value, 2)}
                                placeholder="••••"
                                maxLength="4"
                            />
                            <input
                                type="text"
                                className="card-digit-input"
                                data-card-index="3"
                                value={cardParts[3].trim()}
                                onChange={(e) => handleCardNumber(e.target.value, 3)}
                                placeholder="0000"
                                maxLength="4"
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-section">
                            <label className="field-label">Expiry Date</label>
                            <div className="hint">YY / MM format</div>
                            <div className="expiry-grid">
                                <input
                                    type="text"
                                    className="card-digit-input"
                                    value={expiryYY}
                                    onChange={(e) => handleExpiry(e.target.value, "yy")}
                                    placeholder="YY"
                                    maxLength="2"
                                />
                                <span className="separator">/</span>
                                <input
                                    type="text"
                                    className="card-digit-input"
                                    value={expiryMM}
                                    onChange={(e) => handleExpiry(e.target.value, "mm")}
                                    placeholder="MM"
                                    maxLength="2"
                                />
                            </div>
                        </div>

                        <div className="form-section">
                            <label className="field-label">CVC</label>
                            <div className="hint">3-digit code</div>
                            <input
                                type="password"
                                className="card-digit-input cvc-input"
                                value={form.cvc}
                                onChange={(e) => handleCVC(e.target.value)}
                                placeholder="•••"
                                maxLength="3"
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-section">
                            <label className="field-label">Date of Birth</label>
                            <div className="hint">YYMMDD (e.g., 880101)</div>
                            <input
                                type="text"
                                className="standard-input"
                                value={form.birth}
                                onChange={(e) => handleBirth(e.target.value)}
                                placeholder="880101"
                                maxLength="6"
                            />
                        </div>

                        <div className="form-section">
                            <label className="field-label">Card Password</label>
                            <div className="hint">First 2 digits</div>
                            <input
                                type="password"
                                className="standard-input"
                                value={form.pwd_2digit}
                                onChange={(e) => handlePwd(e.target.value)}
                                placeholder="••"
                                maxLength="2"
                            />
                        </div>
                    </div>

                    <button type="submit" className="submit-button" disabled={loading}>
                        {loading ? "Processing Payment..." : "Pay Now"}
                    </button>
                </form>
            </div>

            {result && (
                <div className="result-modal">
                    <div className="result-content">
                        <div className={`result-icon ${result.ok ? "success" : "error"}`}>
                            {result.ok ? (
                                <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                                    <path d="M8 12l3 3 5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            ) : (
                                <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                                    <path d="M15 9l-6 6M9 9l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                </svg>
                            )}
                        </div>
                        <h2 className="result-title">
                            {result.ok ? "Payment Successful!" : "Payment Failed"}
                        </h2>
                        <p className="result-message">
                            {result.message || "Please check the details below"}
                        </p>
                        <div className="result-details">
                            <pre>{JSON.stringify(result, null, 2)}</pre>
                        </div>
                        <button className="close-button" onClick={() => setResult(null)}>
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
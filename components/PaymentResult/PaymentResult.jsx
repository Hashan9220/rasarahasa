import React, { useMemo, useState, useEffect, useContext, use } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./PaymentResult.css";
import { StoreContext } from "../../context/StoreContext";
import axios from "axios";

function normalizeQuery(search) {
  const params = new URLSearchParams(search);
  const result = {};
  params.forEach((value, key) => {
    result[key] = value;
  });
  return result;
}

function toBoolean(flag) {
  const normalized = String(flag || "").toLowerCase();
  return (
    normalized === "true" ||
    normalized === "1" ||
    normalized === "success" ||
    normalized === "y"
  );
}

export default function PaymentResult() {
  const location = useLocation();
  const { url, userData, setCartItems, orderInfo, setOrderInfo } = useContext(StoreContext);
  const userID = userData._id;
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  // new states for backend verification
  const [verifying, setVerifying] = useState(true);
  const [verifyResult, setVerifyResult] = useState(null); // "PAID" | "FAILED" | "ERROR" | null
  const [verifyMessage, setVerifyMessage] = useState("");

  const query = useMemo(() => normalizeQuery(location.search), [location.search]);

  const impUid = query.paymentId || query.paymentID;
  const merchantUid = query.merchant_uid;
  const isSuccess = toBoolean(query.imp_success);
  const headline = isSuccess ? "Payment completed" : "Payment failed";
  const statusLabel = isSuccess ? "Payment Success" : "Payment Failed";
  const [description, setDescription] = useState(isSuccess
    ? query.success_msg || "Your payment has been processed successfully."
    : query.error_msg ||
    "The payment was cancelled or failed. Please try the request again.")

  const detailRows = useMemo(() => {
    const preferredOrder = [
      "imp_uid",
      "merchant_uid",
      "imp_success",
      "error_msg",
    ];

    const ordered = preferredOrder
      .filter((key) => query[key])
      .map((key) => ({ key, value: query[key] }));

    const remaining = Object.entries(query)
      .filter(([key]) => !preferredOrder.includes(key))
      .sort(([a], [b]) => a.localeCompare(b));

    return [
      ...ordered,
      ...remaining.map(([key, value]) => ({ key, value })),
    ];
  }, [query]);
  // useEffect(() => {
  //   console.log(orderInfo)
  //   const storedOrderInfo = localStorage.getItem('orderInfo');
  //   console.log(storedOrderInfo);

  // }, [orderInfo, localStorage.getItem('orderInfo')]);

  function encodeRedirectUrl(data) {
    const base = "/payment/success?";
    const params = [];

    if (data.status === "PAID") {
      params.push("status=PAID");
      params.push("imp_success=true");
      params.push(
        "message=" + encodeURIComponent("Your payment has been processed successfully.")
      );
    }

    if (data.receipt) {
      const encodedReceipt = encodeURIComponent(data.receipt);
      params.push("receipt=" + encodedReceipt);
    }
    return base + params.join("&");
  }

  // 🔥 VERIFY WITH BACKEND AFTER REDIRECT
  useEffect(() => {
    // only try to verify if we actually got an imp_uid from PortOne
    if (!impUid) return;
    if (!userID) return;

    // you can pull this from env
    const API_BASE =
      import.meta.env.VITE_API_URL || url;

    async function verifyPayment() {
      try {
        // 2) call YOUR backend to verify & create order
        const verifyRes = await axios.post(
          `${url}/api/payment/complete`,
          {
            paymentId: impUid || query.imp_uid,
            userId: userData._id,

            info: JSON.parse(localStorage.getItem('orderInfo')) || orderInfo
          },
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );
        if (verifyRes.data?.success && verifyRes.data?.status === "PAID") {

          // Backend already created order and cleared cart;
          // just refresh client cart & redirect.\
          setCartItems([]);
          // redirect to your success/track page
          const SuccessUrl = encodeRedirectUrl({
            status: verifyRes.data?.status,
            receipt: verifyRes.data?.receipt,
            paymentId: verifyRes.data.order?.paymentId,
          });

          window.open("https://www.rasarahasa.com" + SuccessUrl);
        } else {
          window.open("https://www.rasarahasa.com" + `/payment/fail?status=NOT%20PAID&imp_success=false&message=Your%20payment%20has%20been%20failed.`);
        }
      } catch (error) {
        console.error("Verification error:", error);
        setDescription(error.response.data.message)
        window.open("https://www.rasarahasa.com" + `/payment/fail?status=NOT%20PAID&imp_success=false&message=${error.response.data.message}`);
      }
    }

    verifyPayment();
  }, [userID, impUid]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      setCopied(false);
    }
  };

  return (
    <div className="payment-result">
      <div className="payment-card">
        <header className="payment-header">
          {/* <span
            className={`payment-status ${isSuccess ? "payment-status--ok" : "payment-status--bad"
              }`}
          >
            {statusLabel}
          </span> */}
          {/* <h1 className="payment-title">{headline}</h1>
          <p className="payment-description">{description}</p> */}
          {/* <div className="payment-meta">
            {impUid ? <span>Transaction ID: {impUid}</span> : null}
            {merchantUid ? <span>Order: {merchantUid}</span> : null}
          </div> */}

          {/* 👇 extra info from backend */}
          {impUid ? (
            <div className="payment-verification">
              {verifying ? (
                <h1 className="payment-title">Verifying payment with server...</h1>
              ) : verifyResult ? (
                <p>
                  Server status:{" "}
                  <strong>
                    {verifyResult === "PAID"
                      ? "PAID ✅"
                      : verifyResult === "FAILED"
                        ? "FAILED ❌"
                        : "ERROR ❌"}
                  </strong>
                  {verifyMessage ? ` — ${verifyMessage}` : null}
                </p>
              ) : null}
            </div>
          ) : null}
        </header>

        {/* {detailRows.length > 0 ? (
          <section className="payment-details">
            <h2 className="payment-details-title">Returned parameters</h2>
            <dl className="payment-details-list">
              {detailRows.map(({ key, value }) => (
                <div className="payment-details-row" key={key}>
                  <dt>{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null} */}

        <footer className="payment-actions">
          <button type="button" onClick={() => navigate("/")}>
            Back to home
          </button>
          <button type="button" onClick={handleCopyUrl}>
            {copied ? "URL copied" : "Copy URL"}
          </button>
        </footer>
      </div>
    </div>
  );
}

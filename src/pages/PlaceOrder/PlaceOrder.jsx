import React, { useContext, useState, useEffect } from "react";
import "./PlaceOrder.css";
import { StoreContext } from "../../../context/StoreContext";
import * as PortOne from "@portone/browser-sdk/v2";
import { Link, useNavigate } from "react-router-dom";
import { assets } from "../../assets/assets";
import DiscountText from "../../../components/DiscountText/DiscountText";
import { useToast } from "../../../context/ToastContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslation } from "react-i18next";
import PaymentPage from "../../../components/KakaoPay/PaymentPage";
import { ChevronRight } from "lucide-react";
import { faUpDown } from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import { toast } from "react-toastify";
import DialogBox from "../../../components/DialogBox/DialogBox";

// our new helpers
import {
  buildOrderItems,
  validateOrderForm,
  getCashMessage,
  createOrderPayload,
  postOrder,
  initKakaoPayment,
  randomId,
} from "./placeOrderHelpers";
import DC from "./DC/DC";

const PlaceOrder = () => {
  const [checked, setChecked] = useState(-1);
  const { t } = useTranslation();
  const {
    getTotalCartAmount,
    token,
    food_list,
    activeAddress,
    cartItems,
    userData,
    loadUserData,
    getTotalDiscount,
    loadCartData,
    setCartItems,
    url,
  } = useContext(StoreContext);

  const navigate = useNavigate();
  const [totalAmount, amountBeforeDiscount, deliveryPrice] = getTotalCartAmount();
  const {orderInfo, setOrderInfo} = useContext(StoreContext);
  const [paymentUrl, setPaymentUrl] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const { showToast } = useToast();
  const [orderItems, setOrderItems] = useState([]);
  const [orderId, setOrderId] = useState("");
  const [paymentStatus, setPaymentStatus] = useState({ status: "IDLE" });
  const [tid, setTid] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [orderState, setOrderState] = useState("SUBMITTED");
  const [showDC, setShowDC] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [afterRedirectUrl, setAfterRedirectUrl] = useState("/track");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("Loading Please wait ...");

  // NEW: backend payment preview data (from /api/payment/start)
  const [backendPreview, setBackendPreview] = useState({
    amount: 0,
    discount: 0,
    deliveryCharge: 0,
    cartData: {},
  });
  const [previewLoading, setPreviewLoading] = useState(false);

  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    address: "",
    phone: "",
  });

  function encodeRedirectUrl(data) {
    const base = "/portone/complete?";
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

  //updating the order info state from local storage
useEffect(() => {
  localStorage.setItem('orderInfo', JSON.stringify(data));
  setOrderInfo(data);
}, [data]);


  // load user address if not loaded
  useEffect(() => {
    if (!userData || Object.keys(userData).length === 0) {
      const savedData = localStorage.getItem("userInfo");
      if (savedData) {
        const parsed = JSON.parse(savedData);
        const addrList = parsed.address || [];
        const activeIdx = addrList.findIndex((obj) => obj.active === true);
        const mainAddr = activeIdx >= 0 ? addrList[activeIdx].address : "";
        setData((prev) => ({
          ...prev,
          address: mainAddr,
          userId: parsed._id,
          email: parsed.email || "",
        }));
      } else {
        loadUserData(token);
      }
    }
  }, [userData, loadUserData, token]);

  // keep activeAddress in sync
  useEffect(() => {
    setData((prev) => ({
      ...prev,
      address: activeAddress || prev.address,
      userId: userData?._id,
    }));
  }, [activeAddress, userData?._id]);

  // build order items whenever cart or food list changes (for UI / cash flow)
  useEffect(() => {
    const items = buildOrderItems(food_list, cartItems);
    setOrderItems(items);
  }, [cartItems, food_list]);

  // NEW: fetch backend preview (amount, discount, deliveryCharge, cartData)
  useEffect(() => {
    const fetchPreview = async () => {
      if (!userData?._id) return;

      // check if cart has any quantity > 0
      const hasItems =
        cartItems && Object.values(cartItems).some((qty) => Number(qty) > 0);
      if (!hasItems) {
        setBackendPreview({
          amount: 0,
          discount: 0,
          deliveryCharge: 0,
          cartData: {},
        });
        return;
      }

      try {
        setPreviewLoading(true);
        const res = await axios.post(
          `${url}/api/payment/start`,
          {
            userId: userData._id,
            info: {}, // info not used here; real info will be sent on /complete
          },
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (res.data?.success) {
          setBackendPreview({
            amount: Number(res.data.amount) || 0,
            discount: Number(res.data.discount) || 0,
            deliveryCharge: Number(res.data.deliveryCharge) || 0,
            cartData: res.data.cartData || {},
          });
        } else {
          toast.error(
            res.data?.message || "Failed to fetch payment preview from server."
          );
        }
      } catch (err) {
        console.error("[PlaceOrder] /api/payment/start error:", err);
        toast.error("Unable to load payment preview from server.");
      } finally {
        setPreviewLoading(false);
      }
    };

    fetchPreview();
  }, [userData?._id, cartItems, url]);

  const onChangeHandler = (event) => {
    const { name, value } = event.target;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  // MAIN order placement (for CASH ONLY – do not touch server-side card flow)
  const placeOrder = async () => {
    // this expects validation done outside
    let messageData = {};
    if (paymentMethod === "Pay in Cash") {
      messageData = getCashMessage();
    }

    const orderData = {
      userId: userData._id,
      info: data,
      items: orderItems,
      deliveryCharge: deliveryPrice,
      paymentMethod: paymentMethod,
      amount: totalAmount + deliveryPrice,
      message: messageData,
      payment: paymentMethod === "Pay in Cash" ? false : true,
    };
    const response = await postOrder({ url, token, orderData });

    if (response.success) {
      setOrderId(response.orderId);
      toast.success("Order placed successfully.");
      setOrderState("SUBMITTED");
      loadCartData(token);
      setCartItems([]);
      // window.open("https://www.rasarahasa.com" + afterRedirectUrl);
    } else {
      toast.error(response.message || "Something went wrong.");
    }
  };

  // Helper: choose which totals to display (prefer backend preview)
  const computeDisplayTotals = () => {
    const backendAmount = backendPreview.amount;
    const backendDiscount = backendPreview.discount;
    const backendDelivery = backendPreview.deliveryCharge;

    if (backendAmount > 0) {
      // Reconstruct subtotal before discount:
      // amount = subtotalBeforeDiscount - discount + deliveryCharge
      const subtotalBeforeDiscount =
        backendAmount - backendDelivery + backendDiscount;

      return {
        total: subtotalBeforeDiscount,
        discount: backendDiscount,
        delivery: backendDelivery,
        final: backendAmount,
      };
    }

    // Fallback to old frontend-only values
    const discountFromContext =
      totalAmount === 0 || getTotalDiscount() === 0
        ? 0
        : getTotalDiscount();

    return {
      total: amountBeforeDiscount,
      discount: discountFromContext,
      delivery: deliveryPrice,
      final: totalAmount + deliveryPrice,
    };
  };

  const displayTotals = computeDisplayTotals();

  //paying via credit and debit card (NEW: uses backendPreview.amount and calls /payment/complete with user info)
  const handlePaymentv2 = async (event) => {
    event.preventDefault();
    try {
      const hasItems =
        cartItems && Object.values(cartItems).some((qty) => Number(qty) > 0);
      if (!hasItems) {
        toast.error("Your cart is empty.");
        return;
      }

      if (!backendPreview.amount || backendPreview.amount <= 0) {
        toast.error("Unable to determine payment amount from server.");
        return;
      }

      setPaymentStatus({ status: "PENDING" });
      setLoading(true);
      setMessage("Redirecting to payment page...");

      const paymentId = randomId();

      // 1) request payment from PortOne using backend-calculated amount
      const totalAmountToPay = backendPreview.amount;

      const payment = await PortOne.requestPayment({
        storeId: "store-3d2554fa-1daf-4000-8aae-e4adc5b7c75a",
        channelKey: "channel-key-2472e7d7-d5e4-4943-9db2-a22a4816a5e1",
        paymentId,
        orderName: `${orderItems[0]?.name || "Item"}${orderItems.length > 1 ? " + more items" : ""
          }`,
        totalAmount: Number(totalAmountToPay),
        currency: "KRW",
        payMethod: "CARD",
        buyer_email: data.email,
        buyer_name: `${data.firstName} ${data.lastName}`,
        buyer_tel: data.phone,
        redirectUrl: `${window.location.origin}/portone/complete`,
      });

      // if PortOne returned an error
      if (payment.code !== undefined) {
        console.log("[front] PortOne payment failed:", payment);
        setPaymentStatus({ status: "FAILED", message: payment.message });
        setLoading(false);
        toast.error(`Payment failed: ${payment.message}`);
        return;
      }

      // 2) call YOUR backend to verify & create order
      const verifyRes = await axios.post(
        `${url}/api/payment/complete`,
        {
          paymentId: payment.paymentId || paymentId,
          userId: userData._id,
          info: {
            phone: data.phone,
            firstName: data.firstName,
            lastName: data.lastName,
            email: data.email,
            address: activeAddress || data.address,
          },
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (verifyRes.data?.success && verifyRes.data?.status === "PAID") {
        setPaymentStatus({ status: "SUCCESS" });
        toast.success("Payment successful ✅");

        const successUrl = verifyRes.data?.successURL || "/track";
        setAfterRedirectUrl(successUrl);

        // Backend already created order and cleared cart;
        // just refresh client cart & redirect.
        await loadCartData(token);
        setCartItems([]);
        setLoading(false);

        // redirect to your success/track page
        const SuccessUrl = encodeRedirectUrl({
          status: paymentInfo.status,
          receiptUrl: paymentInfo.receiptUrl,
        });

        window.open("https://www.rasarahasa.com" + successUrl);
      } else {
        setPaymentStatus({ status: "FAILED" });
        setLoading(false);
        toast.error("Payment verification failed ❌");
      }
    } catch (error) {
      console.error("[front] Payment error:", error);
      setPaymentStatus({ status: "FAILED", message: error.message });
      setLoading(false);
      toast.error("Payment process error ❌");
    }
  };

  // triggered by the button on the right panel
  // Step 1 : checking payment method --------------------------------
  const goPaymentMethod = async (event) => {
    event.preventDefault();
    const isValid = validateOrderForm(data, paymentMethod, orderItems);
    if (!isValid) return;

    if (paymentMethod === "Pay with Kakao Pay") {
      // await initKakaoPayment(url, setTid, setPaymentUrl);
      toast.info(t("payment_maintenance_message"));
    } else if (paymentMethod === "Pay with credit / debit Card") {
      // NEW: actually run card payment flow
      await handlePaymentv2(event);
    } else if (paymentMethod === "Pay in Cash") {
      await placeOrder();
    }
  };

  const paymentMethodHandler = (index, method) => {
    setPaymentMethod(method);
    setChecked(index);
    if (index === 3) {
      setIsOpen(true);
    }
  };

  useEffect(() => {
    if (isSuccess) {
      placeOrder();
    }
  }, [isSuccess]);

  return (
    <div>
      <form className="place-order">
        <div className="place-order-title">
          <h2 className="title-text">{t("orderConfirmation")}</h2>
          <p>{t("orderDetails")}</p>
        </div>

        {/* LEFT ordor info and selecting payment method. */}
        <div className="place-order-left">
          <div className="order-info-contact">
            <p data-aos="fade-right" className="title">
              {t("deliveryInformation")}
            </p>
            <p
              data-aos="fade-right"
              data-aos-delay="100"
              className="text-notice"
            >
              {t("deliveryUpdates")}
            </p>
            <div className="multi-fields">
              <input
                required
                data-aos="fade-right"
                data-aos-delay="200"
                type="text"
                name="firstName"
                onChange={onChangeHandler}
                value={data.firstName}
                placeholder="First Name"
              />
              <input
                required
                data-aos="fade-left"
                data-aos-delay="200"
                type="text"
                name="lastName"
                onChange={onChangeHandler}
                value={data.lastName}
                placeholder="Last Name"
              />
              <input
                type="text"
                required
                name="address"
                value={activeAddress}
                onChange={onChangeHandler}
                style={{ display: "none" }}
              />
            </div>

            <input
              required
              data-aos="fade-up"
              data-aos-delay="100"
              type="phone"
              name="phone"
              onChange={onChangeHandler}
              value={data.phone}
              placeholder="Phone Number"
            />
            <input
              required
              data-aos="fade-up"
              data-aos-delay="200"
              type="email"
              name="email"
              onChange={onChangeHandler}
              value={data.email}
              placeholder="Email Address"
            />

            <div className="active-address-this">
              <h4 data-aos="fade-right">
                {t("yourDefaultDeliveryAddress")} :
              </h4>

              {activeAddress ? (
                <div
                  data-aos="fade-down"
                  data-aos-delay="100"
                  className="active-address-box"
                >
                  <h4>{activeAddress}</h4>
                  <Link className="change-default-address" to="/Profile">
                    <u>{t("changeDefaultAddress")}</u>
                  </Link>
                </div>
              ) : (
                <div
                  data-aos="fade-down"
                  data-aos-delay="100"
                  className="active-address-box"
                >
                  <h4>{t("addressNotFound")}</h4>
                  <Link className="change-default-address" to="/Profile">
                    <u>{t("clickToAddAddress")}</u>
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="circle">
            <FontAwesomeIcon icon={faUpDown}></FontAwesomeIcon>
          </div>

          <div className="payment-method-container">
            <h3 data-aos="fade-right" data-aos-delay="100">
              {t("selectPaymentMethod")}
            </h3>
            <p data-aos="fade-right">{t("paymentInfoIsSafe")}</p>
            <hr
              style={{
                margin: "0",
                marginTop: "10px",
                marginBottom: "10px",
                height: "2px",
                backgroundColor: "#e2e2e2",
                border: "none",
              }}
            />
            <div data-aos="fade-right" className="payment-options-container">
              <div
                onClick={() =>
                  paymentMethodHandler(1, "Pay with credit / debit Card")
                }
                className={`payment-option-box ${checked === 1 ? "checked" : ""
                  }`}
              >
                <div className="img-warper">
                  <img src={assets.kakao_pay} alt="icons" />
                </div>
                <p>{t("payWithKakaoPay")}</p>
                <img
                  className={`checkbox ${checked === 1 ? "checked" : ""}`}
                  src={assets.checkbox}
                  alt="pay with kakao"
                />
              </div>

              <div
                onClick={() =>
                  paymentMethodHandler(2, "Pay with credit / debit Card")
                }
                className={`payment-option-box ${checked === 2 ? "checked" : ""
                  }`}
              >
                <div className="img-warper">
                  <img src={assets.card_pay} alt="icons" />
                </div>
                <p>{t("payWithCard")}</p>
                <img
                  className={`checkbox ${checked === 2 ? "checked" : ""}`}
                  src={assets.checkbox}
                  alt="pay with card"
                />
              </div>

              <div
                onClick={() => paymentMethodHandler(3, "Pay in Cash")}
                className={`payment-option-box ${checked === 3 ? "checked" : ""
                  }`}
              >
                <div className="img-warper">
                  <img src={assets.cash_pay} alt="icons" />
                </div>
                <p>{t("directBankTransfer")}</p>
                <img
                  className={`checkbox ${checked === 3 ? "checked" : ""}`}
                  src={assets.checkbox}
                  alt="direct bank transfer"
                />
              </div>
            </div>

            {paymentMethod === "Pay in Cash" && (
              <div className="bank-info">
                <img
                  src={assets.bank}
                  style={{ width: "100%", maxHeight: "200px", height: "auto" }}
                  alt="bank details, Account Number: 3521368540713, Account Name : WEERASURIYA"
                />
              </div>
            )}
          </div>
        </div>

        {/* RIGHT - QUICK view items and payment button */}
        <div className="place-order-right">
          {backendPreview.amount > 0 && (
            <div className="verified-badge" data-aos="fade-left" data-aos-delay="150">
              <div className="verified-icon">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>

              <div className="verified-text">
                <strong>Prices Verified</strong>
                <span>Fetched securely from server</span>
              </div>
            </div>
          )}
          <div className="order-final-container">
            <div className="cart-items-quick">
              <h2>{t("quickViewItems")}</h2>
              <p>{t("quickViewProcessing")}</p>
              <div className="quick-view-basket">
                {food_list.map((item) => {
                  if (cartItems[item._id] > 0) {
                    return (
                      <div key={item._id}>
                        <div className="quick-item-check">
                          <img src={item.image} alt="quick-image" />
                          <div className="quick-price">
                            <p>₩{item.price}</p>
                            <p>x{cartItems[item._id]}</p>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
            </div>

            <div
              data-aos="fade-left"
              data-aos-delay="100"
              className="cart-total-1"
            >
              <h2>{t("cartTotals")}</h2>
              <div>
                <hr />
                <div className="cart-total-details">
                  <p className="price-tag-text">{t("total")}</p>
                  <p className="bill-count">
                    ₩{displayTotals.total || 0}
                  </p>
                </div>
                <hr />
                <div className="cart-total-details">
                  <p className="price-tag-text">{t("discount")}</p>
                  <div className="bill-count">
                    {displayTotals.discount === 0 ? (
                      0
                    ) : (
                      <DiscountText
                        key={1}
                        price={displayTotals.total}
                        discount={displayTotals.discount}
                      />
                    )}
                  </div>
                </div>
                <hr />
                <div className="cart-total-details">
                  <p className="price-tag-text">{t("formDeliveryCharge")}</p>
                  <div className="bill-count">
                    {displayTotals.delivery === 0 ? (
                      <DiscountText key={2} price={3000} discount={3000} />
                    ) : (
                      displayTotals.delivery
                    )}
                  </div>
                </div>
                <hr />
                <div className="cart-total-details">
                  <p className="price-tag-text">{t("finalPrice")} :</p>
                  <b className="bill-count total">
                    ₩{displayTotals.final || 0}
                  </b>
                </div>
              </div>
              <div className="cart-order-btns">
                <button onClick={goPaymentMethod}>{t("makePayment")}</button>
              </div>
            </div>
          </div>
        </div>

        {orderState === "SUBMITTING" && (
          <div className="payment-progress-card"></div>
        )}

        {paymentUrl && (
          <div className="kakao-pay-window">
            <div className="kakao-close-btn" onClick={() => setPaymentUrl("")}>
              X
            </div>
            <PaymentPage paymentUrl={paymentUrl} tid={tid} />
          </div>
        )}

        {/* gift received card layout */}
        {displayTotals.final > 100000 && (
          <div
            data-aos="fade-right"
            className="delivery-charge-discount gift-card"
          >
            <h4>{t("upto100k")} + </h4>
            <h1>{t("freeGiftReceived")}</h1>
            <div
              style={{
                display: "flex",
                justifyContent: "start",
                alignItems: "center",
                gap: "5px",
                color: "#fff",
              }}
            >
              <p>{t("claimGiftInstruction")}</p>
              <ChevronRight className="icon" size={20} />
            </div>
            <img className="gift-card-image" src={assets.giftImage} />
          </div>
        )}

        <DialogBox
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          title="payInCash"
          description="codVerificationMessage"
          buttonText="Continue"
        />
      </form>

      {showDC && (
        <div className="direct-card-pay-container">
          <DC
            setIsSuccess={setIsSuccess}
            setShowDC={setShowDC}
            amount={Number(totalAmount) + Number(deliveryPrice)}
            buyer_name={`${data.firstName} ${data.lastName}`}
            buyer_email={data.email}
            buyer_tel={data.phone}
          />
        </div>
      )}

      {/* loading screen for the user's waiting */}
      {loading && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
          }}
        >
          <div
            style={{
              backgroundColor: "#fff",
              borderRadius: "12px",
              padding: "40px",
              textAlign: "center",
              boxShadow: "0 10px 40px rgba(0, 0, 0, 0.2)",
              maxWidth: "400px",
              width: "90%",
              animation: "slideIn 0.3s ease-out",
            }}
          >
            <style>{`
                @keyframes slideIn {
                  from {
                    transform: translateY(-50px);
                    opacity: 0;
                  }
                  to {
                    transform: translateY(0);
                    opacity: 1;
                  }
                }
                @keyframes spin {
                  0% { transform: rotate(0deg); }
                  100% { transform: rotate(360deg); }
                }
                @keyframes pulse {
                  0%, 100% { opacity: 1; }
                  50% { opacity: 0.5; }
                }
              `}</style>

            <div
              style={{
                width: "60px",
                height: "60px",
                border: "4px solid #f0f0f0",
                borderTop: "4px solid #ff6b35",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                margin: "0 auto 20px",
              }}
            />
            <p
              style={{
                fontSize: "18px",
                fontWeight: "600",
                color: "#333",
                marginBottom: "10px",
                animation: "pulse 2s ease-in-out infinite",
              }}
            >
              {message}
            </p>
            <p
              style={{
                fontSize: "14px",
                color: "#999",
              }}
            >
              Please don't close this window
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlaceOrder;

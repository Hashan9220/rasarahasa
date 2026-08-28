// placeOrderHelpers.js
import axios from "axios";
import { toast } from "react-toastify";

// build order items from cart + food list
export const buildOrderItems = (food_list = [], cartItems = {}) => {
  const orderingItems = [];
  food_list.forEach((item) => {
    if (cartItems[item._id] > 0) {
      orderingItems.push({
        quantity: cartItems[item._id],
        id: item._id,
        name: item.name,
        discount: item.discount,
        price: item.price,
        image: item.image,
      });
    }
  });
  return orderingItems;
};

// extra message for COD
export const getCashMessage = () => ({
  Notice:
    "Cash payment should be done within 3 days of order placed date. If is not paid, order will be automatically cancelled.",
  status: "normal",
  paid: "false",
  verify: "none",
  verifiedDate: "not verified",
  verifiedBy: "not verified",
  vId: "none",
});

// checks basic form + order
export const validateOrderForm = (data, paymentMethod, orderItems) => {
  const missingFields =
    !data.firstName ||
    !data.lastName ||
    !data.email ||
    !data.phone ||
    !data.address;

  const noPayment = !paymentMethod;
  const emptyOrder = !orderItems || orderItems.length === 0;

  if (noPayment) toast.error("Please select payment method.");
  if (emptyOrder) toast.error("Cannot place empty order.");
  if (missingFields) toast.error("Please fill all the fields.");

  return !(noPayment || emptyOrder || missingFields);
};

// build payload same as before
export const createOrderPayload = ({
  userId,
  info,
  items,
  deliveryCharge,
  paymentMethod,
  amount,
  message,
  payment,
}) => ({
  userId,
  info,
  items,
  deliveryCharge,
  paymentMethod,
  amount,
  message,
  payment,
});

// send to backend
export const postOrder = async ({ url, token, orderData }) => {
  const res = await axios.post(`${url}/api/order/place`, orderData, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.data;
};

// start kakao session on backend
export const initKakaoPayment = async (url, setTid, setPaymentUrl) => {
  try {
    const res = await axios.post(`${url}/api/payment/kakao/init`);
    setTid(res.data.tid);
    setPaymentUrl(res.data.redirect_url);
  } catch (err) {
    console.error("Start payment error:", err);
    toast.error("Failed to start Kakao payment.");
  }
};

// random id generator kept same as before
export const randomId = () => {
  return [...crypto.getRandomValues(new Uint32Array(4))]
    .map((w) => w.toString(16).padStart(8, "0"))
    .join(""); 
};

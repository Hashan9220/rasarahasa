// TossRoutes.jsx
import { Route } from "react-router-dom";
import { BrandpayCheckoutPage } from "../components/TossPayment/brandpay/BrandpayCheckout";
import { BrandpaySuccessPage } from "../components/TossPayment/brandpay/BrandpaySuccess";
import { FailPage } from "../components/TossPayment/Fail";
import { PaymentBillingPage } from "../components/TossPayment/payment/PaymentBilling";
import { PaymentCheckoutPage } from "../components/TossPayment/payment/PaymentCheckout";
import { PaymentSuccessPage } from "../components/TossPayment/payment/PaymentSuccess";
import { WidgetCheckoutPage } from "../components/TossPayment/widget/WidgetCheckout";
import { WidgetSuccessPage } from "../components/TossPayment/widget/WidgetSuccess";


export const tossRoutes = (
    <>
        {/* widget */}
        <Route path="/widget/checkout" element={<WidgetCheckoutPage />} />
        <Route path="/widget/success" element={<WidgetSuccessPage />} />

        {/* shortcut */}
        <Route path="/checkout" element={<WidgetCheckoutPage />} />

        {/* brandpay */}
        <Route path="/brandpay/checkout" element={<BrandpayCheckoutPage />} />
        <Route path="/brandpay/success" element={<BrandpaySuccessPage />} />

        {/* payment */}
        <Route path="/payment/checkout" element={<PaymentCheckoutPage />} />
        <Route path="/payment/billing" element={<PaymentBillingPage />} />
        <Route path="/payment/success" element={<PaymentSuccessPage />} />

        {/* fail */}
        <Route path="/fail" element={<FailPage />} />
    </>
);
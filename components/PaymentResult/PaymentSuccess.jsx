import React, { useEffect, useState } from 'react';
import './PaymentSuccess.css'

export default function PaymentSuccess() {
  // Add inline styles
 
  
  // Inject styles

  const [paymentData, setPaymentData] = useState({
    status: '',
    success: false,
    message: '',
    receipt: ''
  });

  useEffect(() => {
    // Parse URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    setPaymentData({
      status: urlParams.get('status') || '',
      success: urlParams.get('imp_success') === 'true',
      message: decodeURIComponent(urlParams.get('message') || ''),
      receipt: decodeURIComponent(urlParams.get('receipt') || '')
    });
  }, []);

  const handleViewReceipt = () => {
    if (paymentData.receipt) {
      window.open(paymentData.receipt, '_blank');
    }
  };

  const handleGoHome = () => {
    window.location.href = '/';
  };

  const handleTrackOrder = () => {
    window.location.href = '/track';
  };

  if (paymentData.status !== 'PAID') {
    return null;
  }

  return (
    <div className="success-container">
      {/* Decorative K-pop elements */}
      <div className="kpop-doll doll-left">🎀</div>
      <div className="kpop-doll doll-right">💖</div>
      <div className="sparkle sparkle-1">✨</div>
      <div className="sparkle sparkle-2">⭐</div>
      <div className="sparkle sparkle-3">💫</div>
      <div className="sparkle sparkle-4">✨</div>

      <div className="success-card">
        {/* Success Icon */}
        <div className="success-icon-wrapper">
          <div className="success-icon">
            <svg viewBox="0 0 52 52" className="checkmark">
              <circle className="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
              <path className="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
            </svg>
          </div>
        </div>

        {/* Success Message */}
        <h1 className="success-title">Payment Successful! 🎉</h1>
        <p className="success-message">{paymentData.message}</p>

        {/* Payment Status Badge */}
        <div className="status-badge">
          <span className="status-icon">✓</span>
          <span className="status-text">Status: {paymentData.status}</span>
        </div>

        {/* Receipt Section */}
        <div className="receipt-section">
          <div className="receipt-preview">
            <div className="receipt-header">
              <div className="receipt-icon">🧾</div>
              <div className="receipt-info">
                <h3 className="receipt-brand">Rasa Rahasa</h3>
                <p className="receipt-subtitle">Online Shopping</p>
              </div>
            </div>
            <div className="receipt-details">
              <div className="receipt-row">
                <span className="receipt-label">Transaction Date:</span>
                <span className="receipt-value">{new Date().toLocaleDateString()}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">Time:</span>
                <span className="receipt-value">{new Date().toLocaleTimeString()}</span>
              </div>
              <div className="receipt-row">
                <span className="receipt-label">Payment Method:</span>
                <span className="receipt-value">Card Payment</span>
              </div>
            </div>
          </div>

          {paymentData.receipt && (
            <button className="view-receipt-btn" onClick={handleViewReceipt}>
              <span className="btn-icon">📄</span>
              View Full Receipt
            </button>
          )}
        </div>

        {/* Action Buttons */}
        <div className="action-buttons">
          <button className="btn btn-primary" onClick={handleGoHome}>
            <span className="btn-icon">🏠</span>
            Shop More
          </button>
          <button className="btn btn-secondary" onClick={handleTrackOrder}>
            <span className="btn-icon">📦</span>
            View Order
          </button>
        </div>

        {/* Thank You Message */}
        <div className="thank-you">
          <p>Thank you for shopping with us! 💕</p>
          <p className="sub-text">Your order will be processed shortly</p>
        </div>
      </div>

      {/* Floating hearts animation */}
      <div className="floating-hearts">
        <span className="heart">💗</span>
        <span className="heart">💖</span>
        <span className="heart">💝</span>
        <span className="heart">💕</span>
      </div>
    </div>
  );
}
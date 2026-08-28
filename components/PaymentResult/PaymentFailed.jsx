import React, { useEffect, useState } from 'react';

export default function PaymentFailed() {
  const [paymentData, setPaymentData] = useState({
    status: '',
    success: false,
    message: '',
    errorCode: '',
    errorMsg: ''
  });

  useEffect(() => {
    // Parse URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    setPaymentData({
      status: urlParams.get('status') || '',
      success: urlParams.get('imp_success') === 'true',
      message: decodeURIComponent(urlParams.get('message') || 'Payment could not be processed'),
      errorCode: urlParams.get('error_code') || '',
      errorMsg: decodeURIComponent(urlParams.get('error_msg') || '')
    });
  }, []);

  // Add inline styles
  const styles = `
    .failed-container {
      min-height: 100vh;
      background: linear-gradient(135deg, #ffe5e5 0%, #fff5f5 50%, #ffe8e8 100%);
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 20px;
      position: relative;
      overflow: hidden;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    .sad-doll {
      position: absolute;
      font-size: 70px;
      animation: sadFloat 3s ease-in-out infinite;
      z-index: 1;
      opacity: 0.6;
    }

    .sad-left {
      top: 15%;
      left: 8%;
      animation-delay: 0s;
    }

    .sad-right {
      top: 25%;
      right: 8%;
      animation-delay: 1s;
    }

    .tear {
      position: absolute;
      font-size: 25px;
      animation: fall 3s ease-in infinite;
    }

    .tear-1 { top: 20%; left: 18%; animation-delay: 0s; }
    .tear-2 { top: 30%; right: 20%; animation-delay: 1s; }
    .tear-3 { bottom: 25%; left: 15%; animation-delay: 2s; }
    .tear-4 { bottom: 20%; right: 18%; animation-delay: 1.5s; }

    .failed-card {
      background: white;
      border-radius: 24px;
      box-shadow: 0 20px 60px rgba(255, 99, 71, 0.2);
      padding: 48px 40px;
      max-width: 600px;
      width: 100%;
      position: relative;
      z-index: 2;
      animation: slideUp 0.6s ease-out;
    }

    .failed-icon-wrapper {
      display: flex;
      justify-content: center;
      margin-bottom: 24px;
    }

    .failed-icon {
      width: 100px;
      height: 100px;
      border-radius: 50%;
      background: linear-gradient(135deg, #ff6347 0%, #ff4757 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      animation: shake 0.5s ease-out 0.2s both;
      position: relative;
    }

    .failed-icon::after {
      content: '';
      position: absolute;
      width: 110%;
      height: 110%;
      border-radius: 50%;
      border: 3px solid #ff6347;
      opacity: 0;
      animation: pulse 2s ease-out infinite;
    }

    .cross-mark {
      width: 60px;
      height: 60px;
    }

    .cross-line {
      stroke: white;
      stroke-width: 3;
      stroke-linecap: round;
      stroke-dasharray: 60;
      stroke-dashoffset: 60;
      animation: drawLine 0.4s cubic-bezier(0.65, 0, 0.45, 1) forwards;
    }

    .cross-line:nth-child(1) {
      animation-delay: 0.3s;
    }

    .cross-line:nth-child(2) {
      animation-delay: 0.5s;
    }

    .failed-title {
      font-size: 32px;
      font-weight: 700;
      color: #ff6347;
      text-align: center;
      margin: 0 0 12px 0;
    }

    .failed-message {
      font-size: 16px;
      color: #666;
      text-align: center;
      margin: 0 0 24px 0;
      line-height: 1.5;
    }

    .status-badge-failed {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #ffebee;
      padding: 10px 20px;
      border-radius: 50px;
      margin: 0 auto 32px auto;
      display: flex;
      justify-content: center;
      width: fit-content;
      margin-left: auto;
      margin-right: auto;
    }

    .status-icon-failed {
      width: 20px;
      height: 20px;
      background: #f44336;
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      font-weight: bold;
    }

    .status-text-failed {
      color: #c62828;
      font-weight: 600;
      font-size: 14px;
    }

    .error-section {
      background: #fff8f5;
      border: 2px solid #ffccbc;
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 32px;
    }

    .error-title {
      font-size: 16px;
      font-weight: 600;
      color: #ff6347;
      margin: 0 0 16px 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .error-details {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .error-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
    }

    .error-label {
      color: #666;
      font-size: 14px;
      flex-shrink: 0;
    }

    .error-value {
      color: #333;
      font-weight: 500;
      font-size: 14px;
      text-align: right;
      word-break: break-word;
    }

    .help-section {
      background: #e3f2fd;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 32px;
    }

    .help-title {
      font-size: 16px;
      font-weight: 600;
      color: #1976d2;
      margin: 0 0 12px 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .help-list {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .help-item {
      padding: 8px 0;
      color: #555;
      font-size: 14px;
      display: flex;
      align-items: flex-start;
      gap: 8px;
    }

    .help-item::before {
      content: '•';
      color: #1976d2;
      font-weight: bold;
      font-size: 18px;
    }

    .action-buttons-failed {
      display: flex;
      gap: 12px;
      margin-bottom: 24px;
    }

    .btn-failed {
      flex: 1;
      padding: 14px 24px;
      border: none;
      border-radius: 12px;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: all 0.3s ease;
    }

    .btn-retry {
      background: linear-gradient(135deg, #ff6347 0%, #ff4757 100%);
      color: white;
    }

    .btn-retry:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(255, 99, 71, 0.3);
    }

    .btn-home-failed {
      background: white;
      color: #ff6347;
      border: 2px solid #ff6347;
    }

    .btn-home-failed:hover {
      background: #fff5f5;
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(255, 99, 71, 0.15);
    }

    .btn-failed:active {
      transform: translateY(0);
    }

    .btn-icon-failed {
      font-size: 18px;
    }

    .support-section {
      text-align: center;
      padding-top: 24px;
      border-top: 1px solid #ffe5e5;
    }

    .support-text {
      font-size: 14px;
      color: #999;
      margin: 0 0 12px 0;
    }

    .support-button {
      background: transparent;
      color: #ff6347;
      border: none;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: underline;
      padding: 0;
      transition: color 0.3s ease;
    }

    .support-button:hover {
      color: #ff4757;
    }

    .broken-hearts {
      position: absolute;
      width: 100%;
      height: 100%;
      top: 0;
      left: 0;
      pointer-events: none;
      z-index: 0;
    }

    .broken-heart {
      position: absolute;
      font-size: 28px;
      animation: floatDown 6s ease-in infinite;
      opacity: 0;
    }

    .broken-heart:nth-child(1) { left: 15%; animation-delay: 0s; }
    .broken-heart:nth-child(2) { left: 35%; animation-delay: 1.5s; }
    .broken-heart:nth-child(3) { left: 65%; animation-delay: 3s; }
    .broken-heart:nth-child(4) { left: 85%; animation-delay: 4.5s; }

    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes shake {
      0%, 100% {
        transform: rotate(0deg);
      }
      10%, 30%, 50%, 70%, 90% {
        transform: rotate(-5deg);
      }
      20%, 40%, 60%, 80% {
        transform: rotate(5deg);
      }
    }

    @keyframes drawLine {
      to {
        stroke-dashoffset: 0;
      }
    }

    @keyframes pulse {
      0% {
        transform: scale(1);
        opacity: 0.5;
      }
      100% {
        transform: scale(1.3);
        opacity: 0;
      }
    }

    @keyframes sadFloat {
      0%, 100% {
        transform: translateY(0px) rotate(0deg);
      }
      50% {
        transform: translateY(-15px) rotate(-5deg);
      }
    }

    @keyframes fall {
      0% {
        transform: translateY(0) scale(1);
        opacity: 0.6;
      }
      100% {
        transform: translateY(100px) scale(0.5);
        opacity: 0;
      }
    }

    @keyframes floatDown {
      0% {
        top: -50px;
        opacity: 0;
        transform: translateX(0) rotate(0deg);
      }
      10% {
        opacity: 0.5;
      }
      90% {
        opacity: 0.5;
      }
      100% {
        top: 100%;
        opacity: 0;
        transform: translateX(-30px) rotate(180deg);
      }
    }

    @media (max-width: 768px) {
      .failed-card {
        padding: 32px 24px;
      }

      .failed-title {
        font-size: 26px;
      }

      .action-buttons-failed {
        flex-direction: column;
      }

      .sad-doll {
        font-size: 45px;
      }

      .tear {
        font-size: 18px;
      }

      .error-row {
        flex-direction: column;
        gap: 4px;
      }

      .error-value {
        text-align: left;
      }
    }
  `;

  // Inject styles
  React.useEffect(() => {
    const styleTag = document.createElement('style');
    styleTag.textContent = styles;
    document.head.appendChild(styleTag);
    return () => document.head.removeChild(styleTag);
  }, []);

  const handleRetry = () => {
    window.history.back();
  };

  const handleGoHome = () => {
    window.location.href = '/';
  };

  const handleContactSupport = () => {
    // Add your support contact logic here
    alert('Support: support@rasarahasa.com\nPhone: 1-800-RASA-HELP');
  };

  return (
    <div className="failed-container">
      {/* Decorative sad K-pop elements */}
      <div className="sad-doll sad-left">😢</div>
      <div className="sad-doll sad-right">😞</div>
      <div className="tear tear-1">💧</div>
      <div className="tear tear-2">💧</div>
      <div className="tear tear-3">💧</div>
      <div className="tear tear-4">💧</div>

      <div className="failed-card">
        {/* Failed Icon */}
        <div className="failed-icon-wrapper">
          <div className="failed-icon">
            <svg viewBox="0 0 52 52" className="cross-mark">
              <line className="cross-line" x1="16" y1="16" x2="36" y2="36" stroke="white"/>
              <line className="cross-line" x1="36" y1="16" x2="16" y2="36" stroke="white"/>
            </svg>
          </div>
        </div>

        {/* Failed Message */}
        <h1 className="failed-title">Payment Failed 💔</h1>
        <p className="failed-message">{paymentData.message}</p>

        {/* Payment Status Badge */}
        <div className="status-badge-failed">
          <span className="status-icon-failed">✕</span>
          <span className="status-text-failed">Status: {paymentData.status || 'FAILED'}</span>
        </div>

        {/* Error Details Section */}
        {(paymentData.errorCode || paymentData.errorMsg) && (
          <div className="error-section">
            <div className="error-title">
              <span>⚠️</span>
              <span>Error Details</span>
            </div>
            <div className="error-details">
              {paymentData.errorCode && (
                <div className="error-row">
                  <span className="error-label">Error Code:</span>
                  <span className="error-value">{paymentData.errorCode}</span>
                </div>
              )}
              {paymentData.errorMsg && (
                <div className="error-row">
                  <span className="error-label">Error Message:</span>
                  <span className="error-value">{paymentData.errorMsg}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Help Section */}
        <div className="help-section">
          <div className="help-title">
            <span>💡</span>
            <span>What can you do?</span>
          </div>
          <ul className="help-list">
            <li className="help-item">Check your card details and try again</li>
            <li className="help-item">Ensure you have sufficient funds in your account</li>
            <li className="help-item">Try using a different payment method</li>
            <li className="help-item">Contact your bank if the issue persists</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="action-buttons-failed">
          <button className="btn-failed btn-retry" onClick={handleRetry}>
            <span className="btn-icon-failed">🔄</span>
            Try Again
          </button>
          <button className="btn-failed btn-home-failed" onClick={handleGoHome}>
            <span className="btn-icon-failed">🏠</span>
            Go to Home
          </button>
        </div>

        {/* Support Section */}
        <div className="support-section">
          <p className="support-text">Need help with your payment?</p>
          <button className="support-button" onClick={handleContactSupport}>
            Contact Support Team
          </button>
        </div>
      </div>

      {/* Floating broken hearts animation */}
      <div className="broken-hearts">
        <span className="broken-heart">💔</span>
        <span className="broken-heart">💔</span>
        <span className="broken-heart">💔</span>
        <span className="broken-heart">💔</span>
      </div>
    </div>
  );
}
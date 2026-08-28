import React, { useState } from "react";
import "./ShareDialog.css";
import { Share2, Copy, X, Facebook, Twitter, Send } from "lucide-react";

const ShareDialog = ({ shareLink }) => {
  const [open, setOpen] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(shareLink);
    alert("Link copied to clipboard!");
  };
  const handleShare = (platform) => {
    const encodedLink = encodeURIComponent(shareLink);
    let url = "";
    switch (platform) {
      case "facebook":
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodedLink}`;
        break;
      case "twitter":
        url = `https://twitter.com/intent/tweet?url=${encodedLink}`;
        break;
      case "whatsapp":
        url = `https://wa.me/?text=${encodedLink}`;
        break;
      default:
        return;
    }
    window.open(url, "_blank");
  };

  return (
    <div>
      <button className="share-btn" onClick={() => setOpen(true)}>
        Share Product <Share2 className="icon" size={20} />
      </button>

      {open && (
        <div className="share-overlay" onClick={() => setOpen(false)}>
          <div className="share-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="share-header">
              <h3>Share this product</h3>
              <X className="close-icon" onClick={() => setOpen(false)} />
            </div>

            <div className="share-link-box">
              <input type="text" value={shareLink} readOnly />
              <button className="copy-btn" onClick={handleCopy}>
                <Copy size={18} /> Copy
              </button>
            </div>

            <div className="share-options">
              <button onClick={() => handleShare("facebook")}>
                <Facebook /> Facebook
              </button>
              <button onClick={() => handleShare("twitter")}>
                <Twitter /> Twitter
              </button>
              <button onClick={() => handleShare("whatsapp")}>
                <Send /> WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShareDialog;

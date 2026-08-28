
import './Settings.css'
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faGlobe,
  faCog,
  faRightFromBracket,
  faCircleQuestion,
  faTruck,
  faCopy,
  faStar,
  faAngleDown, faBagShopping,
  faAngleRight,
  faShareFromSquare
} from "@fortawesome/free-solid-svg-icons";
import ForgotPassword from '../ResetP/ForgotPassword';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import { useContext, useState } from 'react';
import { StoreContext } from '../../context/StoreContext';
import Language from '../Language/Language';
import { useTranslation } from 'react-i18next';
import ShareDialog from '../ShareDialog/ShareDialog';
import { Share2, Copy, X, Facebook, Twitter, Send } from "lucide-react";
import '../ShareDialog/ShareDialog.css'

const Settings = () => {

  const { url, loaduserData, setToken } = useContext(StoreContext)
  const { showToast } = useToast()
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();
  let shareLink = "https://www.rasarahasa.com"
  const logOut = () => {
    localStorage.removeItem("token");
    setToken('');
    showToast("Log out successfully.")
    navigate("/");

  }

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
    <div className='setting-container'>
      <div className="profile-option-lines faq-item">
        <div >

          <FontAwesomeIcon icon={faGlobe} />
          <h3>{t("appLanguage")}</h3>
        </div>

        <div>
          <Language />
          <FontAwesomeIcon icon={faAngleDown} />
        </div>
      </div>


      <div className="profile-option-lines faq-item">
        <div >

          <FontAwesomeIcon icon={faCircleQuestion} />
          <h3>{t("helpCenter")}</h3>
        </div>

        <div>
          <p className="value"></p>
          <FontAwesomeIcon icon={faAngleRight} />

        </div>
      </div>
      <div onClick={() => setOpen(true)} className="profile-option-lines faq-item">
        <div >

          <FontAwesomeIcon icon={faShareFromSquare} />
          <h3>{t("shareApp")} </h3>
        </div>

        <div>
          <p className="value"></p>
          <FontAwesomeIcon icon={faCopy} />

        </div>
      </div>
      <div className="profile-option-lines faq-item">
        <div >

          <FontAwesomeIcon icon={faStar} />
          <h3>{t("rateReview")} </h3>
        </div>

        <div>

        </div>
      </div>
      <br />

      <div onClick={logOut} className="profile-option-lines">
        <div >

          <FontAwesomeIcon icon={faRightFromBracket} />
          <h3>{t("signOut")}</h3>
        </div>

        <div>
          <p className="value"></p>
          <FontAwesomeIcon icon={faAngleRight} />

        </div>

      </div>
      {open && (
        <div className="share-overlay" onClick={() => setOpen(false)}>
          <div className="share-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="share-header">
              <h3>Share this product</h3>
              <X className="close-icon" onClick={() => setOpen(false)} />
            </div>

            <div className="share-link-box">
              <input type="text" value="https://www.rasarahasa.com" readOnly />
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
  )
}

export default Settings

import React, { useContext } from 'react'
import './Topbar.css'
import { useTranslation } from 'react-i18next';
import Policies from '../Policies/Policies';
import { StoreContext } from '../../context/StoreContext';
import { getImageUrl } from '../../src/utils/imageUtils';

const Topbar = () => {
  const { t } = useTranslation();
  const { showPolicies, setShowPolicies } = useContext(StoreContext);
  const imageUrl = "https://res.cloudinary.com/dqvv7yahd/image/upload/v1758769039/food_uploads/tmhzarkbczgbtipnsuo0.jpg";
  return (
    <div className='topbar-container'>
      <div className="topbar-background-main"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url(${getImageUrl(imageUrl)})`
        }}>
      </div>
      <div className="topbar-buttons-container">
        <div className="right-tbc">
          <p className='policy-view-button white' onClick={() => setShowPolicies(true)}>{t("companyPolicyAndAgreement")}</p>
        </div>
        <div className="left-tbc">
          <ul>
            <li><a href="#exploreMenu">{t("categoriesAll")}</a></li>
            <li><a href="#food-display">{t("menu")}</a></li>
            <li><a href="#footer">{t("contact")}</a></li>
          </ul>
        </div>
      </div>
      <Policies />
    </div>
  )
}

export default Topbar;

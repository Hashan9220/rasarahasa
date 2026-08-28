import React from 'react';
import './Footer.css'
import { assets } from '../../src/assets/assets';
import { useTranslation } from 'react-i18next';
import Language from '../Language/Language';


const Footer = () => {
  const { t } = useTranslation();
  return (
    <div className='footer' id='footer'>
      <div className="footer-content">
        <div className="footer-content-left">
          <img src={assets.logoMain} width='100px' />
          <p>라스라하스 SDS <br />
            대표: WEERASURIYA MUDIYANSELAGE SRIMALI</p>
          <p>주소: 부산시 강서구 신호사로64번길 22-11, 1층 101호</p>
          <div className="footer-social-icons">
          <a href="">  <img src={assets.facebook_icon} alt="facebook" /></a><img src={assets.twitter_icon} /><img src={assets.linkedin_icon} alt="linked-in" />
          </div>
        </div>
        <div className="footer-content-center">
          <h2>{t("company")}</h2>
          <ul>
            <li><a href="#top">{t("home")}</a></li>
            <li> 사업자등록번호 : 244-11-01717</li>
            <li><a href="/docs/privacypolicy.html" target="_blank" rel="noopener noreferrer">{t("privacyPolicy")}</a></li>
            <li><a href="/docs/termsofuse.html" target="_blank" rel="noopener noreferrer">{t("termsOfUse")}</a></li>
            <li><a href="/docs/violation.html" target="_blank" rel="noopener noreferrer">{t("guidelinesViolationPolicy")}</a></li>

          </ul>
        </div>
        <div className="footer-content-right">
          <h2>{t("getInTouch")}</h2>
          <ul>
            <li>+82 010 8013-0054</li>
            <li>+82 010 7506-8810</li>
            <li>sdsrasarahasa77@gmail.com</li>
          </ul>
          <Language />
        </div>
      </div>
      {/* -----------------------Warning---------------------- */}
      {/* Do not remove or modify this contents */}
      <p className="footer-copyright"> Copyright 2025 - All Right Reserved.</p>
      <div
        className="creators-credit"
        onClick={() => window.location.href = 'https://himmatneupane.com.np'}
      >
        <div className="credit-content">
          <span className="sparkle">✨</span>
          <span className="credit-text">
            Developed/Designed with <span className="heart2">❤️</span> by
            <span className="creator-name"> Himmat</span>
          </span>
          <span className="sparkle">✨</span>
        </div>
        <div className="shine-effect"></div>
      </div>
      <div className="image-direct">
        <img src="https://res.cloudinary.com/dqvv7yahd/image/upload/v1758769710/food_uploads/oofpgplx8zmh1dktiusw.jpg" />
      </div>
    </div>
  )
}

export default Footer;

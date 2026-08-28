import React, { useContext, useState } from 'react'
import { assets } from '../../src/assets/assets'
import { ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import "./Gift.css"
import { StoreContext } from '../../context/StoreContext'

const Gift = ({setShowGiftCard, setGiftSeen}) => {
    const { t } = useTranslation();
   
    // const {setShowGiftCard} = useContext(StoreContext);
    const handleGiftShow = ()=>{
        setShowGiftCard(false);
        setGiftSeen(true);
    }
    return (
        <div className="gift-card-container">
            <h1 data-aos="fade-up" className='gift-title-text'>!!! Congratulations !!!</h1>
            <div data-aos="fade-up" className="gift-card">
                <h4>{t("upto100k")} + </h4>
                <br />
                <h1>{t("freeGiftReceived")}</h1>
                <h2>from SDS Rasa Rahasa</h2>
                <div style={{ display: "flex", justifyContent: "start", alignItems: "center", gap: "5px", color: "#fff", margin: "15px 0" }}>
                    <br />
                    <p> {t('claimGiftInstruction')}</p>  <ChevronRight className='icon' size={20} />
                </div>
                <img className='gift-card-image' src={assets.giftImage} />
                <center>
                <div className="line"></div>
                <br />
                    <button onClick={handleGiftShow}>Close & Continue</button>
                </center>
            </div>
        </div>
    )
}

export default Gift

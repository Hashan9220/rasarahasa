import React from 'react';
import './DialogBox.css';
import { useTranslation } from 'react-i18next';

const DialogBox = ({ 
  isOpen, 
  onClose, 
  title, 
  description, 
  image = null,
  buttonText = "Continue"
}) => {
  if (!isOpen) return null;

  const {t} = useTranslation();

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog-box" onClick={(e) => e.stopPropagation()}>
       
          <div className="dialog-image">
            <img src={image ? image :"https://res.cloudinary.com/dqvv7yahd/image/upload/v1760355919/food_uploads/zl11ctfzydgedet9avnx.png"} alt={title} />
          </div>
        
        
        <div className="dialog-content">
          <h2 className="dialog-title">{t(title)}</h2>
          <p className="dialog-description">{t(description)}</p>
        </div>
        
        <button className="dialog-button" onClick={onClose}>
          {buttonText}
        </button>
      </div>
    </div>
  );
};

export default DialogBox;
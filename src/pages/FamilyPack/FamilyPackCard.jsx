import React, { useContext } from 'react';
import "./FamilyPackCard.css";
import { assets } from '../../../src/assets/assets.js';
import { StoreContext } from '../../../context/StoreContext';
import { Link } from 'react-router-dom';
import DiscountText from '../../../components/DiscountText/DiscountText.jsx';
import { useTranslation } from 'react-i18next';
import { getImageUrl } from '../../../src/utils/imageUtils.js';

const FamilyPackCard = ({ id, name, price, description, packageItems, discount, stock }) => {
  const { t } = useTranslation();
  const { cartItems, addToCart, removeFromCart } = useContext(StoreContext);

  // Reusing your stock logic
  const stockStatus = (stock) => {
    if (stock <= 0) return t("outOfStock");
    if (stock < 5) return t("lowInStock");
    return "";
  };

  return (
    <Link to={`/family-pack/${id}`} className='family-card' data-aos="fade-up">
      <div className="family-card-image-container">
        {/* Collage logic: Show up to 3 mini images from the pack */}
        <div className="pack-preview-collage">
          {packageItems?.slice(0, 3).map((item, index) => (
            <img 
              key={index} 
              src={getImageUrl(item.image)} 
              className={`collage-img img-${index}`} 
              alt="pack-content" 
            />
          ))}
          {packageItems?.length > 3 && (
            <div className="pack-badge">+{packageItems.length - 3} {t("items")}</div>
          )}
        </div>

        {/* Add to Cart logic exactly like your FoodItem */}
        {!cartItems[id] ? (
          <div onClick={() => addToCart(id)} className="family-add-btn">
            <img src={assets.add_icon_white} alt="" />
            <span>{t("addBundle")}</span>
          </div>
        ) : (
          <div className="family-counter">
            <img onClick={() => removeFromCart(id)} src={assets.remove_icon_red} alt="" />
            <p>{cartItems[id]}</p>
            <img onClick={() => addToCart(id)} src={assets.add_icon_green} alt="" />
          </div>
        )}
      </div>

      <div className="family-card-info">
        <div className="family-title-row">
          <h4>{name}</h4>
          <span className="pack-tag">Family Pack</span>
        </div>
        
        <p className="family-desc">{description?.substring(0, 60)}...</p>
        
        <div className="family-price-row">
          <DiscountText price={price} discount={discount} />
          <p className="stock-warning">{stockStatus(stock)}</p>
        </div>
      </div>
    </Link>
  );
};

export default FamilyPackCard;
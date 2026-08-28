import React, { useContext } from 'react'
import "./FoodItem.css"
import { assets } from '../../src/assets/assets'
import { StoreContext } from '../../context/StoreContext';
import { Link } from 'react-router-dom';
import DiscountText from '../DiscountText/DiscountText';
import { useTranslation } from 'react-i18next';
import WatermarkedImage from '../WatermarkedImage/WatermarkedImage';
import { getImageUrl } from '../../src/utils/imageUtils.js';
import RatingStars from '../RatingStars/RatingStars';
const FoodItem = ({ id, name, price, description, image, category, discount, image3, image2, stock, rating }) => {

  const { t } = useTranslation();
  const { cartItems, addToCart, removeFromCart, url, setShowDetails, showDetails } = useContext(StoreContext);
  const onClickViewHandler = () => {
    setShowDetails({ id: id })
    localStorage.setItem("view-product", id);
    window.scrollTo(0, 0);
  }

  const stockHandler = (stock) => {

    switch (stock) {
      case "enough":
        return ""
      case "low":
        return t("lowInStock")

      case "finish":
        return t("outOfStock")

      default:
        break;
    }
  }
  
  return (
    <div className='food-item'>

      <div data-aos="fade-up" className="food-item-image-container">
        <Link to={`/Details/${id}`} onClick={() => onClickViewHandler(id)} state={{ id }}>

          <div className="redirect-button">
            <h6> {t("viewMore")}</h6>
            <img src={assets.redirect} alt="" />
          </div>
          <div className="main-product-img-wrapper" style={{ position: "relative", display: "inline-block" }}>

            <WatermarkedImage src={getImageUrl(image)} className={'food-item-image'} loading="lazy" />
            <img
              className="watermark-img"
              src={assets.logoMain}
              alt="watermark"
              loading='lazy'
              style={{
                position: "absolute",
                top: "10px",
                height: "40px",
                width: "40px",
                left: "10px",
                pointerEvents: "none",
                opacity: 0.5,
                zIndex: 2
              }}
            />
          </div>



        </Link>
        {!cartItems[id]
          ? <div onClick={() => addToCart(id)} data-aos="fade-up" className="add-to-cart">
            <img className='add' src={assets.add_icon_white} alt="" />
            <h3 className='add-to-cart-text'>{t("addToCart")}</h3>
          </div>
          : <div className="food-item-counter">
            <img onClick={() => removeFromCart(id)} src={assets.remove_icon_red} alt="" />
            <p>{cartItems[id]}</p>
            <img onClick={() => addToCart(id)} src={assets.add_icon_green} alt="" />
          </div>
        }
      </div>


      <div data-aos="fade-up" className="food-item-info">
        <div data-aos="fade-up" className="food-item-name-rating">
          <p>{name}</p>
          <RatingStars rating={rating} size={20} />
        </div>
        <DiscountText key={id} price={price} discount={discount}></DiscountText>
        <p>{stockHandler(stock)}</p>
      </div>



    </div>

  )
}

export default FoodItem;

import { useContext, useEffect, useState } from 'react'   
import "./Details.css"
import { Link, useParams } from "react-router-dom";
import { StoreContext } from '../../../context/StoreContext';
import { assets } from '../../assets/assets';
import FoodItem from '../../../components/FoodItem/FoodItem';
import Offer from '../../../components/Offer/Offer';
import Reviews from '../../../components/Reviews/Reviews';
import DiscountText from '../../../components/DiscountText/DiscountText';
import { useTranslation } from 'react-i18next';
import WatermarkedImage from '../../../components/WatermarkedImage/WatermarkedImage';
import Stock from '../../../components/Stock/Stock'
import {Share} from 'lucide-react'
import ShareDialog from '../../../components/ShareDialog/ShareDialog';
import {getStockCount} from "../../../utils/getStockCount.js"
import {Warehouse } from "lucide-react";
import { getImageUrl } from '../../utils/imageUtils';


const Details = () => {
  const { cartItems, addToCart, food_list, removeFromCart, url, setShowChat, productMsg, setProductMsg, fetchFoodList } = useContext(StoreContext);
  const { t } = useTranslation();
  const { id } = useParams();

  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const today = new Date().getDay();

  const [productInfo, setProductInfo] = useState(null);
  const [bigImg, setBigImg] = useState("");
  const [stockNumber, setStockNumber] = useState(0)
  const [itemData, setItemData] = useState({
    name: "",
    description: "",
    image: "",
    image2: "",
    image3: "",
    price: "",
    category: "",
    discount: "",
    stockCount: "",
  });
  const [visibleCount, setVisibleCount] = useState(20);

  useEffect(() => {
    const fetchStock = async () => {
      const count = await getStockCount(id);
      setStockNumber(count);
    };

    fetchStock();
  }, [id]);

  // ✅ Ensure data exists even after page refresh
  useEffect(() => {
    const initializeProduct = async () => {
      let targetList = JSON.parse(localStorage.getItem("food")) || food_list;

      // If context is empty, fetch data first
      if (!targetList || targetList.length === 0) {
        await fetchFoodList();
        targetList = JSON.parse(localStorage.getItem("food_list")) || [];
      }

      // Try again after fetching
      const foundProduct = targetList.find((item) => item._id === id);
      console.log(foundProduct, " is the product that we have found right now")
      if (foundProduct) {
        setProductInfo(foundProduct);
        setItemData({
          name: foundProduct.name,
          description: foundProduct.description,
          image: foundProduct.image,
          image2: "",
          image3: "",
          price: foundProduct.price,
          category: foundProduct.category,
          discount: foundProduct.discount,
          stockCount: foundProduct.stockCount,
          rating: foundProduct.rating || 0
        });
        setBigImg(foundProduct.image);
      }
    };

    initializeProduct();
  }, [id, food_list, fetchFoodList]);

  const productMsgHandler = (id, name, image, price, discount) => {
    setProductMsg({
      productId: id,
      name,
      image,
      price,
      discount,
    });
  };

  const handleImgChange = (src) => setBigImg(src);

  // ⛔ Loading guard (prevents render before data ready)
  if (!productInfo) {
    return (
      <div className="product-detail loading">
        <p>Loading product details...</p>
      </div>
    );
  }

  // ✅ compute related items ONCE here
  const relatedItems = food_list
    .filter((item) => item.category === itemData.category && item._id !== id);

  const visibleItems = relatedItems.slice(0, visibleCount);

  return (
    <div className='product-detail' id='detail-top'>
      <div className="about-product-detail">
        <div className="left">
          <div className="main-product-image">
            <div className="image-index">
              {itemData.image && (
                <WatermarkedImage
                  className='image-i'
                  onClick={() => handleImgChange(getImageUrl(itemData.image))}
                  src={getImageUrl(itemData.image)}
                  alt="image1"
                  loading="lazy"
                />
              )}
              {itemData.image2 && (
                <WatermarkedImage
                  className='image-i'
                  onClick={() => handleImgChange(getImageUrl(itemData.image2))}
                  src={getImageUrl(itemData.image2)}
                  loading="lazy" 
                  alt="image2"
                />
              )}
              {itemData.image3 && (
                <WatermarkedImage
                  className='image-i'
                  onClick={() => handleImgChange(getImageUrl(itemData.image3))}
                  src={getImageUrl(itemData.image)}
                  alt="image3"
                  loading="lazy" 
                />
              )}
            </div>

            <div className="main-product-img-wrapper" style={{ position: "relative", display: "inline-block" }}>
              <WatermarkedImage
                src={getImageUrl(bigImg)}
                watermarkText="www.rasarahasa.com"
                className='main-big-img'
                loading="lazy" 
              />
              <img className='main-big-img' src={getImageUrl(bigImg)} alt="product" />
              <img
                className="watermark-img"
                src={assets.logoMain}
                alt="watermark"
                style={{
                  position: "absolute",
                  top: "15px",
                  height: "50px",
                  width: "50px",
                  left: "20px",
                  pointerEvents: "none",
                  opacity: 0.5,
                  zIndex: 2
                }}
              />
            </div>
          </div>

          <div className="box product-info-x">
            <div className="weekday-text">
              <h2>{days[today]} {t("deal")}</h2>
            </div>
            <h1 className="item-title">{itemData.name}</h1>
            <div className="price-area">
              <DiscountText key={id} price={itemData.price} discount={itemData.discount} />
            </div>
            <div className="stock-area">
              { stockNumber > 0 &&
                <Warehouse className='icon' size={16}/> 
              }
              <Stock value={stockNumber} />
            </div>
            <div className="description-area">
              {/* // Description */}
              <p>{itemData.description}</p>
            </div>

            <div className="product-buttons">
              {cartItems[id] ? (
                <div className="food-item-counterrrr">
                  <img onClick={() => removeFromCart(id)} src={assets.remove_icon_red} alt="remove" />
                  <p>{cartItems[id]}</p>
                  <img onClick={() => addToCart(id)} src={assets.add_icon_green} alt="add" />
                </div>
              ) : (
                <button onClick={() => addToCart(id)}>
                  <p>{t("addToCart")}</p> 
                  <img src={assets.add_icon_white} alt="add" />
                </button>
              )}

              <Link
                className='chat-to-suppilers'
                to="/Chat"
                onClick={() =>
                  productMsgHandler(id, itemData.name, itemData.image, itemData.price, itemData.discount)
                }
              >
                Chat with supplier <img src={assets.chat} alt="chat" />
              </Link>
              <ShareDialog shareLink={`https://rasarahasa.com/Details/${id}`}/>
            </div>
          </div>
        </div>
      </div>

      <br />

      <div className="bottom">
        <div className="reviews">
          <hr style={{
            margin: "0",
            marginTop: "20px",
            marginBottom: "20px",
            height: "2px",
            backgroundColor: "#e2e2e2",
            border: "none"
          }} />
          <Offer key="no" status="noy" />
          <Reviews itemId={id} rated={itemData.rating}/>
        </div>

        <div className='food-display' id='food-display'>
          <h2>{t("relatedItems")}</h2>
          <br />
          <hr style={{
            border: "none",
            height: "2px",
            backgroundColor: "#e2e2e2",
            margin: "0",
          }} />
          <br />
          <div className="food-display-list">
            {visibleItems.map((item, index) => (
              <FoodItem
                key={index}
                id={item._id}
                name={item.name}
                description={item.description}
                price={item.price}
                image={item.image}
                image2={item.image2}
                image3={item.image3}
              />
            ))}
          </div>

          {/* ✅ show more button */}
          {visibleCount < relatedItems.length && (
            <button
              onClick={() => setVisibleCount((prev) => prev + 50)}
              style={{
                margin: "16px auto",
                background: "tomato",
                color: "#fff",
                border: "none",
                padding: "10px 18px",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: 600,
                display: "block"
              }}
            >
              {t("viewMore")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Details;
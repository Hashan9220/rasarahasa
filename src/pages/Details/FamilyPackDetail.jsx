import React, { useContext, useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { StoreContext } from '../../../context/StoreContext';
import { assets } from '../../assets/assets';
import { useTranslation } from 'react-i18next';
import { getImageUrl } from '../../utils/imageUtils';
import DiscountText from '../../../components/DiscountText/DiscountText';
import WatermarkedImage from '../../../components/WatermarkedImage/WatermarkedImage';
import ShareDialog from '../../../components/ShareDialog/ShareDialog';
import Reviews from '../../../components/Reviews/Reviews';
import FoodItem from '../../../components/FoodItem/FoodItem';
import "./FamilyPackDetail.css";
import AllPacks from '../FamilyPack/AllPacks';

const FamilyPackDetail = () => {
  const { id } = useParams();
  const { t } = useTranslation();
  const { familyPacks, cartItems, addToCart, removeFromCart, fetchFamilyPacks, setProductMsg } = useContext(StoreContext);
  
  const [packInfo, setPackInfo] = useState(null);

  useEffect(() => {
    const initialize = async () => {
      // Logic: Use existing context or fetch if empty
      let list = familyPacks;
      if (!list || list.length === 0) {
        await fetchFamilyPacks(1);
      }
      const found = familyPacks.find(p => p._id === id);
      if (found) {
        setPackInfo(found);
        window.scrollTo(0, 0);
      }
    };
    initialize();
  }, [id, familyPacks]);

  const productMsgHandler = () => {
    setProductMsg({
      productId: packInfo._id,
      name: packInfo.name,
      image: packInfo.packageItems?.[0]?.image,
      price: packInfo.price,
      discount: packInfo.discount,
    });
  };

  // Logic for related suggestions (other packs)
  const relatedPacks = useMemo(() => {
    return familyPacks.filter(p => p._id !== id).slice(0, 4);
  }, [familyPacks, id]);

  if (!packInfo) return <div className="pack-loading"><span></span></div>;

  return (
    <div className='family-pack-detail-page'>
      <div className="detail-upper-section">
        
        {/* Column 1: Visuals */}
        <div className="detail-visual-column">
          <div className="pack-hero-container">
            <WatermarkedImage 
              src={getImageUrl(packInfo.packageItems?.[0]?.image)} 
              className="pack-main-img" 
              watermarkText="rasarahasa.com"
            />
            <div className="bundle-label">{t("familyBundle")}</div>
          </div>
          <div className="pack-share-bar">
             <ShareDialog shareLink={`https://rasarahasa.com/family-pack/${id}`} />
             <span>{t("shareWithFriends")}</span>
          </div>
        </div>

        {/* Column 2: Pack Info & Purchase */}
        <div className="detail-info-column">
          <div className="pack-path">
            <Link to="/">{t("home")}</Link> / <Link to="/allPacks">{t("familyPacks")}</Link>
          </div>
          
          <h1 className="pack-name-title">{packInfo.name}</h1>
          
          <div className="pack-price-row">
            <DiscountText price={packInfo.price} discount={packInfo.discount} />
            {packInfo.stockCount < 5 && <span className="stock-warning">{t("lowStock")}: {packInfo.stockCount}</span>}
          </div>

          <p className="pack-summary">{packInfo.description}</p>

          <div className="included-items-box">
            <h4>{t("whatsInside")} ({packInfo.packageItems?.length})</h4>
            <div className="mini-bundle-grid">
              {packInfo.packageItems?.map((item, i) => (
                <div key={i} className="mini-item-strip">
                  <img src={getImageUrl(item.image)} alt={item.name} />
                  <div className="strip-info">
                    <p>{item.name}</p>
                    <small>{t("qty")}: {item.quantity}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pack-cta-group">
            {cartItems[id] ? (
              <div className="pack-qty-control">
                <img onClick={() => removeFromCart(id)} src={assets.remove_icon_red} />
                <span>{cartItems[id]}</span>
                <img onClick={() => addToCart(id)} src={assets.add_icon_green} />
              </div>
            ) : (
              <button className="pack-add-btn" onClick={() => addToCart(id)}>
                {t("addToCart")} • ₩{(packInfo.price - packInfo.discount).toLocaleString()}
              </button>
            )}
            
            <Link to="/Chat" className="pack-chat-link" onClick={productMsgHandler}>
              {t("chatWithSupplier")} <img src={assets.chat} />
            </Link>
          </div>
        </div>
      </div>

      <div className="detail-lower-section">
        {/* Reviews Side */}
        <div className="reviews-container-side">
          <Reviews itemId={id} rated={packInfo.rating || 5} />
        </div>
<br />
        {/* Suggestion Side */}
        {/* <div className="suggestions-container-side">
          <h3>{t("relatedOffers")}</h3>
          <div className="vertical-suggest-list">
            {relatedPacks.map((p) => (
              <Link to={`/family-pack/${p._id}`} key={p._id} className="small-suggest-card">
                <img src={getImageUrl(p.packageItems?.[0]?.image)} alt="" />
                <div className="small-suggest-meta">
                  <h5>{p.name}</h5>
                  <p>₩{p.price.toLocaleString()}</p>
                </div>
              </Link>
            ))}
          </div>
        </div> */}
      </div>
      <AllPacks/>
    </div>
  );
};

export default FamilyPackDetail;
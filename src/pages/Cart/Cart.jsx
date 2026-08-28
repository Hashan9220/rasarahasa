import React, { useContext, useEffect, useMemo, useCallback, useState, Suspense } from 'react';
import './Cart2.css';
import { StoreContext } from '../../../context/StoreContext';
import { useNavigate } from 'react-router-dom';
import { assets } from '../../assets/assets';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import StockCount from './StockCount.jsx';
import { toast } from 'react-toastify';
import { getImageUrl } from '../../utils/imageUtils';

// Lazy-load heavier components
const DiscountText = React.lazy(() => import('../../../components/DiscountText/DiscountText'));
const FoodItem = React.lazy(() => import('../../../components/FoodItem/FoodItem'));

const PAGE_SIZE = 12;

const Cart = ({ setShowBill, setShowLogin, setBillData }) => {
  const { cartItems, food_list, familyPacks, removeFromCart, addToCart, getTotalCartAmount, getTotalDiscount } =
    useContext(StoreContext);

  const { t } = useTranslation();
  const navigate = useNavigate();

  const [totalAmount, amountBeforeDiscount, deliveryPrice] = getTotalCartAmount();

  const itemsInCart = useMemo(() => {
    // Guard clause for safety
    if (!cartItems) return [];

    // Create a united pool of all possible products
    const allProducts = [...(food_list || []), ...(familyPacks || [])];

    return allProducts.filter((it) => {
      const qty = cartItems?.[it?._id] ?? 0;
      const priceNum = Number(it?.price);

      // Basic validation: must have ID, Name, valid Price, and Qty > 0
      if (!it || !it._id || !it.name || !Number.isFinite(priceNum) || qty <= 0) return false;
      return true;
    });
  }, [food_list, familyPacks, cartItems]);

  const itemCount = useMemo(() => {
    if (!itemsInCart.length) return 0;
    return itemsInCart.reduce((acc, it) => acc + (cartItems?.[it._id] ?? 0), 0);
  }, [itemsInCart, cartItems]);

  const relatedCategory = itemsInCart[0]?.category ?? 'All';

  const relatedItems = useMemo(() => {
    if (!Array.isArray(food_list)) return [];
    return food_list.filter((it) => {
      if (!it) return false;
      if (relatedCategory === 'All') return true;
      return it.category === relatedCategory;
    });
  }, [food_list, relatedCategory]);

  // --- NEW: load-more state for related list ---
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // reset visible items when relatedItems set changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [relatedItems]);

  const handleViewMore = useCallback(() => {
    setVisibleCount((prev) => prev + PAGE_SIZE);
  }, []);
  // ---------------------------------------------

  const handleShowBill = useCallback(() => {
    const now = new Date();
    setBillData({
      items: cartItems,
      totalPrice: totalAmount,
      discount: getTotalDiscount(),
      date: now.toISOString(),
      deliveryCharge: deliveryPrice
    });
    setShowBill(true);
  }, [cartItems, totalAmount, getTotalDiscount, deliveryPrice, setBillData, setShowBill]);

  const onClickPHandler = useCallback(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setShowLogin(true);
    } else {
      navigate('/PlaceOrder');
    }
  }, [navigate, setShowLogin]);

  const onRemove = useCallback((id) => removeFromCart(id), [removeFromCart]);
  const onAdd = useCallback((id) => addToCart(id), [addToCart]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) setShowLogin(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const viewDetailHandler = (id) => {
    navigate(`/Details/${id}`)
  }
  const [itemId, setItemId] = useState("");
  return (
    <div className='cart'>

      {/* <div className="additemid">
        <input
          type="text"
          name='item-id'
          id='item-id-paste'
          value={itemId}
          onChange={(e) => setItemId(e.target.value)}
          placeholder="Paste item id"
        />
        <button type="button" onClick={() => itemId && onAdd(itemId)}>Add</button>
      </div>  */}

      <div className='cart-items'>
        <h2 data-aos='fade-right'>Cart ({itemCount})</h2>

        <div data-aos='fade-up' className='cart-items-title cart-item-naming'>
          <p>{t('items')}</p>
          <p>{t('title')}</p>
          <p>{t('price')}</p>
          <p>{t('quantity')}</p>
          <p>{t('total')}</p>
          <p>{t('remove')}</p>
        </div>

        <br />

        {itemsInCart.length === 0 ? (
          <div data-aos='fade-up' className='empty-cart'>
            <p>{t('Your cart is empty')}</p>
          </div>
        ) : (
          itemsInCart.map((item, index) => {
            const qty = cartItems[item._id] ?? 0;
            const unit = Number(item.price) - Number(item.discount || 0);
            const line = unit * qty;
            if (item.stockCount < 1) {
              for (let index = 0; index < qty; index++) {
                onRemove(item._id);
              }
              toast.success("Out of stock item removed.");
            }

            return (
              <div key={item._id}>
                <div
                  data-aos='fade-up'
                  data-aos-delay={index * 20}
                  className='cart-items-title cart-items-item'
                  style={{ backgroundColor: item.stockCount && item.stockCount > 0 ? "" : "#ffbcb3" }}
                >
                  <div className="cart-item-visual">
                    {item.packageItems && item.packageItems.length > 0 ? (
                      /* If it's a Family Pack, show a mini-grid of products */
                      <div className="cart-item-pack-grid" onClick={() => viewDetailHandler(item._id)}>
                        {item.packageItems.slice(0, 4).map((subItem, idx) => (
                          <img
                            key={idx}
                            src={getImageUrl(subItem.image)}
                            alt="pack-item"
                            loading="lazy"
                          />
                        ))}
                        {item.packageItems.length > 4 && (
                          <div className="grid-more-tag">+{item.packageItems.length - 4}</div>
                        )}
                      </div>
                    ) : (
                      /* If it's a standard Food Item, show the single image */
                      <img
                        src={getImageUrl(item.image)}
                        alt={item.name}
                        onClick={() => viewDetailHandler(item._id)}
                        loading="lazy"
                      />
                    )}
                  </div>
                  <p className='title-name'>{item.name}</p>

                  <Suspense fallback={<span>₩{Number(item.price) || 0}</span>}>
                    <DiscountText price={Number(item.price) || 0} discount={Number(item.discount) || 0} />
                  </Suspense>

                  <div className='sr-1'>
                    x{qty}
                    <br />
                    <StockCount itemId={item._id} />
                  </div>

                  <p className='sr-1'>= ₩{line}</p>

                  <div className='food-item-counter'>
                    <div
                      className='add-remove-cart-btns'
                      onClick={() => onRemove(item._id)}
                      style={{
                        backgroundImage: `url(${assets.remove_icon_red})`,
                        backgroundPosition: 'center',
                        backgroundSize: 'contain'
                      }}
                      aria-label='remove one'
                    />
                    <p>{qty}</p>
                    <img
                      className='add-remove-btns'
                      onClick={() => onAdd(item._id)}
                      src={assets.add_icon_green}
                      alt='add one'
                      loading='lazy'
                    />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className='cart-bottom'>
        <div data-aos='fade-right' className='cart-total'>
          <h2>{t('cartTotals')}</h2>
          <div>
            <div className='cart-total-details'>
              <p>{t('totalItems')}</p>
              <p className='bill-count'>{itemCount}</p>
            </div>

            <hr />

            <div className='cart-total-details'>
              <p>{t('discount')}</p>
              <div className='bill-count'>
                {totalAmount === 0 || getTotalDiscount() === 0 ? (
                  0
                ) : (
                  <Suspense fallback={<span>…</span>}>
                    <DiscountText price={amountBeforeDiscount} discount={getTotalDiscount()} />
                  </Suspense>
                )}
              </div>
            </div>

            <hr />

            <div className='cart-total-details'>
              <p>{t('price')}</p>
              <p className='bill-count'>₩{totalAmount}</p>
            </div>

            <hr />

            <div className='cart-total-details'>
              <p>{t('formDeliveryCharge')}</p>
              <div className='bill-count'>
                {deliveryPrice === 0 ? (
                  <Suspense fallback={<span>₩3000</span>}>
                    <DiscountText price={3000} discount={3000} />
                  </Suspense>
                ) : (
                  deliveryPrice
                )}
              </div>
            </div>

            <hr />

            <div className='cart-total-details'>
              <b>{t('total')}</b>
              <b className='bill-count'>₩{totalAmount === 0 ? 0 : totalAmount + deliveryPrice}</b>
            </div>
          </div>

          <div className='cart-order-btns'>
            <button onClick={onClickPHandler}>{t('checkout')}</button>
            <button onClick={handleShowBill}>{t('viewReceipt')}</button>
          </div>
        </div>

        <div className='cart-promocode'>
          <div data-aos='fade-right' className='delivery-charge-discount'>
            <h4>{t('upto100k')} + </h4>
            <Suspense fallback={<span>₩3000</span>}>
              <DiscountText price={3000} discount={3000} />
            </Suspense>
            <br />
            <div className='hr'></div>
            <h2>{t('freeDelivery')}</h2>
          </div>

          {totalAmount > 100000 && (
            <div data-aos='fade-right' className='delivery-charge-discount gift-card'>
              <h4>{t('upto100k')} + </h4>
              <h1>{t('freeGiftReceived')}</h1>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'start',
                  alignItems: 'center',
                  gap: '5px',
                  color: '#fff'
                }}
              >
                <p>{t('claimGiftInstruction')}</p> <ChevronRight className='icon' size={20} />
              </div>
              <img className='gift-card-image' src={assets.giftImage} loading='lazy' alt='gift' />
            </div>
          )}
        </div>
      </div>

      <br />
      <br />

      <h2 className='food-display-title'>{t('findRelated')}</h2>

      <div className='food-display-list'>
        <Suspense fallback={<div style={{ padding: 12 }}>{t('Loading')}…</div>}>
          {relatedItems.slice(0, visibleCount).map((it) => {
            if (!it || !it._id || !it.name || !Number.isFinite(Number(it.price))) return null;
            return (
              <FoodItem
                key={it._id}
                id={it._id}
                name={it.name}
                description={it.description}
                price={Number(it.price)}
                image={it.image}
                category={it.category}
                discount={Number(it.discount) || 0}
              />
            );
          })}
        </Suspense>
      </div>

      {/* View more button */}
      {visibleCount < relatedItems.length && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
          <button
            onClick={handleViewMore}
            className='view-more-btn'
            aria-label='view more related items'
          >
            {t('View more')} ({Math.min(PAGE_SIZE, relatedItems.length - visibleCount)})
          </button>
        </div>
      )}
    </div>
  );
};

export default Cart;

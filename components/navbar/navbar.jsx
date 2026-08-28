import React, { useContext, useState ,useEffect} from 'react'
import './navbar.css'
import { assets } from "../../src/assets/assets";
import { Link, Links } from 'react-router-dom';
import { StoreContext } from '../../context/StoreContext';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Language from '../Language/Language';
import axios from 'axios';

import {
  faCartShopping,
  faUser
} from "@fortawesome/free-solid-svg-icons";
import { t } from 'i18next';

const Navbar = ({ setShowLogin }) => {

  const { token, food_list, cartItems, url } = useContext(StoreContext);
  const [version, setVersion] = useState("");

  const fetchVersion = async () => {
    try {
      // const res = await axios.get(`${url}/api/version/latest`);
      setVersion("0.5"); // backend returns { version: "1.0.0" }
    } catch (err) {
      console.error("Error fetching version:", err);
      setVersion("1.0.0");
    }
  };

  useEffect(() => {
    fetchVersion();
  }, []);

  const handleShowLogin = () => {
    setShowLogin(true);
  }
  return (
    <div>
      <div className="navbar" id='top'>

        <Link to="https://www.rasarahasa.com" className='logo-container'>
         <img data-aos="fade-down" className="logo-img" src={assets.logoMain} alt="logo image" /> 
        <div style={{height:"100%", marginTop:"auto", color:"#757575"}}>
          <p>{version}</p>
          </div> 
          </Link>
          
        <div className="content-remain">
          <Link to='/notification' className='notification-icon'>
            <img src={assets.notify_bell} height={35} />
          </Link>
          <Language />

        </div>
        <div className="btn-container flex-row">
          <Link to='/track' className="track-orders">
            <img className='track-order-image' src={assets.trackTruck} alt="track-order" />
            <p>{t("tracking")}</p>
          </Link>
          <Link to='/Cart' className='cart-button' >

            <div className="cart-button-left">
              <FontAwesomeIcon data-aos="fade-down" icon={faCartShopping} />
              {t("cart")}

            </div>

            <div className="grid-cart">
              {Array.from({ length: 4 }).map((_, index) => {
                const validItems = food_list?.filter(item => cartItems[item._id] > 0);
                const item = validItems[index];

                return (
                  <div key={item ? item._id : index}>
                    <div className="quick-item-cart-button">
                      {item ? (
                        <img src={item.image || ""} />
                      ) : (
                        <img />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

          </Link>

          {token
            ? <Link data-aos="fade-down" className='profile-button' to='/Profile'> <FontAwesomeIcon icon={faUser} ></FontAwesomeIcon></Link>
            : <div data-aos="fade-down" className='profile-button' onClick={handleShowLogin}> <FontAwesomeIcon icon={faUser} ></FontAwesomeIcon> </div>}
        </div>

      </div>
      <br />
    </div>
  )
}

export default Navbar;



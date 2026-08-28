import React , {useRef}from 'react'
import './ExploreMenu.css'
import { useTranslation } from "react-i18next";
import "../../../src/i18n";
import { assets } from '../../../src/assets/assets';
import { useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChevronLeft, faChevronRight, faStar } from '@fortawesome/free-solid-svg-icons'


const ExploreMenu = ({ category, setCategory }) => {
  const { t, i18n } = useTranslation();
  const scrollContainerRef = useRef(null);
  const menu_list = [
    {
      menu_name: t("menuKitchenItems"),
      menu_image: assets.menu_1,
      value: "Kitchen Items /Utensils"
    },
    {
      menu_name: t("instantFoods"),
      menu_image: assets.menu_2,
      value: "Instant Foods"
    },
    {
      menu_name: t("menuSpices"),
      menu_image: assets.menu_3,
      value: "Spices"
    },
    {
      menu_name: t("menuTea"),
      menu_image: assets.menu_5,
      value: "Tea & Milk Powder"
    },
    {
      menu_name: t("menuBiscuit"),
      menu_image: assets.menu_6,
      value: "Biscuits"
    },
    {
      menu_name: t("dryFish"),
      menu_image: assets.dryFishImg,
      value: "Dry Fish"
    },
    {
      menu_name: t("cosmetics"),
      menu_image: assets.cosmeticImg,
      value: "Cosmetics"
    },
    {
      menu_name: t("cleaningItems"),
      menu_image: assets.cleaningImg,
      value: "Cleaning Items"
    },

    {
      menu_name: t("drinks"),
      menu_image: assets.menu_11,
      value: "Drinks"
    },
    {
      menu_name: t("menuVegetables"),
      menu_image: assets.menu_7,
      value: "Vegetables & Fruits"
    },
    {
      menu_name: t("menuMeatAndFish"),
      menu_image: assets.menu_8,
      value: "Meat & Fish"
    },
    {
      menu_name: t("frozenFoods"),
      menu_image: assets.menu_13,
      value: "Roti, Paratha, Frozen Food"
    },
    {
      menu_name: t("menuGrainsAndRice"),
      menu_image: assets.menu_9,
      value: "Grains & Rice"
    },
    // {
    //   menu_name: t("menuFruits"),
    //   menu_image: assets.menu_10,
    //   value:"Vegetables & Fruits"

    // },
    {
      menu_name: t("bottledAndCannedFood"),
      menu_image: assets.cannedItemImg,
      value: "Bottles & Canned Food"
    },
    {
      menu_name: t("groceries"),
      menu_image: assets.groceriesImg,
      value: 'Groceries'
    }
  ]
  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: -300,
        behavior: 'smooth'
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: 300,   
        behavior: 'smooth'
      });
    }
  };
  useEffect(() => {
    console.log(category);
  }, [category]);
  return (
    <div className='exploreMenu' id='exploreMenu'>
      <h1 data-aos="fade-up" className='explore-title-text'>{t("explore")}</h1>
      <p data-aos="fade-up" className='exploreMenu-text'>
        {t("organized")}
      </p>

      {/* Navigation Buttons */}
      <button className="scroll-btn scroll-btn-left category" onClick={scrollLeft}>
        <FontAwesomeIcon icon={faChevronLeft} />
      </button>

      <div id='exploreMenu-List'
              ref={scrollContainerRef} className="exploreMenu-List">
        {menu_list.map((item, index) => {
          return (
            <a data-aos="fade-up" data-aos-delay={index * 100} href='#food-display-list' onClick={() => { setCategory(prev => prev === item.value ? "All" : item.value) }} key={index} className="exploreMenu-List-Item">
              <img className={category === item.menu_name ? "active" : " "} src={item.menu_image} alt={`${item.menu_name}-img`} />
              <p className={category === item.menu_name ? "active2" : " "}>{item.menu_name}</p>
            </a>
          )
        })}
      </div>
      <button className="scroll-btn scroll-btn-right category" onClick={scrollRight}>
        <FontAwesomeIcon icon={faChevronRight} />
      </button>

      <div className="scroll-indicator">
        <div className="indicator-track">
          <div className="indicator-thumb"></div>
        </div>
        <span className="scroll-hint">Scroll to explore more</span>
      </div>
      {/* <hr /> */}
    </div>
  )
}

export default ExploreMenu;

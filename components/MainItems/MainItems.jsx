import React, { useContext, useEffect, useState } from "react";
import "./MainItems.css";
import { StoreContext } from "../../context/StoreContext";
import FoodItem from "../FoodItem/FoodItem";
import { assets } from "../../src/assets/assets";
import { useTranslation } from "react-i18next";
import axios from "axios";

const MainItems = () => {
  const { url } = useContext(StoreContext);
  const { t } = useTranslation();

  // Store fetched items
  const [byCate, setByCate] = useState({
    vegetablesFruits_list: [],
    spices_list: [],
    meat_list: [],
    drinks_list: [],
  });

  // Store how many items to show per category
  const [showCount, setShowCount] = useState({
    vegetablesFruits: 10,
    spices: 10,
    meat: 10,
    drinks: 10,
  });

  // Fetch category items
  const fetchItems = async (category) => {
    try {
      const response = await axios.post(`${url}/api/food/byCate`, { category });
      return response.data.data;
    } catch (error) {
      console.error("Error fetching category items:", error);
      return [];
    }
  };

  // Load categories progressively
  useEffect(() => {
    const loadAllCategories = async () => {
      const vegetablesFruits = await fetchItems("Vegetables & Fruits");
      const spices = await fetchItems("Spices");
      const meat = await fetchItems("Meat & Fish");
      const drinks = await fetchItems("Drinks");

      setByCate({
        vegetablesFruits_list: vegetablesFruits,
        spices_list: spices,
        meat_list: meat,
        drinks_list: drinks,
      });
    };

    loadAllCategories();
  }, [url]);

  // Show more handler
  const handleShowMore = (categoryKey) => {
    setShowCount((prev) => ({
      ...prev,
      [categoryKey]: prev[categoryKey] + 10,
    }));
  };

  // Render food section dynamically
  const renderSection = (title, desc, image, list, showKey) => (
    <div className={`${title}-section`} id={`${title}-section`}>
      <div data-aos="fade-up" className="rs-slide s">
        <div className="top-image">
          <img src={image} alt={title} />
        </div>
        <div className="bottom-contents">
          <h1>{title}</h1>
          <p>{desc}</p>
        </div>
      </div>
      <div className="food-display-list">
        {list.slice(0, showCount[showKey]).map((item, index) => (
          <FoodItem
            key={index}
            id={item._id}
            name={item.name}
            description={item.description}
            price={item.price}
            image={item.image}
            image2={item.image2}
            image3={item.image3}
            category={item.category}
            discount={item.discount}
            stock={item.stock}
            rating={item?.rating}

          />
        ))}
      </div>
      <center>

      {list.length > showCount[showKey] && (
        <button
        className="show-more-btn"
        onClick={() => handleShowMore(showKey)}
        >
          {t("viewMore")}
        </button>
      )}
      </center>
    </div>
  );

  return (
    <div className="main-items-container">
      {renderSection(
        t("vegetablesFruits"),
        t("descVegFruits"),
        assets.vegetable,
        byCate.vegetablesFruits_list,
        "vegetablesFruits"
      )}
      {renderSection(
        t("spicesMasala"),
        t("descSpices"),
        assets.species,
        byCate.spices_list,
        "spices"
      )}
      {renderSection(
        t("meatFish"),
        t("descMeatFish"),
        assets.meat,
        byCate.meat_list,
        "meat"
      )}
      {renderSection(
        t("coldDrinks"),
        t("descDrinks"),
        assets.drinks,
        byCate.drinks_list,
        "drinks"
      )}
    </div>
  );
};

export default MainItems;

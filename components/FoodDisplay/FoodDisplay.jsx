import React, { useContext, useState, useMemo } from "react";
import "./FoodDisplay.css";
import { StoreContext } from "../../context/StoreContext";
import FoodItem from "../FoodItem/FoodItem";
import MainItems from "../MainItems/MainItems";
import { useTranslation } from "react-i18next";
import { X } from 'lucide-react';

const FoodDisplay = ({ category, setCategory }) => {
  const { t } = useTranslation();
  const { food_list, url } = useContext(StoreContext);

  // Number of items visible
  const [visibleCount, setVisibleCount] = useState(10);

  // Filter items only once per category change (for better performance)
  const filteredList = useMemo(() => {
    return category === "All"
      ? food_list
      : food_list.filter((item) => item.category === category);
  }, [category, food_list]);

  // Slice items to show only visible ones
  const displayedItems = filteredList.slice(0, visibleCount);

  // Handle "View More / See Less" button click
  const handleToggle = () => {
    if (visibleCount < filteredList.length) {
      // Show 10 more items
      setVisibleCount((prev) => prev + 10);
    } else {
      // Collapse back to 10
      setVisibleCount(10);
    }
  };

  return (
    <div className="food-display" id="food-display">
      <hr
        style={{
          margin: "0",
          marginTop: "20px",
          marginBottom: "20px",
          height: "2px",
          backgroundColor: "#e2e2e2",
          border: "none",
        }}
      />
      <MainItems />
      
      <h2 className="food-display-title2">{t("topItems")}</h2>
      {
        category && category!=="All" && (
          <div className="category-clear-container">
            <p>{t('showingResults')}</p>
            <div className="cate-close-btn" onClick={()=> setCategory("All")}>
              <h2>{category}</h2>
              <X className="icon" size={20}/>
            </div>
          </div>
        )
      }
      <div id="food-display-list" className="food-display-list">
        {displayedItems.map((item, index) => (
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
            stockCount={item?.stockCount}
            rating={item?.rating}
          />
        ))}
      </div>
      <center>
        {/* Show button only if there are more than 10 items */}
        {filteredList.length > 10 && (
          <button className="view-more-btn" onClick={handleToggle}>
            {visibleCount < filteredList.length
              ? t("viewMore") || "View More"
              : t("seeLess") || "See Less"}
          </button>
        )}
      </center>
    </div>
  );
};

export default FoodDisplay;

import React, { useEffect, useState } from 'react';
import './Stock.css';

const Stock = ({ value }) => {
  const [text, setText] = useState('');

  useEffect(() => {    
    if (value > 500) {
      setText('500+ items in stock.');
    } else if (value > 200 && value <= 300) {
      setText('200+ items in stock.');
    } else if (value > 100 && value <= 200) {
      setText('100+ items in stock.');
    } else if (value > 10 && value <= 100) {
      setText(`${value} items in stock.`);
    } else if (value > 0 && value <= 10) {
      setText(`${value} items in stock.`);
    } else if (value = 0) {
      setText('Out of stock.');
    }else if (value===''){
      setText('Out of stock.')
    }
     else {
      setText('Out of stock.');
    }
  }, [value]);

  return (
    <div className="stock-container">
      <p>{text}</p>
    </div>
  );
};

export default Stock;

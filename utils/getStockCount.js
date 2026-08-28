
// utils/getStockCount.js
import { StoreContext } from "../context/StoreContext";
export const getStockCount = async (itemId) => {
  const url = StoreContext.url;
  try {
    console.log(url,"is ur;");
    const response = await fetch('https://sdsrasarahasa.vercel.app/api/food/get/stock', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ itemId }),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Failed to fetch stock count');
    }

    return data.stockCount; // returns the stock count number
  } catch (error) {
    console.error('Error fetching stock count:', error.message);
    return null; // or handle differently in your UI
  }
};


import { createContext, useEffect, useCallback, useState, useMemo } from "react";
import { our_product, deliveryAddress, assets, food_list } from "../src/assets/assets";
import axios from "axios";
import { isTokenExpired } from "../src/hooks/auth.js";
import { toast } from "react-toastify";
import i18n from "../src/i18n.js";

export const StoreContext = createContext("null");

const StoreContextProvider = (props) => {
    // ------------------------------ //
    // ✅ STATE MANAGEMENT
    // ------------------------------ //
    const [food_list, setFoodList] = useState([]);
    const [activeAddress, setActiveAddress] = useState("");
    const [orderHistory, setOrderHistory] = useState([]);
    const [activeLang, setActiveLang] = useState("");
    const [userData, setUserData] = useState({});
    const [cartItems, setCartItems] = useState({});
    const [msgNotify, setMsgNotify] = useState('');
    const [token, setToken] = useState("");
    const [langauge, setLanguage] = useState("ko");
    const [historyItemsId, setHistoryItemsId] = useState([]);
    const [myMessage, setMyMessage] = useState([]);
    const [showChat, setShowChat] = useState(false);
    const [showFooter, setShowFooter] = useState(true);
    const [showPolicies, setShowPolicies] = useState(false);
    const [giftMode, setGiftMode] = useState(false);
    const [orderInfo, setOrderInfo] = useState({});
    const [showDetails, setShowDetails] = useState({
        id: ""
    });
    const [productMsg, setProductMsg] = useState({
        productId: "",
        name: "",
        price: "",
        discount: "",
        image: "",
    });
    // Family Pack States
    const [familyPacks, setFamilyPacks] = useState([]);
    const [packPage, setPackPage] = useState(1);
    const [hasMorePacks, setHasMorePacks] = useState(true);
    const [loadingPacks, setLoadingPacks] = useState(false);

    const url = "https://sdsrasarahasa.vercel.app";
    // const url = "http://localhost:5000";
    // const url = "https://sdsserver.onrender.com";
    // const url = 'secondserver.up.railway.app'
    // const url = "https://sdssecondserver.vercel.app"

    // ------------------------------ //
    // ✅ FETCH DATA FUNCTIONS
    // ------------------------------ //
    const fetchFoodList = async () => {
        try {
            const cached = localStorage.getItem("food");
            const { data } = await axios.get(`${url}/api/food/list`);
            setFoodList(data.data);
            localStorage.setItem("food", JSON.stringify(data.data));
        } catch (err) {
            console.error("Error fetching food list:", err.message);
        }
    };

    useEffect(() => {
        fetchFoodList();
    }, []);

    // ------------------------------ //
    // ✅ LANGUAGE HANDLING
    // ------------------------------ //
    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
        setActiveLang(lng);
        localStorage.setItem("lang", lng);
    };

    useEffect(() => {
        const savedLang = localStorage.getItem("lang");
        if (savedLang) {
            setActiveLang(savedLang);
            changeLanguage(savedLang);
        } else {
            setActiveLang("en");
        }
    }, []);

    // --- Fetch Family Packs (Same logic as staff) ---
    const fetchFamilyPacks = useCallback(async (pageNo = 1) => {
        if (loadingPacks) return;
        setLoadingPacks(true);
        try {
            const response = await axios.get(`${url}/api/family-pack?page=${pageNo}`);
            if (response.data.success) {
                const newPacks = response.data.data;

                setFamilyPacks((prev) => {
                    // Avoid duplicates
                    const existingIds = new Set(prev.map(p => p._id));
                    const uniqueNewPacks = newPacks.filter(p => !existingIds.has(p._id));
                    return pageNo === 1 ? newPacks : [...prev, ...uniqueNewPacks];
                });

                setHasMorePacks(pageNo < response.data.totalPages);
                setPackPage(pageNo);
            }
        } catch (error) {
            console.error("Error fetching family packs:", error);
        } finally {
            setLoadingPacks(false);
        }
    }, [loadingPacks]);

    // Initial Data Load
    useEffect(() => {
        async function loadData() {
            // await fetchFoodList(); // your existing food fetch
            await fetchFamilyPacks(1); // Load first page of packs
        }
        loadData();
    }, []);

    // ------------------------------ //
    // ✅ CART LOGIC
    // ------------------------------ //

    // Helper to find an item in either food_list or familyPacks
    const findProduct = (id) => {
        const foodItem = food_list.find((item) => String(item._id) === String(id));
        if (foodItem) return foodItem;
        return familyPacks.find((pack) => String(pack._id) === String(id));
    };

    const addToCart = async (itemId) => {
        try {
            // Search in both lists unitedly
            const selectedItem = findProduct(itemId);

            if (!selectedItem) {
                console.error("Item not found in food list or family packs");
                return;
            }

            // Check stock (handles both individual items and packs)
            if (selectedItem.stockCount <= 0) {
                toast.error("Out of stock!");
                return;
            }

            // Update local cart state
            setCartItems((prev) => ({
                ...prev,
                [itemId]: (prev[itemId] || 0) + 1,
            }));

            // Sync with backend if token exists
            if (token) {
                await axios.post(
                    `${url}/api/cart/add`,
                    { itemId },
                    { headers: { Authorization: `Bearer ${token}` }, }
                );
            }
        } catch (error) {
            console.error("Error adding to cart:", error);
            toast.error("Failed to add to cart.");
        }
    };

    const removeFromCart = async (itemId) => {
        setCartItems((prev) => {
            const newQty = Math.max((prev[itemId] || 1) - 1, 0);
            // If quantity becomes 0, you might want to delete the key, 
            // but keeping your existing Math.max logic:
            return { ...prev, [itemId]: newQty };
        });

        if (token) {
            try {
                await axios.post(
                    `${url}/api/cart/remove`,
                    { itemId },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
            } catch (err) {
                console.error("Backend remove failed:", err);
            }
        }
    };

    const getTotalCartAmount = useMemo(() => {
        return () => {
            let amountBeforeDiscount = 0;
            let totalAmount = 0;
            let deliveryPrice = 3000;

            for (const itemId in cartItems) {
                if (cartItems[itemId] > 0) {
                    // Find info from either list
                    const itemInfo = findProduct(itemId);

                    if (!itemInfo) continue;

                    const quantity = cartItems[itemId];
                    amountBeforeDiscount += itemInfo.price * quantity;
                    // Subtract discount (works for both items and packs now)
                    totalAmount += (itemInfo.price - (itemInfo.discount || 0)) * quantity;
                }
            }

            if (totalAmount >= 100000 || totalAmount === 0) deliveryPrice = 0;

            return [totalAmount, amountBeforeDiscount, deliveryPrice];
        };
    }, [cartItems, food_list, familyPacks]); // Added familyPacks to dependencies

    const getTotalDiscount = useMemo(() => {
        return () => {
            let totalDiscount = 0;
            for (const itemId in cartItems) {
                if (cartItems[itemId] > 0) {
                    const itemInfo = findProduct(itemId);
                    if (itemInfo && itemInfo.discount) {
                        totalDiscount += itemInfo.discount * cartItems[itemId];
                    }
                }
            }
            return totalDiscount;
        };
    }, [cartItems, food_list, familyPacks]); // Added familyPacks to dependencies



    const loadCartData = async (token) => {
        try {
            const res = await axios.post(`${url}/api/cart/get`, {}, { headers: { Authorization: `Bearer ${token}` }, });
            setCartItems(res.data.cart);
        } catch (err) {
            console.error("Cart load failed:", err.message);
        }
    };



    const loadUserData = async (token) => {
        try {
            const { data } = await axios.get(`${url}/api/user/get`, { headers: { Authorization: `Bearer ${token}` }, });
            setUserData(data.user);
            localStorage.setItem("userInfo", JSON.stringify(data.user));

            const active = data.user.address?.find((obj) => obj.active);
            if (active) setActiveAddress(active.address);
        } catch (error) {
            console.error("Error loading user data:", error.message);
        }
    };

    const upadateAddress = async (index, address, active) => {
        try {
            const res = await axios.post(
                `${url}/api/address/update`,
                { index, newAddress: { address, active } },
                { headers: { Authorization: `Bearer ${token}` }, }
            );
            if (res.data.success) {
                toast.success("Default address updated.");
                await loadUserData(token);
            }
        } catch (err) {
            console.error("Address update failed:", err.message);
        }
    };

    const loadOrderHistory = async (token) => {
        try {
            const res = await axios.get(`${url}/api/history/get`, { headers: { Authorization: `Bearer ${token}` }, });
            setOrderHistory(res.data.orderHistory);
            setHistoryItemsId(res.data.keys);
        } catch (err) {
            console.error("Error loading history:", err.message);
        }
    };

    const loadMyMessage = async (token) => {
        try {
            const res = await axios.get(`${url}/api/chat/me`, { headers: { Authorization: `Bearer ${token}` }, });
            setMyMessage(res.data.data);
            if (!myMessage || myMessage.length === 0) return;

            // Get the latest (last) message
            const latestMsg = myMessage[myMessage.length - 1];

            if (latestMsg.senderType === "admin") {
                // Format createdAt time: Month Day, HH:MM
                const created = new Date(latestMsg.createdAt);
                const formattedTime = created.toLocaleString("en-US", {
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                });
                setMsgNotify(`There is a message at (${formattedTime}) from admin you haven’t replied.`)
            } else {
                setMsgNotify("");
            }

        } catch (err) {
            console.error("Error loading messages:", err.message);
        }
    };


    // ------------------------------ //
    // ✅ OPTIMIZED INITIAL LOAD
    // ------------------------------ //
    useEffect(() => {
        const tokenFromStorage = localStorage.getItem("token");
        if (tokenFromStorage && !isTokenExpired(tokenFromStorage)) {
            setToken(tokenFromStorage);
        } else {
            localStorage.removeItem("token");
            localStorage.removeItem("userInfo");
        }

        // fetchFoodList(); 
        // fetch immediately but async
    }, []);

    useEffect(() => {
        if (!token) return;
        loadMyMessage(token),
            // Run multiple async requests in parallel for speed
            Promise.all([
                loadCartData(token),
                loadUserData(token),
                loadOrderHistory(token),
            ]).catch((err) => console.error("Initial load error:", err.message));
        getTotalCartAmount()
    }, [token]);

    // ------------------------------ //
    // ✅ CONTEXT EXPORT
    // ------------------------------ //
    const contextValue = useMemo(
        () => ({
            food_list,
            setFoodList,
            our_product,
            cartItems,
            addToCart,
            loadOrderHistory,
            loadCartData,
            deliveryAddress,
            activeAddress,
            changeLanguage,
            orderHistory,
            setCartItems,
            removeFromCart,
            getTotalCartAmount,
            getTotalDiscount,
            activeLang,
            setActiveLang,
            url, fetchFoodList,
            token,
            setToken,
            langauge,
            setLanguage,
            upadateAddress,
            userData,
            setUserData,
            loadUserData,
            setActiveAddress,
            historyItemsId,
            loadMyMessage,
            showDetails,
            setShowDetails,
            myMessage,
            showChat,
            setShowChat,
            showFooter,
            setShowFooter,
            productMsg, setGiftMode, giftMode,
            setProductMsg,
            showPolicies,
            setShowPolicies, msgNotify, setMsgNotify,
            orderInfo, setOrderInfo,
            familyPacks, fetchFamilyPacks,
            hasMorePacks,
            loadingPacks,
            packPage,
            // Helper to load next page from components
            loadMorePacks: () => fetchFamilyPacks(packPage + 1)
        }),
        [
            food_list,
            cartItems,
            token,
            userData,
            orderHistory,
            myMessage,
            showChat,
            showFooter,
            showPolicies,
            activeAddress,
            activeLang,
            //   pointsData,
        ]
    );

    return <StoreContext.Provider value={contextValue}>{props.children}</StoreContext.Provider>;
};

export default StoreContextProvider;

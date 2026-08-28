import React, { useState, useEffect, useContext } from 'react'
import Navbar from "../components/navbar/navbar";
import { Route, Routes, useNavigate, useLocation, Link } from 'react-router-dom';
import Home from './pages/Home/Home'
import Cart from './pages/Cart/Cart';
import PlaceOrder from './pages/PlaceOrder/PlaceOrder'
import Footer from '../components/Footer/Footer';
import Login from '../components/LoginPopup/Login';
import Details from './pages/Details/Details';
import FloatBox from '../components/FloatBox/FloatBox';
import SearchBox from '../components/SearchBox/SearchBox';
import ResetPassword from './pages/ResetPass/ResetPass';
import BottomNavigation from '../components/BottomNavigation/BottomNavigation';
import Profile from './pages/Profile/Profile';
import Chat from './pages/Chat/Chat';
import Bill from '../components/Bill/Bill';
import CatView from './pages/Category/CatView';
import useAOS from "./hooks/useAOS";
import AOS from "aos";
import "react-toastify/dist/ReactToastify.css";
import Notification from "./pages/Notification/Notification.jsx";
import { ToastContainer } from "react-toastify";
import "aos/dist/aos.css";
import Tracking from './pages/Tracking/Tracking';
import { isTokenExpired } from "./hooks/auth.js";
import Lang from "./pages/NokMart/Lang/Lang.jsx"
import Topbar from '../components/Topbar/Topbar.jsx';
import HelpCenter from './pages/HelpCenter/HelpCenter.jsx';
import FoodReels from "./pages/Reels/FoodReels.jsx";
import { StoreContext } from '../context/StoreContext.jsx';
import { X } from 'lucide-react';
import Gift from '../components/Gift/Gift.jsx';
// import { inject } from '@vercel/analytics-react';
import { tossRoutes } from "./TossRoutes.jsx";
import PaymentResult from '../components/PaymentResult/PaymentResult';
import DirectCard from './pages/DirectCard/DirectCard';
import PaymentSuccess from '../components/PaymentResult/PaymentSuccess'
import PaymentFailed from '../components/PaymentResult/PaymentFailed'
import AccountDeletion from './pages/Delete/AccountDeletion';
import CancelDeletionLogin from '../components/CancelDeletion/CancelDeletionLogin.jsx';
import AllPacks from './pages/FamilyPack/AllPacks';
import FamilyPackDetail from '../src/pages/Details/FamilyPackDetail.jsx'
const App = () => {
  const [showLogin, setShowLogin] = useState(false);
  const [showBill, setShowBill] = useState(false);
  const [showGiftCard, setShowGiftCard] = useState(false);
  const [giftSeen, setGiftSeen] = useState(false);
  const [billData, setBillData] = useState(null);
  const [resetPass, setResetPass] = useState(false);
  const [showBottomNav, setshowBottomNav] = useState(false);
  const [showNotice, setShowNotice] = useState(true)
  const [tid, setTid] = useState("");
  const { showChat, showFooter,fetchFamilyPacks, setShowFooter, cartItems, food_list, loadMyMessage, msgNotify, setMsgNotify, getTotalCartAmount } = useContext(StoreContext);
  useAOS();

  const location = useLocation();
  const token = localStorage.getItem("token");
  let showMsgNotify = true
  useEffect(() => {
    async function loadData() {
      // await fetchFoodList(); // your existing food fetch
      await fetchFamilyPacks(1); // Load first page of packs
    }
    loadData();
  }, []);
  useEffect(() => {
    AOS.refresh(); // refresh when route changes

    if (!token || isTokenExpired(token)) {
      localStorage.removeItem("token");
      setShowLogin(true);   // ✅ show login page
    }
    loadMyMessage(token);
    if (location.pathname === "/Chat") {
      setShowFooter(false);
    } else {
      setShowFooter(true);
    }
    if (location.pathname.includes("/reset")) {
      setShowLogin(false);
    }
    console.log(location.pathname);

  }, [location.pathname]);

  useEffect(() => {
    if (showLogin) {
      setshowBottomNav(false)
    } else {
      setshowBottomNav(true)
    }
  }, [showLogin]);

  useEffect(() => {
    getTotalCartAmount()
    const [totalAmount] = getTotalCartAmount();
    setShowGiftCard(totalAmount >= 100000 && !giftSeen);
  }, [cartItems, food_list]);

  return (
    <div className={`app ${location.pathname === "/PlaceOrder" ? "set-back" : ""}`}>
      <ToastContainer
        position="top-right"   // other: top-left, bottom-right, bottom-left
        autoClose={3000}       // auto close in ms
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"        // light, dark, colored
      />
      {showLogin ? <Login resetPass={resetPass} setResetPass={setResetPass} setShowLogin={setShowLogin}></Login> : <></>}

      {showBill && <Bill setShowBill={setShowBill} data={billData} />}
      {showBottomNav ?
        <BottomNavigation setShowLogin={setShowLogin}></BottomNavigation> : <></>
      }
      <FloatBox />

      <Topbar />
      <Navbar setShowBill={setShowBill} setShowLogin={setShowLogin}></Navbar>
      {msgNotify?.length > 1 && (
        // 
        <div style={{ display: showNotice ? "block" : "none" }}>
          <div className="msgNotify" >
            <p>{msgNotify}</p> <Link to='/Chat'>view message</Link>  <X onClick={() => setShowNotice(!showNotice)} className='icon' size={24} />
          </div>
        </div>
      )}
      <Routes>
        <Route path='/' element={<Home />}></Route>
        <Route path="/Cart" element={<Cart setShowBill={setShowBill} setShowLogin={setShowLogin} setBillData={setBillData} />} />
        <Route path='/PlaceOrder' element={<PlaceOrder setShowLogin={setShowLogin} />}></Route>
        <Route path='/Details/:id' element={<Details />}></Route>
        <Route path='/Profile' element={<Profile resetPass={resetPass} setResetPass={setResetPass} ></Profile>}></Route>
        <Route path='/catview' element={<CatView></CatView>}></Route>
        <Route path='/Chat' element={<Chat setShowLogin={setShowLogin}  ></Chat>}></Route>
        <Route path='/track' element={<Tracking setShowBill={setShowBill} setBillData={setBillData} ></Tracking>}></Route>
        <Route path="/reset/:token" element={<ResetPassword></ResetPassword>}></Route>
        <Route path="/notification" element={<Notification></Notification>}></Route>
        <Route path='/search' element={<SearchBox />}>  </Route>
        <Route path='/lang' element={<Lang />}></Route>
        <Route path='/helpcenter' element={<HelpCenter />}></Route>
        <Route path='/payment/success' element={<PaymentSuccess />}></Route>
        <Route path='/payment/fail' element={<PaymentFailed />}></Route>
        <Route path="/portone/complete" element={<PaymentResult />} />
        <Route path="/delete-account" element={<AccountDeletion />} />
        <Route path='/cardpay' element={<DirectCard></DirectCard>}></Route>
        <Route path='/account-deletion-cancel' element={<CancelDeletionLogin message_request={"Login to cancel the account deletion request."} />}></Route>
        <Route path='/allPacks' element={<AllPacks />} />

        <Route path="/family-pack/:id" element={<FamilyPackDetail />} />
        {/*  */}
        {tossRoutes}
      </Routes>
      {showGiftCard ?
        <Gift setGiftSeen={setGiftSeen} setShowGiftCard={setShowGiftCard} /> : <></>
      }
      {
        showFooter ? <Footer></Footer> : <div><br /> <br /><h1> - </h1></div>
      }

    </div>
  )
}

export default App

import React, { useContext, useState } from 'react'
import './Home.css'
import Header from '../../../components/header/Header'
import ExploreMenu from '../../../components/header/ExploreMenu/ExploreMenu'
import FoodDisplay from '../../../components/FoodDisplay/FoodDisplay'
import Highlight from '../../../components/Highlight/Highlight'
import Address from '../../../components/Location/Address'
import AppDownload from '../../../components/AppDownload/AppDownload'
import Offer from '../../../components/Offer/Offer'
import SearchOnly from "../../../components/SearchOnly/SearchOnly.jsx";
import RotatingSlider from '../../../components/RotateSlide/RotatingSlide'
import NewYearBanner from '../../../components/NewYearBanner/NewYearBanner.jsx'
import FamilyPackCard from '../FamilyPack/FamilyPackCard'
import { StoreContext } from '../../../context/StoreContext'
import { Link } from 'react-router-dom'

const Home = () => {
  const [category, setCategory] = useState("All");
  const { familyPacks } = useContext(StoreContext);
  return (
    <div className='main-home'>
      <div className="padded-layout">

        <Header></Header>
        <br />
        <br />
        <NewYearBanner></NewYearBanner>
        <Offer></Offer>
        <br />
        <br />
        <SearchOnly></SearchOnly>
        <ExploreMenu category={category} setCategory={setCategory}></ExploreMenu>
        <RotatingSlider></RotatingSlider>
        {/* <Highlight></Highlight> */}

        {/* //========= Family Packs Section =========// */}

        <div className="home-family-bundle-section">
          <div className="container">
            <div className="bundle-header">
              <div className="bundle-titles">
                <span className="subtitle">Special Deals</span>
                <h2>Family Pack Bundles</h2>
              </div>
              <Link to="/allPacks" className="explore-more-link">
                View All Packs <span>→</span>
              </Link>
            </div>

            <div className="family-packs-grid">
              {familyPacks.slice(0, 4).map((pack) => (
                <FamilyPackCard key={pack._id} {...pack} id={pack._id} />
              ))}
            </div>
          </div>
        </div>
        <FoodDisplay category={category} setCategory={setCategory}></FoodDisplay>
        <AppDownload></AppDownload>
      </div>
      <Address></Address>
    </div>
  )
}

export default Home;

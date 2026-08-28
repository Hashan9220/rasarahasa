import React, { useContext, useState, useMemo } from 'react';
import { StoreContext } from '../../../context/StoreContext';
import FamilyPackCard from './FamilyPackCard';
import './AllPacks.css';
import { useTranslation } from 'react-i18next';

const AllPacks = () => {
    const { t } = useTranslation();
    const { familyPacks, loadingPacks, hasMorePacks, loadMorePacks } = useContext(StoreContext);
    const [searchTerm, setSearchTerm] = useState("");

    // Filter packs based on search term
    const filteredPacks = useMemo(() => {
        return familyPacks.filter(pack =>
            pack.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            pack.description?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [familyPacks, searchTerm]);

    return (
        <div className="all-packs-page">
            {/* Search & Header Section */}
            <div className="search-wrapper">

            <div className="hero-content">
                <h1>{t("allFamilyBundles")}</h1>
                <p>{t("bundleSubtitle")}</p>
            </div>
            </div>
            {/* <section className="packs-hero">
          
          <div className="search-wrapper">
            <i className="fi fi-rr-search"></i>
            <input 
              type="text" 
              placeholder={t("searchPacksPlaceholder")} 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button className="clear-search" onClick={() => setSearchTerm("")}>✕</button>
            )}
          </div>
        </div>
      </section> */}

            {/* Grid Section */}
            <div className="packs-container">
                {filteredPacks.length > 0 ? (
                    <div className="packs-main-grid">
                        {filteredPacks.map((pack) => (
                            <FamilyPackCard
                                key={pack._id}
                                id={pack._id}
                                {...pack}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="no-results">
                        <img src="/assets/no-results.png" alt="No results" />
                        <h3>{t("noPacksFound")}</h3>
                        <p>{t("tryDifferentSearch")}</p>
                    </div>
                )}

                {/* Load More Button */}
                {hasMorePacks && !searchTerm && (
                    <div className="load-more-container">
                        <button
                            className="load-more-btn"
                            onClick={loadMorePacks}
                            disabled={loadingPacks}
                        >
                            {loadingPacks ? (
                                <span className="spinner"></span>
                            ) : t("loadMore")}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AllPacks;
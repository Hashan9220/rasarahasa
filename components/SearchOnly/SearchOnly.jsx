import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass
} from "@fortawesome/free-solid-svg-icons";
import { Link, Links } from 'react-router-dom';
import { useTranslation } from "react-i18next";

const SearchOnly = () => {
  const {t} = useTranslation(); 
  return (
    <div>
        <Link to='/search' onClick={()=> window.scrollTo(0,0)} className="search-box-1">

        <form >
          <div data-aos="fade-up" className="search">
            <input
              type="text"
              placeholder={t("search")+"..."}
              value={""}
              onChange={(e) => {
                
              }}
            />
            <button type="submit" className="button">
              <FontAwesomeIcon icon={faMagnifyingGlass}/>
            </button>
          </div>
        </form>

    
      </Link>
    </div>
  )
}

export default SearchOnly;

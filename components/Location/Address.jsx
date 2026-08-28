import { useState } from 'react'
import './Address.css'
import { useToast } from '../../context/ToastContext'
import { useTranslation } from 'react-i18next';
import { getImageUrl } from '../../src/utils/imageUtils.js';
import { assets } from '../../src/assets/assets';

const Address = () => {
    const { showToast } = useToast();
    const { t } = useTranslation();
    const [hoveredBox, setHoveredBox] = useState(null);

    const handleCopy = (text) => {
        navigator.clipboard.writeText(text)
            .then(() => showToast("Address copied to clipboard."))
            .catch(err => console.error("Failed to copy", err));

    };
    return (
        <div>
            <div className="basket">
                <div className="upper-svg">
                    <img src={assets.wave_1} alt="wave-design" />
                </div>

                <div className="main-address-contents">
                    <div className="text-title">
                        <h1 data-aos="fade-up" >{t("worldMart")}</h1>
                        <p data-aos="fade-up">{t("vf")}</p>
                    </div>
                    <br />
                    <br />
                    <div className="mart-address-box">
                        <div className="box box1"
                            onMouseEnter={() => setHoveredBox('box1')}
                            onMouseLeave={() => setHoveredBox(null)}>
                            <img src={assets.nongong_mart} alt="mart-img" />
                            <div className="text-content">
                                <h1>Noksan Mart</h1>
                                <div className="row">


                                    <a href="https://kko.kakao.com/lDBZdH3E1x" target='blank'><img src={assets.kakao_map} alt="kakao" /></a>
                                    <img
                                        src={assets.copy_image}
                                        alt="copy"
                                        onClick={() => handleCopy("부산광역시 강서구 녹산산단335로 24-8")}

                                    />
                                </div>

                            </div>
                        </div>
                        <div className="box box2"
                            onMouseEnter={() => setHoveredBox('box1')}
                            onMouseLeave={() => setHoveredBox(null)}>
                            <img src={assets.sachun_mart} alt="mart-img" />
                            <div className="text-content">
                                <h1>Sachon Mart</h1>
                                <div className="row">


                                    <a href="https://kko.kakao.com/30-SK05ci8" target='blank'><img src={assets.kakao_map} alt="kakao" /></a>
                                    <img
                                        src={assets.copy_image}
                                        alt="copy"
                                        onClick={() => handleCopy("경상남도 사천시 사천읍 평화1길 50")}

                                    />
                                </div>

                            </div>
                        </div>
                        <div className={`box box1 ${hoveredBox ? 'transform' : ''}`}>
                            <img src={assets.nongong_mart} alt="mart-img" />
                            <div className="text-content">
                                <h1>Nongong Mart</h1>
                                <div className="row">

                                    <a href="https://kko.kakao.com/6yjWYGI5mD" target='blank'><img src={assets.kakao_map} alt="kakao map" /></a>
                                    <img
                                        src={assets.copy_image}
                                        alt="copy"
                                        onClick={() => handleCopy("대구 달성군 논공읍 북리 824-8 1층")}
                                    />
                                </div>


                            </div>
                        </div>
                        <div className="box box2"
                            onMouseEnter={() => setHoveredBox('box3')}
                            onMouseLeave={() => setHoveredBox(null)}>
                            <img src={assets.geoge_mart} alt="mart-img" />
                            <div className="text-content">
                                <h1>Geoje Mart</h1>
                                <div className="row">


                                    <a href="https://kko.kakao.com/nLEYJ3LAmT" target='blank'><img src={assets.kakao_map} alt="kakao-map" /></a>
                                    <img
                                        src={assets.copy_image}
                                        alt="copy"
                                        onClick={() => handleCopy("경남 거제시 장평3로7길 13")}

                                    />
                                </div>

                            </div>
                        </div>

                    </div>
                    <br />
                    <br />
                    <br />
                    <div className="lower-svg">
                        <img src={assets.wave_2} alt="wave-design" />
                    </div>
                </div>
            </div>

        </div>

    )
}

export default Address;

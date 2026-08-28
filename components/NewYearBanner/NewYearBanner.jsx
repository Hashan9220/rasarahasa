import React, { useEffect, useMemo, useState } from "react";
import { Gift, Truck, Sparkles, Star } from "lucide-react";
import { assets } from "../../src/assets/assets";
import "./NewYearBanner.css";

const NewYearBanner = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const currentMonth = new Date().getMonth();
    const shouldShow = currentMonth === 11 || currentMonth === 0;
    setShow(shouldShow);
  }, []);

  // Fewer particles for small banner (better performance + less clutter)
  const particles = useMemo(() => {
    const count = 14;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 3,
      duration: 7 + Math.random() * 3,
      size: 14 + Math.random() * 18,
      top: -30 - Math.random() * 30,
    }));
  }, []);

  if (!show) return null;

  return (
    <section className="nyb-banner nyb-compact" aria-label="New year promotion banner">
      {/* Soft animated background */}
      <div className="nyb-bgPattern" aria-hidden="true">
        <div className="nyb-bgRadial nyb-animatePulse" />
        <div className="nyb-bgGlow nyb-animatePulse" />
      </div>

      {/* Floating particles */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="nyb-particle nyb-animateFloat"
          style={{
            left: `${p.left}%`,
            top: `${p.top}px`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            fontSize: `${p.size}px`,
          }}
          aria-hidden="true"
        >
          {p.id % 3 === 0 ? "✨" : p.id % 3 === 1 ? "🎉" : "🎊"}
        </div>
      ))}

      {/* Stars */}
      <div className="nyb-star nyb-star1 nyb-animatePing" aria-hidden="true">
        <Star className="nyb-starIconSmall nyb-starYellow300" />
      </div>
      <div
        className="nyb-star nyb-star2 nyb-animatePing"
        style={{ animationDelay: "0.9s" }}
        aria-hidden="true"
      >
        <Star className="nyb-starIconTiny nyb-starYellow200" />
      </div>

      {/* Content */}
      <div className="nyb-content nyb-contentCompact">
        {/* Left: logo + headline */}
        <div className="nyb-left">
          <div className="nyb-logoWrap nyb-animateBounceSlow">
            <div className="nyb-logoCircle nyb-logoCircleCompact">
            <img src={assets.logoMain} alt="main-logo" />
            </div>
          </div>

          <div className="nyb-heading nyb-headingCompact">
            <div className="nyb-kicker">SDS Rasa Rahasa</div>
            <h1 className="nyb-title nyb-titleCompact nyb-animateSlideDown">
              Happy New Year 2026 ! - <span> new deals, new items, new offers</span>
            </h1>
            <div className="nyb-subtitle">
              Limited-time perks for your next order
            </div>
          </div>

          <div className="nyb-badgeRow" aria-label="Highlights">
            <span className="nyb-badge nyb-animatePulse">
              <Sparkles className="nyb-badgeIcon" />
              2026 Specials
            </span>
            <span className="nyb-badge">
              <Truck className="nyb-badgeIcon" />
              Delivery-Next-day
            </span>
          </div>
        </div>

        {/* Right: compact offers */}
        <div className="nyb-right">
          <div className="nyb-offers nyb-offersCompact">
            <div className="nyb-offerCard nyb-offerCardCompact">
              <div className="nyb-offerRow">
                <div className="nyb-offerIconWrap nyb-offerIconWrapCompact nyb-animateBounceSlow">
                  <Gift className="nyb-offerIcon nyb-offerIconCompact" />
                </div>
                <div className="nyb-offerText">
                  <h3 className="nyb-offerTitle nyb-offerTitleCompact">Free gift + delivery</h3>
                  <p className="nyb-offerDesc nyb-offerDescCompact">
                    Over ₩100,000 (all over korea)
                  </p>
                </div>
              </div>
            </div>

            <div className="nyb-offerCard nyb-offerCardCompact">
              <div className="nyb-offerRow">
                <div
                  className="nyb-offerIconWrap nyb-offerIconWrapCompact nyb-animateBounceSlow"
                  style={{ animationDelay: "0.4s" }}
                >
                  <Truck className="nyb-offerIcon nyb-offerIconCompact" />
                </div>
                <div className="nyb-offerText">
                  <h3 className="nyb-offerTitle nyb-offerTitleCompact">Order today</h3>
                  <p className="nyb-offerDesc nyb-offerDescCompact">
                    Delivered tomorrow across Korea
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Tiny footer sparkle */}
          <div className="nyb-bottomSparkles nyb-bottomSparklesCompact nyb-animatePulse" aria-hidden="true">
            <Sparkles className="nyb-sparkle nyb-sparkle300" />
            <Sparkles className="nyb-sparkle nyb-sparkleBig nyb-sparkle200" />
            <Sparkles className="nyb-sparkle nyb-sparkle300" />
          </div>
        </div>
      </div>

      {/* Border */}
      <div className="nyb-borderGlow nyb-borderGlowCompact" aria-hidden="true" />
    </section>
  );
};

export default NewYearBanner;

import React, { useEffect, useRef } from "react";
import "./WatermarkedImage.css"; // for styling

const WatermarkedImage = ({ src, watermarkText = "rasarahasa.com", className }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const img = new Image();
    if (src.startsWith('http')) {
      img.crossOrigin = "anonymous"; // important for external images
    }
    img.src = src;

    img.onload = () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");

      // set canvas size
      canvas.width = img.width;
      canvas.height = img.height;

      // draw image
      ctx.drawImage(img, 0, 0);

      // add watermark
      const fontSize = Math.floor(img.width / 12);
      ctx.font = `${fontSize}px Arial`;
      ctx.fillStyle = "rgba(85, 83, 83, 0.6)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.rotate((-20 * Math.PI) / 180);
      ctx.fillText(watermarkText, img.width / 3, img.height / 2);
      ctx.resetTransform();
    };
  }, [src, watermarkText]);

  return <canvas ref={canvasRef} className={`watermarked-img ${className}`} />;
};

export default WatermarkedImage;

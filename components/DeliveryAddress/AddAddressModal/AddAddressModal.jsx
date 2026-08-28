import React, { useState, useEffect, useContext } from "react";
import "./AddAddressModal.css";
import { StoreContext } from "../../../context/StoreContext";
import { useTranslation } from "react-i18next";

const AddAddressModal = ({ onClose, onSave, isEdit, aIndex }) => {
  const { upadateAddress } = useContext(StoreContext); // Note: Typo 'upadateAddress' is from your original code
  const { t } = useTranslation();

  // 'paste', 'search', or 'manual'
  const [selectedOption, setSelectedOption] = useState(null);

  const [form, setForm] = useState({
    country: "",
    city: "",
    streetNumber: "",
    fullAddress: "", // Used for "detail" (Apt #) in search/manual
    zipCode: "",
    manualAddress: "", // From Juso (the main road address)
    pasteAddress: "", // For Option 1
  });

  // 🧠 Listen for message from jusoCallback.html
  useEffect(() => {
    const handleMessage = (event) => {
      if (
        event.data &&
        event.data.type === "JUSO_SELECTED" &&
        selectedOption === "search" // Only update if we are in search mode
      ) {
        const addr = event.data.data;
        setForm((prev) => ({
          ...prev,
         manualAddress: addr.roadFullAddr,
          zipCode: addr.zipNo,
          fullAddress: "", // Clear detail field
        }));
        console.log(form.manualAddress, "is manual address", form.zipCode, " is the zip code.");
        
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [selectedOption]); // Re-run if selectedOption changes

  // 🏠 Open Juso Popup
  const openJusoPopup = () => {
    const popup = window.open(
      `https://business.juso.go.kr/addrlink/addrLinkUrl.do?confmKey=U01TX0FVVEgyMDI1MTAxMzE0MzE1MzExNjMxOTA=&returnUrl=${window.location.origin}/public/docs/jusocallback.html&resultType=4`,
      "jusoPopup",
      "width=570,height=420,scrollbars=yes,resizable=yes"
    );
    if (!popup)
      alert(
        "Popup was blocked. Please allow popups for this site."
      );
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  //  handleSubmit logic is now based on selectedOption
  const handleSubmit = () => {
    let finalAddress = "";
    let isValid = false;

    if (selectedOption === "paste") {
      finalAddress = form.pasteAddress.trim();
      if (finalAddress) isValid = true;
    } else if (selectedOption === "search") {
      // Juso gives manualAddress and zipCode. User adds detail in fullAddress.
      if (form.manualAddress && form.zipCode && form.fullAddress) {
        finalAddress = `${form.manualAddress}, ${form.fullAddress} (${form.zipCode})`;
        isValid = true;
      }
    } else if (selectedOption === "manual") {
      finalAddress = `${form.country} ${form.city} ${form.streetNumber} ${form.zipCode}, ${form.fullAddress}`.trim();
      if (
        form.country &&
        form.city &&
        form.streetNumber &&
        form.zipCode &&
        form.fullAddress
      ) {
        isValid = true;
      }
    }

    if (!isValid || !finalAddress) {
      alert(t("alertAllFields")); // Example: "Please fill in all required fields for the selected option."
    } else {
      onSave(finalAddress);
      upadateAddress(aIndex, finalAddress, true); // Using your 'upadateAddress' function
      onClose();
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <h2>
          {isEdit
            ? t("editAddress")
            : t("editAddress")}
        </h2>

        {/* --- 1. OPTION SELECTOR --- */}
        <div className="address-options">
          <button
            className={`option-btn ${
              selectedOption === "paste" ? "active" : ""
            }`}
            onClick={() => setSelectedOption("paste")}
          >
            {t("optionPaste")}
          </button>
          <button
            className={`option-btn ${
              selectedOption === "search" ? "active" : ""
            }`}
            onClick={() => setSelectedOption("search")}
          >
            {t("optionSearch")}
          </button>
          <button
            className={`option-btn ${
              selectedOption === "manual" ? "active" : ""
            }`}
            onClick={() => setSelectedOption("manual")}
          >
            {t("optionManual")}
          </button>
        </div>

        {/* --- 2. CONDITIONAL FORMS --- */}
        <div className="address-form-container">
          {/* Option 1: Copy Paste Full Address */}
          {selectedOption === "paste" && (
            <textarea
              name="pasteAddress"
              placeholder={t("pasteFullAddressHere")}
              value={form.pasteAddress}
              onChange={handleChange}
              rows={5}
            />
          )}

          {/* Option 2: Search Address via jusoPopup */}
          {selectedOption === "search" && (
            <>
              <button onClick={openJusoPopup} className="juso-btn">
                🔍 {t("searchJuso")}
              </button>
              <input
                name="manualAddress"
                placeholder={t("fullAddress")}
                value={form.manualAddress}
                readOnly
                required
              />
              <input
                name="zipCode"
                placeholder={t("zipCode")}
                value={form.zipCode}
                readOnly
                required
              />
              <input
                name="fullAddress" // Re-using this for "detail"
                placeholder={t("fullAddress")} // e.g., "Apt 101, Unit 5"
                value={form.fullAddress}
                onChange={handleChange}
                required
              />
            </>
          )}

          {/* Option 3: Add Detailed Address */}
          {selectedOption === "manual" && (
            <>
              <input
                name="country"
                placeholder={t("country")}
                value={form.country}
                onChange={handleChange}
                required
              />
              <input
                name="city"
                placeholder={t("city")}
                value={form.city}
                onChange={handleChange}
                required
              />
              <input
                name="streetNumber"
                placeholder={t("streetNumber")}
                value={form.streetNumber}
                onChange={handleChange}
                required
              />
              <input
                name="fullAddress"
                placeholder={t("fullAddress")} // This is the detail part
                value={form.fullAddress}
                onChange={handleChange}
                required
              />
              <input
                name="zipCode"
                placeholder={t("zipCode")}
                value={form.zipCode}
                onChange={handleChange}
                required
              />
            </>
          )}
        </div>

        {/* --- 3. MODAL BUTTONS --- */}
        <div className="modal-buttons">
          <button onClick={handleSubmit} disabled={!selectedOption}>
            {t("save")}
          </button>
          <button onClick={onClose} className="cancel">
            {t("cancel")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddAddressModal;


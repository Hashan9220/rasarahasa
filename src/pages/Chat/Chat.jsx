import React, { useState, useRef, useEffect, useContext } from "react";
import { StoreContext } from "../../../context/StoreContext";
import "./Chat.css";
import { FaPaperPlane, FaTrash, FaImage } from "react-icons/fa";
import { SendHorizontal } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion";
import { assets } from "../../assets/assets";
import axios from "axios";
import { useToast } from "../../../context/ToastContext";
import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPaperPlane
} from "@fortawesome/free-solid-svg-icons";

const Chat = () => {
  const { userData, loadMyMessage, myMessage, url, productMsg, setProductMsg } = useContext(StoreContext);
  const CURRENT_USER_ID = userData._id;
  const [newMsg, setNewMsg] = useState("");
  const [newImage, setNewImage] = useState(null);
  const chatEndRef = useRef();
  const { showToast } = useToast();
  const [messages, setMessages] = useState(myMessage);
  const { t } = useTranslation();
  const token = localStorage.getItem("token");

  if (!token) {
    showToast("Please Login First");
  }

  // ✅ Format message time
  const formatDisplayTime = (date) => {
    try {
      const d = date?.$date ? new Date(date.$date) : new Date(date);
      return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Seoul",
      }).format(d);
    } catch {
      return date?.toISOString?.() || "";
    }
  };

  // ✅ Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ✅ Initialize from context
  useEffect(() => {
    setMessages(myMessage);
  }, [myMessage]);


  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      loadMyMessage(token)
    };

    fetchData(); // initial fetch
    const interval = setInterval(fetchData, 3000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []); // <--- make sure this is empty!

  // ✅ Send message to backend
  const handleSend = async () => {
    console.log(JSON.stringify(productMsg), "is stringed productMsg");

    if (!newMsg && !newImage) return;
    try {
      const res = await axios.post(
        url + "/api/chat/add",
        {
          userId: CURRENT_USER_ID,
          message: newMsg,
          thisProduct: productMsg.name ? productMsg : null,
          uploadImage: newImage,
        },
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`
          },
        }
      );

      if (res.data.success) {
        const savedMsg = res.data.data;
        setMessages((prev) => [...prev, savedMsg]);
      }

      setNewMsg("");
      setNewImage(null);
    } catch (error) {
      console.error("Send message failed:", error);
      showToast("Failed to send message.");
    }
  };

  // ✅ Delete message
  const onDeleteHandler = async (messageId) => {
    setMessages((prev) => prev.filter((m) => m._id !== messageId));
    try {
      const res = await axios.delete(`${url}/api/chat/delete/${messageId}`,  { headers: { Authorization: `Bearer ${token}` },});

      if (res.data.success) {
        setMessages((prev) => prev.filter((msg) => msg._id !== messageId));
      } else {
        alert(res.data.message || "Failed to delete message");
      }
    } catch (err) {
      console.error("Delete error:", err);
      alert("Error deleting message");
    }
  };

  const handleImageUpload = (e) => {
    if (e.target.files[0]) setNewImage(e.target.files[0]);
  };

  return (
    <div className="chat-container">
      {/* Header */}
      <div className="chat-header">
        <img
          alt="profile"
          src={userData?.image ? userData.image : assets.dommy_profile}
          className="profile-img"
        />
        <h3>{userData?.name}</h3>
      </div>

      {/* Messages */}
      <div className="chat-body">
        <AnimatePresence>
          {messages.map((msg) => {
            const isMe = msg.senderType === "admin";
            return (
              <motion.div
                key={msg._id}
                className={`chat-message ${isMe ? "admin" : "me"}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="message-content">
                  <div className="delete-btn">
                    {!isMe && (
                      <div
                        className="delete-icon"
                        onClick={() => onDeleteHandler(msg._id)}
                        title="Delete message"
                      >
                        <FaTrash />
                      </div>
                    )}
                  </div>
                  {msg.message && <p className="text">{msg.message}</p>}
                  {msg.uploadImage && (
                    <img src={msg.uploadImage} alt="image" className="msg-image" />
                  )}
                  {msg.thisProduct && (
                    <div className="product-box-1">
                      <img
                        src={msg.thisProduct.image}
                        alt={msg.thisProduct.name}
                        className="product-img"
                      />
                      <div className="product-info-1">
                        <h4>{msg.thisProduct.name}</h4>
                        <p>
                          {t("price")}: ${msg.thisProduct.price} (-$
                          {msg.thisProduct.discount})
                        </p>
                      </div>
                    </div>
                  )}
                  <p className="time">{formatDisplayTime(msg.createdAt)}</p>
                </div>
              </motion.div>
            );
          })}
          <div ref={chatEndRef}></div>
        </AnimatePresence>

        {/* if chat have product inquiry */}
        {productMsg.name && (
          <div className="product-box-1">
            <img src={productMsg.image} alt={productMsg.name} className="product-img" />
            <div className="product-info-1">
              <h4>{productMsg.name}</h4>
              <p>
                {t("price")}: ${productMsg.price} (-${productMsg.discount})
              </p>
            </div>
            <div className="clear-product-msg" onClick={() => setProductMsg({})}>
              <p>X</p>
            </div>
          </div>
        )}
      </div>

      {/* Input area */}
      <div className="chat-input-area">
        {newImage && (
          <div className="image-preview">
            <img src={URL.createObjectURL(newImage)} alt="preview" />
            <button onClick={() => setNewImage(null)}>
              <p>X</p>
            </button>
          </div>
        )}

        <input
          type="text"
          placeholder="Type a message..."
          value={newMsg}
          onChange={(e) => setNewMsg(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />
        <label className="image-upload">
          <FaImage />
          <input type="file" accept="image/*" onChange={handleImageUpload} />
        </label>
        <button className="msg-send-btn2" onClick={handleSend}>
          <FontAwesomeIcon icon={faPaperPlane} />
        </button>
      </div>
    </div>
  );
};

export default Chat;

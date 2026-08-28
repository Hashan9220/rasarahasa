import React, { useState, useEffect } from 'react'
import './AppDownload.css'
import { assets } from '../../src/assets/assets';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMobile,
} from "@fortawesome/free-solid-svg-icons";

const AppDownload = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [isInstallable, setIsInstallable] = useState(false)

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault()
      // Store the event so it can be triggered later
      setDeferredPrompt(event)
      setIsInstallable(true)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    }
  }, [])

  const handleInstallClick = async () => {
    if (!deferredPrompt) return

    deferredPrompt.prompt() // Show install banner
    const { outcome } = await deferredPrompt.userChoice
    console.log(`User response: ${outcome}`)

    if (outcome === 'accepted') {
      console.log('App installed successfully!')
    } else {
      console.log('App installation dismissed')
    }

    // Clear the saved prompt (it can only be used once)
    setDeferredPrompt(null)
    setIsInstallable(false)
  }

  return (
    <div className="app-download" id="app-download">
      <p data-aos="fade-up">
        For Better Experience Add <br /> <b>  Rasa Rahasa App</b>
      </p>
      {/* <div className="app-download-platforms">
        <img data-aos="fade-up" src={assets.play_store} alt="Play Store" />
        <img data-aos="fade-up" data-aos-delay="100" src={assets.app_store} alt="App Store" />
      </div> */}

      {/* Show install button only when installable */}
      {isInstallable ?
        <button onClick={handleInstallClick} className="install-btn">
          📲 Install Website on Your Phone Screen
        </button>
        : <p className='install-fail-msg'>Unable to add website on your phone. <br /> - It may be already added on your device. <br /> - Unsupported web browser.
        </p>
      }
      {!deferredPrompt && /iPhone|iPad|iPod/.test(navigator.userAgent) && (

        <p className="ios-instruction">
          To add this website, tap " Share or Three dot " → "Add to Home Screen"
        </p>
      )}


    </div>
  )
}

export default AppDownload

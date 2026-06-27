import React, { useState, useRef, useEffect } from 'react';
import splashVideo from '../assets/splash.mp4';

const Splash = ({ onComplete }) => {
  const [isFading, setIsFading] = useState(false);
  const [needsInteraction, setNeedsInteraction] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    // Attempt to autoplay the video when the component mounts
    if (videoRef.current) {
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch((error) => {
          // Autoplay was blocked by the browser because the video is not muted
          console.warn("Autoplay blocked. User interaction required.", error);
          setNeedsInteraction(true);
        });
      }
    }
  }, []);

  const handleFinish = () => {
    setIsFading(true);
    // Wait for fade out animation before fully removing
    setTimeout(() => {
      onComplete();
    }, 500); // 500ms fade transition
  };

  const handleManualPlay = () => {
    setNeedsInteraction(false);
    if (videoRef.current) {
      videoRef.current.play();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 99999,
        backgroundColor: '#000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: isFading ? 0 : 1,
        transition: 'opacity 0.5s ease-in-out',
      }}
      onClick={needsInteraction ? handleManualPlay : undefined}
    >
      <video
        ref={videoRef}
        src={splashVideo}
        playsInline
        onEnded={handleFinish}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />
      
      {needsInteraction && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: '#fff',
          fontSize: '24px',
          backgroundColor: 'rgba(0,0,0,0.6)',
          padding: '20px 40px',
          borderRadius: '10px',
          cursor: 'pointer',
          textAlign: 'center'
        }}>
          Click anywhere to play video
        </div>
      )}

      <button
        onClick={handleFinish}
        style={{
          position: 'absolute',
          bottom: '30px',
          right: '30px',
          padding: '10px 20px',
          backgroundColor: 'rgba(255,255,255,0.2)',
          color: '#fff',
          border: '1px solid rgba(255,255,255,0.5)',
          borderRadius: '25px',
          cursor: 'pointer',
          backdropFilter: 'blur(5px)',
          fontSize: '14px',
          zIndex: 100000,
          transition: 'background-color 0.3s',
        }}
        onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.4)')}
        onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)')}
      >
        Skip Intro
      </button>
    </div>
  );
};

export default Splash;

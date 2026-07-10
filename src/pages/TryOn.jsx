import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FilesetResolver, HandLandmarker, FaceLandmarker, PoseLandmarker } from '@mediapipe/tasks-vision';
import { Camera, RefreshCw, AlertCircle, Maximize2, Move, RotateCcw, ChevronDown, ChevronUp, ArrowLeft, Settings, X } from 'lucide-react';
import { db } from '../firebase';
import { ref, get } from 'firebase/database';

const TryOn = () => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const requestRef = useRef(null);

    const [isModelLoading, setIsModelLoading] = useState(true);
    const [cameraActive, setCameraActive] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const handLandmarkerRef = useRef(null);
    const faceLandmarkerRef = useRef(null);
    const poseLandmarkerRef = useRef(null);

    const location = useLocation();
    const targetProductId = location.state?.productId;

    // ==========================================
    // UI State & Assets
    // ==========================================
    const [activeCategory, setActiveCategory] = useState('bangle');
    const [activeIndex, setActiveIndex] = useState(0);
    const [adjustments, setAdjustments] = useState({ scale: 1, offsetX: 0, offsetY: 0, rotation: 0 });
    const [showGuide, setShowGuide] = useState(true);
    const guideTimerRef = useRef(null);
    const guideIntervalRef = useRef(null);
    const [guideProgress, setGuideProgress] = useState(100);

    const categoryGuides = {
        bangle:   { img: '/assets/img/tryon-guides/guide_bangle.png',   title: 'Bangle Try-On',      emoji: '💛', tips: ['Extend both arms toward camera', 'Keep wrists clearly in frame', 'Good lighting helps tracking'] },
        ring:     { img: '/assets/img/tryon-guides/guide_ring.png',     title: 'Ring Try-On',        emoji: '💍', tips: ['Hold your hand open toward camera', 'Spread fingers gently', 'Keep hand still & steady'] },
        necklace: { img: '/assets/img/tryon-guides/guide_necklace.png', title: 'Necklace Try-On',    emoji: '✨', tips: ['Stand slightly back from camera', 'Show full neck & collarbone', 'Face camera straight on'] },
        earring:  { img: '/assets/img/tryon-guides/guide_earring.png',  title: 'Earrings Try-On',    emoji: '👂', tips: ['Face camera directly', 'Keep both ears visible', 'Tilt head slightly for best fit'] },
        forehead: { img: '/assets/img/tryon-guides/guide_forehead.png', title: 'Maang Tikka Try-On', emoji: '🌟', tips: ['Face camera directly', 'Part hair to reveal forehead', 'Keep head straight & still'] },
    };

    const [processedAssets, setProcessedAssets] = useState({ ring: [], bangle: [], earring: [], necklace: [], forehead: [] });
    const [assetsReady, setAssetsReady] = useState(false);
    const [isControlsExpanded, setIsControlsExpanded] = useState(true);
    const processedAssetsRef = useRef({ ring: [], bangle: [], earring: [], necklace: [], forehead: [] }); // Keep ref for renderLoop

    // Dynamic Asset Loading from Firebase
    useEffect(() => {
        const loadAssets = async () => {
            try {
                const snapshot = await get(ref(db, 'catalog/data'));
                if (!snapshot.exists()) {
                    setAssetsReady(true);
                    return;
                }
                
                const products = JSON.parse(snapshot.val());
                const grouped = { ring: [], bangle: [], earring: [], necklace: [], forehead: [] };
                
                products.forEach(p => {
                    if (!p.images || !p.images.tryon) return;
                    
                    const type = p.tryOnType;
                    if (type === 'rings') grouped.ring.push(p);
                    else if (type === 'bangles') grouped.bangle.push(p);
                    else if (type === 'earrings') grouped.earring.push(p);
                    else if (type === 'necklaces') grouped.necklace.push(p);
                    else if (type === 'maang_tikka') grouped.forehead.push(p);
                });

                const processImage = (src) => {
                    return new Promise((resolve, reject) => {
                        const img = new Image();
                        img.crossOrigin = "anonymous"; // Essential for Cloudinary CORS canvas manipulation
                        img.onload = () => {
                            const canvas = document.createElement('canvas');
                            canvas.width = img.width;
                            canvas.height = img.height;
                            const ctx = canvas.getContext('2d', { willReadFrequently: true });
                            ctx.drawImage(img, 0, 0);
                            
                            try {
                                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                                const data = imageData.data;
                                // Remove pure white backgrounds (RGB > 245 to protect bright jewelry)
                                for (let i = 0; i < data.length; i += 4) {
                                    if (data[i] > 245 && data[i + 1] > 245 && data[i + 2] > 245) {
                                        data[i + 3] = 0; // Transparent
                                    }
                                }
                                ctx.putImageData(imageData, 0, 0);
                            } catch (e) {
                                console.error("Canvas pixel manipulation failed", e);
                            }
                            
                            canvas.thumbnailUrl = canvas.toDataURL();
                            resolve(canvas);
                        };
                        img.onerror = reject;
                        img.src = src;
                    });
                };

                const finalAssets = { ring: [], bangle: [], earring: [], necklace: [], forehead: [] };
                // Process all grouped assets
                for (const key in grouped) {
                    const processed = [];
                    for (const product of grouped[key]) {
                        try {
                            const canvas = await processImage(product.images.tryon);
                            processed.push({ product, canvas });
                        } catch (err) {
                            console.error("Failed to load try-on image", product.images.tryon);
                        }
                    }
                    finalAssets[key] = processed;
                    processedAssetsRef.current[key] = processed; // Update ref for AR loop
                }

                setProcessedAssets(finalAssets); // Update state for UI Gallery
                setAssetsReady(true);

                // Auto-select target product if passed via routing state
                if (targetProductId) {
                    const categoryMap = {
                        'rings': 'ring',
                        'bangles': 'bangle',
                        'earrings': 'earring',
                        'necklaces': 'necklace',
                        'maang_tikka': 'forehead'
                    };
                    
                    let targetCat = '';
                    let targetIdx = -1;
                    
                    for (const catKey in finalAssets) {
                        const idx = finalAssets[catKey].findIndex(item => String(item.product.id) === String(targetProductId));
                        if (idx !== -1) {
                            targetCat = catKey;
                            targetIdx = idx;
                            break;
                        }
                    }
                    
                    if (targetCat && targetIdx !== -1) {
                        setActiveCategory(targetCat);
                        setActiveIndex(targetIdx);
                    }
                }
            } catch (err) {
                console.error("Error loading assets from Firebase:", err);
                setAssetsReady(true);
            }
        };

        loadAssets();
    }, []);

    // Reset adjustments when category changes
    useEffect(() => {
        if (activeCategory === 'ring') {
            setAdjustments({ scale: 1, offsetX: 0, offsetY: -52, rotation: 0 });
        } else if (activeCategory === 'earring') {
            setAdjustments({ scale: 0.8, offsetX: -3, offsetY: 73, rotation: 2 });
        } else {
            setAdjustments({ scale: 1, offsetX: 0, offsetY: 0, rotation: 0 });
        }
    }, [activeCategory]);

    // Show guide popup on category change, auto-dismiss after 5s with countdown
    useEffect(() => {
        setShowGuide(true);
        setGuideProgress(100);
        if (guideTimerRef.current) clearTimeout(guideTimerRef.current);
        if (guideIntervalRef.current) clearInterval(guideIntervalRef.current);

        const DURATION = 6000;
        const TICK = 60;
        let elapsed = 0;
        guideIntervalRef.current = setInterval(() => {
            elapsed += TICK;
            setGuideProgress(Math.max(0, 100 - (elapsed / DURATION) * 100));
        }, TICK);

        guideTimerRef.current = setTimeout(() => {
            setShowGuide(false);
            clearInterval(guideIntervalRef.current);
        }, DURATION);

        return () => {
            clearTimeout(guideTimerRef.current);
            clearInterval(guideIntervalRef.current);
        };
    }, [activeCategory]);

    const dismissGuide = () => {
        setShowGuide(false);
        clearTimeout(guideTimerRef.current);
        clearInterval(guideIntervalRef.current);
    };


    // ==========================================
    // MediaPipe Initialization
    // ==========================================
    useEffect(() => {
        let isMounted = true;
        const initializeModels = async () => {
            try {
                const vision = await FilesetResolver.forVisionTasks(
                    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
                );

                handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
                        delegate: "GPU"
                    },
                    runningMode: "VIDEO",
                    numHands: 2
                });

                faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
                        delegate: "GPU"
                    },
                    outputFaceBlendshapes: false,
                    runningMode: "VIDEO",
                    numFaces: 1
                });

                poseLandmarkerRef.current = await PoseLandmarker.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`,
                        delegate: "GPU"
                    },
                    runningMode: "VIDEO",
                    numPoses: 1
                });

                if (isMounted) setIsModelLoading(false);
            } catch (err) {
                console.error("Error loading MediaPipe models:", err);
                if (isMounted) {
                    setErrorMsg("Failed to load AR models. Check connection.");
                    setIsModelLoading(false);
                }
            }
        };

        initializeModels();
        return () => { isMounted = false; };
    }, []);

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 1280, height: 720, facingMode: "user" }
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.addEventListener('loadeddata', () => {
                    setCameraActive(true);
                });
            }
        } catch (err) {
            console.error("Error accessing camera:", err);
            setErrorMsg("Camera access denied.");
        }
    };

    // Auto-start camera if permission was already granted (no repeated prompt)
    useEffect(() => {
        const checkAndAutoStart = async () => {
            try {
                const permissionStatus = await navigator.permissions.query({ name: 'camera' });
                if (permissionStatus.state === 'granted') {
                    startCamera();
                }
            } catch (e) {
                // permissions API not supported in some browsers — do nothing, show button
            }
        };
        checkAndAutoStart();
    }, []);


    // ==========================================
    // Render Loop & Trigonometry
    // ==========================================
    const renderLoop = () => {
        if (!videoRef.current || !canvasRef.current || !cameraActive || !assetsReady) {
            requestRef.current = requestAnimationFrame(renderLoop);
            return;
        }

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        if (canvas.width !== video.videoWidth) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
        }

        ctx.save();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Mirror Camera
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const currentAssetArray = processedAssetsRef.current[activeCategory];
        const activeImageObj = currentAssetArray && currentAssetArray[activeIndex] ? currentAssetArray[activeIndex] : null;

        if (activeImageObj) {
            const activeImage = activeImageObj.canvas;
            let startTimeMs = performance.now();

            // Helper to draw auto-rotated image with manual adjustments applied
            const drawAdjusted = (img, x, y, baseWidth, baseHeight, baseAngleRadians) => {
                const w = baseWidth * adjustments.scale;
                const h = baseHeight * adjustments.scale;
                // Because canvas is mirrored (scaled -1, 1), we flip the X offset so sliders feel intuitive to the user
                const finalX = x - parseInt(adjustments.offsetX); 
                const finalY = y + parseInt(adjustments.offsetY);
                // Convert slider degrees to radians and add to auto-calculated angle
                const finalAngle = baseAngleRadians + (adjustments.rotation * Math.PI / 180);

                ctx.save();
                ctx.translate(finalX, finalY);
                ctx.rotate(finalAngle);
                ctx.drawImage(img, -w / 2, -h / 2, w, h);
                ctx.restore();
            };

            // Calculate Head Tilt Horizon (Angle between eyes)
            const getHeadTilt = (landmarks) => {
                const leftEye = landmarks[33]; // Outer left eye
                const rightEye = landmarks[263]; // Outer right eye
                if (!leftEye || !rightEye) return 0;
                return Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x);
            };

            try {
                // BANGLES (Pose)
                if (activeCategory === 'bangle' && poseLandmarkerRef.current) {
                    const poseResults = poseLandmarkerRef.current.detectForVideo(video, startTimeMs);
                    if (poseResults.landmarks) {
                        for (const landmarks of poseResults.landmarks) {
                            // Left Arm (Landmarks 13 = Elbow, 15 = Wrist)
                            if (landmarks[13] && landmarks[15] && landmarks[15].visibility > 0.5) {
                                const dx = landmarks[15].x - landmarks[13].x;
                                const dy = landmarks[15].y - landmarks[13].y;
                                // Subtract PI/2 to align the image perpendicular to the arm bone
                                const armAngle = Math.atan2(dy, dx) - (Math.PI / 2);
                                drawAdjusted(activeImage, landmarks[15].x * canvas.width, landmarks[15].y * canvas.height, 140, 140, armAngle);
                            }
                            // Right Arm (Landmarks 14 = Elbow, 16 = Wrist)
                            if (landmarks[14] && landmarks[16] && landmarks[16].visibility > 0.5) {
                                const dx = landmarks[16].x - landmarks[14].x;
                                const dy = landmarks[16].y - landmarks[14].y;
                                const armAngle = Math.atan2(dy, dx) - (Math.PI / 2);
                                drawAdjusted(activeImage, landmarks[16].x * canvas.width, landmarks[16].y * canvas.height, 140, 140, armAngle);
                            }
                        }
                    }
                }

                // FACE (Necklace, Forehead, Earrings)
                if (['necklace', 'earring', 'forehead'].includes(activeCategory) && faceLandmarkerRef.current) {
                    const faceResults = faceLandmarkerRef.current.detectForVideo(video, startTimeMs);
                    if (faceResults.faceLandmarks) {
                        for (const landmarks of faceResults.faceLandmarks) {
                            const headTilt = getHeadTilt(landmarks);

                            if (activeCategory === 'forehead') {
                                const forehead = landmarks[10];
                                if (forehead) drawAdjusted(activeImage, forehead.x * canvas.width, (forehead.y * canvas.height) - 20, 100, 140, headTilt);
                            }
                            
                            if (activeCategory === 'necklace') {
                                const chin = landmarks[152];
                                if (chin) drawAdjusted(activeImage, chin.x * canvas.width, (chin.y * canvas.height) + 140, 320, 320, headTilt);
                            }

                            if (activeCategory === 'earring') {
                                const leftEar = landmarks[234];
                                const rightEar = landmarks[454];
                                const img = activeImage;

                                if (img && img.width > 0) {
                                    const halfWidth = img.width / 2;
                                    const eHeight = img.height;
                                    const renderWidth = 80;
                                    const renderHeight = (eHeight / halfWidth) * renderWidth;

                                    // Base dimensions scaled
                                    const w = renderWidth * adjustments.scale;
                                    const h = renderHeight * adjustments.scale;
                                    const finalAngle = headTilt + (adjustments.rotation * Math.PI / 180);

                                    if (leftEar) {
                                        const finalX = (leftEar.x * canvas.width) - parseInt(adjustments.offsetX);
                                        const finalY = (leftEar.y * canvas.height) + parseInt(adjustments.offsetY);
                                        ctx.save();
                                        ctx.translate(finalX, finalY);
                                        ctx.rotate(finalAngle);
                                        ctx.drawImage(img, halfWidth, 0, halfWidth, eHeight, -w/2, -h/2, w, h);
                                        ctx.restore();
                                    }
                                    if (rightEar) {
                                        const finalX = (rightEar.x * canvas.width) - parseInt(adjustments.offsetX);
                                        const finalY = (rightEar.y * canvas.height) + parseInt(adjustments.offsetY);
                                        ctx.save();
                                        ctx.translate(finalX, finalY);
                                        ctx.rotate(finalAngle);
                                        ctx.drawImage(img, 0, 0, halfWidth, eHeight, -w/2, -h/2, w, h);
                                        ctx.restore();
                                    }
                                }
                            }
                        }
                    }
                }

                // RINGS (Hand)
                if (activeCategory === 'ring' && handLandmarkerRef.current) {
                    const handResults = handLandmarkerRef.current.detectForVideo(video, startTimeMs);
                    if (handResults.landmarks) {
                        for (const landmarks of handResults.landmarks) {
                            const ringBase = landmarks[13];
                            const ringMiddle = landmarks[14];
                            
                            let fingerAngle = 0;
                            if (ringBase && ringMiddle) {
                                const dx = ringMiddle.x - ringBase.x;
                                const dy = ringMiddle.y - ringBase.y;
                                fingerAngle = Math.atan2(dy, dx) - (Math.PI / 2);
                            }

                            if (ringBase) {
                                drawAdjusted(activeImage, ringBase.x * canvas.width, ringBase.y * canvas.height, 70, 70, fingerAngle);
                            }
                        }
                    }
                }

            } catch (e) {
                console.error("Error during rendering:", e);
            }
        }

        ctx.restore();
        requestRef.current = requestAnimationFrame(renderLoop);
    };

    useEffect(() => {
        if (cameraActive) {
            requestRef.current = requestAnimationFrame(renderLoop);
        }
        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
        };
    }, [cameraActive, activeCategory, activeIndex, adjustments, assetsReady]);

    // Handle Slider Changes
    const handleAdjustment = (e) => {
        const { name, value } = e.target;
        setAdjustments(prev => ({ ...prev, [name]: parseFloat(value) }));
    };


    return (
        <div className="snap-camera-container">
            {/* Background Camera & Canvas */}
            <video ref={videoRef} autoPlay playsInline className="snap-video"></video>
            <canvas ref={canvasRef} className="snap-canvas"></canvas>

            {/* Error Overlay */}
            {errorMsg && (
                <div className="snap-error">
                    <AlertCircle className="me-2" /> {errorMsg}
                </div>
            )}

            {/* Loading / Start Overlay */}
            {!cameraActive && (
                <div className="snap-overlay-state">
                    {isModelLoading || !assetsReady ? (
                        <>
                            <RefreshCw className="text-white spin-animation mb-3" size={40} />
                            <h4 className="text-white">Loading Engine & Assets...</h4>
                        </>
                    ) : (
                        <>
                            <Camera className="text-white mb-3" size={50} />
                            <button className="btn btn-outline-light px-5 py-3 rounded-pill" onClick={startCamera}>
                                Enable Camera
                            </button>
                        </>
                    )}
                </div>
            )}

            {/* Top Bar: Back & Settings */}
            <div className="snap-top-bar">
                <Link to="/" className="snap-icon-btn">
                    <ArrowLeft size={24} />
                </Link>
                {processedAssets[activeCategory]?.[activeIndex] && (
                    <div className="active-product-badge text-center">
                        <span className="product-name">{processedAssets[activeCategory][activeIndex].product.name}</span>
                        <span className="product-price">{typeof processedAssets[activeCategory][activeIndex].product.price === 'number' ? "₹" + processedAssets[activeCategory][activeIndex].product.price.toLocaleString('en-IN') : processedAssets[activeCategory][activeIndex].product.price}</span>
                    </div>
                )}
                <button className="snap-icon-btn" onClick={() => setIsControlsExpanded(!isControlsExpanded)}>
                    <Settings size={24} />
                </button>
            </div>

            {/* Floating Adjustments Panel (Slide in from right) */}
            <div className={`snap-adjustments-drawer ${isControlsExpanded ? 'open' : ''}`}>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h5 className="text-white m-0" style={{ fontFamily: 'Playfair Display' }}>Fine-Tune</h5>
                    <button className="text-white bg-transparent border-0 p-0" onClick={() => setIsControlsExpanded(false)}>
                        <X size={24} />
                    </button>
                </div>
                
                <div className="mb-4">
                    <label className="form-label d-flex justify-content-between text-white-50 small">
                        <span><Maximize2 size={14} className="me-1"/> Scale</span>
                        <span>{adjustments.scale.toFixed(1)}x</span>
                    </label>
                    <input type="range" className="luxury-slider" name="scale" min="0.5" max="2" step="0.1" value={adjustments.scale} onChange={handleAdjustment} />
                </div>

                <div className="mb-4">
                    <label className="form-label d-flex justify-content-between text-white-50 small">
                        <span><Move size={14} className="me-1"/> Offset X</span>
                        <span>{adjustments.offsetX}px</span>
                    </label>
                    <input type="range" className="luxury-slider" name="offsetX" min="-100" max="100" step="1" value={adjustments.offsetX} onChange={handleAdjustment} />
                </div>

                <div className="mb-4">
                    <label className="form-label d-flex justify-content-between text-white-50 small">
                        <span><Move size={14} className="me-1"/> Offset Y</span>
                        <span>{adjustments.offsetY}px</span>
                    </label>
                    <input type="range" className="luxury-slider" name="offsetY" min="-100" max="100" step="1" value={adjustments.offsetY} onChange={handleAdjustment} />
                </div>

                <div className="mb-4">
                    <label className="form-label d-flex justify-content-between text-white-50 small">
                        <span><RotateCcw size={14} className="me-1"/> Rotation</span>
                        <span>{adjustments.rotation}°</span>
                    </label>
                    <input type="range" className="luxury-slider" name="rotation" min="-180" max="180" step="1" value={adjustments.rotation} onChange={handleAdjustment} />
                </div>

                <button className="btn btn-luxury-reset text-white border-white w-100 mt-2 py-2" onClick={() => {
                    if (activeCategory === 'ring') setAdjustments({ scale: 1, offsetX: 0, offsetY: -52, rotation: 0 });
                    else if (activeCategory === 'earring') setAdjustments({ scale: 0.8, offsetX: -3, offsetY: 73, rotation: 2 });
                    else setAdjustments({ scale: 1, offsetX: 0, offsetY: 0, rotation: 0 });
                }}>
                    Reset Defaults
                </button>
            </div>

            {/* Bottom Floating UI: Categories & Lenses */}
            <div className="snap-bottom-ui">
                {/* Categories Pill Menu */}
                <div className="snap-categories-scroll">
                    {['bangle', 'ring', 'necklace', 'earring', 'forehead'].map(cat => (
                        <button 
                            key={cat}
                            className={`snap-category-pill ${activeCategory === cat ? 'active' : ''}`}
                            onClick={() => {
                                setActiveCategory(cat);
                                setActiveIndex(0);
                                setIsControlsExpanded(false); // Close drawer on switch
                            }}
                        >
                            {cat === 'bangle' ? 'Bangles' : cat === 'ring' ? 'Rings' : cat === 'necklace' ? 'Necklaces' : cat === 'earring' ? 'Earrings' : 'Maang Tikka'}
                        </button>
                    ))}
                </div>

                {/* Circular Lenses (Variations) */}
                <div className="snap-lenses-scroll">
                    {processedAssets[activeCategory]?.map((assetObj, idx) => (
                        <button 
                            key={idx}
                            onClick={() => setActiveIndex(idx)}
                            className={`snap-lens ${activeIndex === idx ? 'active' : ''}`}
                            style={{ backgroundImage: `url("${assetObj.canvas.thumbnailUrl}")` }}
                            aria-label={`Select variation ${idx + 1}`}
                        />
                    ))}
                    {processedAssets[activeCategory]?.length === 0 && (
                        <p className="text-white-50 small text-center mt-4 w-100">No designs found.</p>
                    )}
                </div>
            </div>

            {/* Category Pose Guide Popup — Interactive */}
            {categoryGuides[activeCategory] && (
                <div className={`tryon-guide-popup ${showGuide ? 'visible' : ''}`}>

                    {/* Countdown Progress Bar */}
                    <div className="tryon-guide-progress-track">
                        <div className="tryon-guide-progress-bar" style={{ width: `${guideProgress}%` }} />
                    </div>

                    {/* Close Button */}
                    <button className="tryon-guide-close" onClick={dismissGuide} aria-label="Close guide">✕</button>

                    {/* Image with Emoji Badge */}
                    <div className="tryon-guide-img-wrap">
                        <img
                            src={categoryGuides[activeCategory].img}
                            alt={categoryGuides[activeCategory].title}
                            className="tryon-guide-img"
                        />
                        <div className="tryon-guide-emoji-badge">
                            {categoryGuides[activeCategory].emoji}
                        </div>
                    </div>

                    {/* Body */}
                    <div className="tryon-guide-body">
                        <h5 className="tryon-guide-title">{categoryGuides[activeCategory].title}</h5>
                        <p className="tryon-guide-subtitle">Position yourself correctly for best results</p>
                        <ul className="tryon-guide-tips">
                            {categoryGuides[activeCategory].tips.map((tip, i) => (
                                <li key={i} className="tryon-guide-tip-item" style={{ animationDelay: `${i * 0.15}s` }}>
                                    <span className="tip-check">✓</span> {tip}
                                </li>
                            ))}
                        </ul>

                        {/* Got It CTA */}
                        <button className="tryon-guide-cta" onClick={dismissGuide}>
                            Got it — Start Try-On 🚀
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TryOn;

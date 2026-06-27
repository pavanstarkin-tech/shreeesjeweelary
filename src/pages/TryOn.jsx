import React, { useEffect, useRef, useState, useMemo } from 'react';
import { FilesetResolver, HandLandmarker, FaceLandmarker, PoseLandmarker } from '@mediapipe/tasks-vision';
import { Camera, RefreshCw, AlertCircle, Maximize2, Move, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';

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

    // ==========================================
    // UI State & Assets
    // ==========================================
    const [activeCategory, setActiveCategory] = useState('bangle');
    const [activeIndex, setActiveIndex] = useState(0);
    const [adjustments, setAdjustments] = useState({ scale: 1, offsetX: 0, offsetY: 0, rotation: 0 });

    const [processedAssets, setProcessedAssets] = useState({ ring: [], bangle: [], earring: [], necklace: [], forehead: [] });
    const [assetsReady, setAssetsReady] = useState(false);
    const [isControlsExpanded, setIsControlsExpanded] = useState(true);
    const processedAssetsRef = useRef({ ring: [], bangle: [], earring: [], necklace: [], forehead: [] }); // Keep ref for renderLoop

    // Dynamic Asset Loading using Vite import.meta.glob
    useEffect(() => {
        const loadAssets = async () => {
            const rawAssets = import.meta.glob('../assets/tryon/*.png', { eager: true });
            
            const grouped = { ring: [], bangle: [], earring: [], necklace: [], forehead: [] };
            
            // Organize into categories correctly
            for (const path in rawAssets) {
                const url = rawAssets[path].default;
                const lowerPath = path.toLowerCase();
                if (lowerPath.includes('earring')) grouped.earring.push(url);
                else if (lowerPath.includes('ring')) grouped.ring.push(url);
                else if (lowerPath.includes('bangle')) grouped.bangle.push(url);
                else if (lowerPath.includes('neck')) grouped.necklace.push(url);
                else if (lowerPath.includes('forhead') || lowerPath.includes('forehead') || lowerPath.includes('tikka')) grouped.forehead.push(url);
            }

            const processImage = (src) => {
                return new Promise((resolve) => {
                    const img = new Image();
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
                        
                        // Attach thumbnail for UI rendering (using the transparent processed canvas!)
                        canvas.thumbnailUrl = canvas.toDataURL();
                        resolve(canvas);
                    };
                    img.src = src;
                });
            };

            const finalAssets = { ring: [], bangle: [], earring: [], necklace: [], forehead: [] };
            // Process all grouped assets
            for (const key in grouped) {
                const processed = [];
                for (const url of grouped[key]) {
                    const canvas = await processImage(url);
                    processed.push(canvas);
                }
                finalAssets[key] = processed;
                processedAssetsRef.current[key] = processed; // Update ref for AR loop
            }

            setProcessedAssets(finalAssets); // Update state for UI Gallery
            setAssetsReady(true);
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
        setActiveIndex(0);
    }, [activeCategory]);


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
        const activeImage = currentAssetArray && currentAssetArray[activeIndex] ? currentAssetArray[activeIndex] : null;

        if (activeImage) {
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
        <div className="tryon-page-wrapper" style={{ paddingTop: '160px', paddingBottom: '90px', minHeight: '100vh', backgroundColor: '#ffffff' }}>
            <div className="container-fluid px-5">
                <div className="row text-center mb-4">
                    <div className="col-12">
                        <h2 className="text-dark" style={{ fontFamily: 'Playfair Display', letterSpacing: '2px' }}>
                            Advanced AR Customization
                        </h2>
                        <p className="text-muted">Auto-rotating meshes with fine-tune manual adjustments.</p>
                    </div>
                </div>

                {errorMsg && (
                    <div className="alert alert-danger d-flex align-items-center justify-content-center">
                        <AlertCircle className="me-2" /> {errorMsg}
                    </div>
                )}

                <div className="row">
                    {/* LEFT SIDEBAR: Categories & Collapsible Adjustments */}
                    <div className="col-lg-3 mb-4 mb-lg-0">
                        <div className="p-4 rounded h-100 shadow-sm" style={{ backgroundColor: '#f8f9fa', border: '1px solid #e9ecef' }}>
                            <h4 className="text-dark mb-4" style={{ fontFamily: 'Playfair Display' }}>Categories</h4>
                            
                            <select 
                                className="form-select form-select-lg mb-4" 
                                value={activeCategory} 
                                onChange={(e) => setActiveCategory(e.target.value)}
                            >
                                <option value="bangle">Bangles</option>
                                <option value="ring">Rings</option>
                                <option value="necklace">Necklaces</option>
                                <option value="earring">Earrings</option>
                                <option value="forehead">Maang Tikka</option>
                            </select>

                            <hr/>

                            <div 
                                className="d-flex justify-content-between align-items-center mt-4 mb-3"
                                style={{ cursor: 'pointer' }}
                                onClick={() => setIsControlsExpanded(!isControlsExpanded)}
                            >
                                <h5 className="text-dark m-0" style={{ fontFamily: 'Playfair Display' }}>Fine-Tune Adjustments</h5>
                                {isControlsExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                            </div>

                            {isControlsExpanded && (
                                <div className="adjustments-panel fade-in">
                                    <div className="mb-4">
                                        <label className="form-label d-flex justify-content-between text-muted small">
                                            <span><Maximize2 size={14} className="me-1"/> Scale</span>
                                            <span>{adjustments.scale.toFixed(1)}x</span>
                                        </label>
                                        <input type="range" className="form-range" name="scale" min="0.5" max="2" step="0.1" value={adjustments.scale} onChange={handleAdjustment} />
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label d-flex justify-content-between text-muted small">
                                            <span><Move size={14} className="me-1"/> Offset X (Left/Right)</span>
                                            <span>{adjustments.offsetX}px</span>
                                        </label>
                                        <input type="range" className="form-range" name="offsetX" min="-100" max="100" step="1" value={adjustments.offsetX} onChange={handleAdjustment} />
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label d-flex justify-content-between text-muted small">
                                            <span><Move size={14} className="me-1"/> Offset Y (Up/Down)</span>
                                            <span>{adjustments.offsetY}px</span>
                                        </label>
                                        <input type="range" className="form-range" name="offsetY" min="-100" max="100" step="1" value={adjustments.offsetY} onChange={handleAdjustment} />
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label d-flex justify-content-between text-muted small">
                                            <span><RotateCcw size={14} className="me-1"/> Rotation</span>
                                            <span>{adjustments.rotation}°</span>
                                        </label>
                                        <input type="range" className="form-range" name="rotation" min="-180" max="180" step="1" value={adjustments.rotation} onChange={handleAdjustment} />
                                    </div>

                                    <button className="btn btn-outline-secondary w-100 mt-2" onClick={() => {
                                        if (activeCategory === 'ring') setAdjustments({ scale: 1, offsetX: 0, offsetY: -52, rotation: 0 });
                                        else if (activeCategory === 'earring') setAdjustments({ scale: 0.8, offsetX: -3, offsetY: 73, rotation: 2 });
                                        else setAdjustments({ scale: 1, offsetX: 0, offsetY: 0, rotation: 0 });
                                    }}>
                                        Reset Defaults
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* MAIN CAMERA VIEW */}
                    <div className="col-lg-7 mb-4 mb-lg-0">
                        <div className="ar-container h-100" style={{ position: 'relative', borderRadius: '15px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.1)', backgroundColor: '#000', minHeight: '600px' }}>
                            <video ref={videoRef} autoPlay playsInline style={{ display: 'none' }}></video>
                            <canvas ref={canvasRef} style={{ width: '100%', height: '100%', objectFit: 'cover' }}></canvas>

                            {!cameraActive && (
                                <div className="ar-overlay-state d-flex flex-column justify-content-center align-items-center" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.8)' }}>
                                    {isModelLoading || !assetsReady ? (
                                        <>
                                            <RefreshCw className="text-white spin-animation mb-3" size={40} />
                                            <h4 className="text-white">Loading Engine & Processing Assets...</h4>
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
                        </div>
                    </div>

                    {/* RIGHT SIDEBAR: Variations Gallery (Product Cards Style) */}
                    <div className="col-lg-2">
                        <div className="p-3 rounded h-100 shadow-sm d-flex flex-column" style={{ backgroundColor: '#f8f9fa', border: '1px solid #e9ecef', maxHeight: '600px' }}>
                            <h5 className="mb-3 text-center" style={{ fontFamily: 'Playfair Display' }}>Select Design</h5>
                            
                            <div className="variations-grid flex-grow-1 overflow-auto pe-2" style={{ overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '10px', alignContent: 'start' }}>
                                {processedAssets[activeCategory]?.map((canvasObj, idx) => (
                                    <div 
                                        key={idx}
                                        onClick={() => setActiveIndex(idx)}
                                        className={`variation-card ${activeIndex === idx ? 'active' : ''}`}
                                        style={{
                                            width: '100%',
                                            aspectRatio: '1/1',
                                            borderRadius: '12px',
                                            border: activeIndex === idx ? '3px solid #D4AF37' : '1px solid #ddd',
                                            backgroundColor: '#fff', // Pure white looks premium for cards
                                            cursor: 'pointer',
                                            backgroundImage: `url("${canvasObj.thumbnailUrl}")`,
                                            backgroundSize: 'contain',
                                            backgroundPosition: 'center',
                                            backgroundRepeat: 'no-repeat',
                                            boxShadow: activeIndex === idx ? '0 10px 20px rgba(212,175,55,0.2)' : '0 4px 6px rgba(0,0,0,0.05)',
                                            transform: activeIndex === idx ? 'scale(1.02)' : 'scale(1)',
                                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                                        }}
                                    />
                                ))}
                                {processedAssets[activeCategory]?.length === 0 && (
                                    <p className="text-muted small text-center mt-4">No designs found.</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TryOn;

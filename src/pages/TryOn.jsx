import React, { useEffect, useRef, useState, useMemo } from 'react';
import { FilesetResolver, HandLandmarker, FaceLandmarker, PoseLandmarker, DrawingUtils } from '@mediapipe/tasks-vision';
import { Camera, RefreshCw, AlertCircle } from 'lucide-react';

// Import Assets
import ringAsset from '../assets/tryon/rings (5).png';
import bangleAsset from '../assets/tryon/bangles (5).png';
import earringAsset from '../assets/tryon/earrings (7).png';
import necklaceAsset from '../assets/tryon/neckless (1).png';
import foreheadAsset from '../assets/tryon/forhead.png';

const TryOn = () => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [isModelLoading, setIsModelLoading] = useState(true);
    const [cameraActive, setCameraActive] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [mode, setMode] = useState('ring'); // ring, bangle, necklace, earrings, forehead
    const requestRef = useRef(null);

    const handLandmarkerRef = useRef(null);
    const faceLandmarkerRef = useRef(null);
    const poseLandmarkerRef = useRef(null);

    const processedImagesRef = useRef(null);
    const [imagesReady, setImagesReady] = useState(false);

    // Process Images to remove white background using Canvas Pixel Manipulation
    useEffect(() => {
        const processImage = (src) => {
            return new Promise((resolve) => {
                const img = new Image();
                img.crossOrigin = "Anonymous";
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    const ctx = canvas.getContext('2d', { willReadFrequently: true });
                    ctx.drawImage(img, 0, 0);
                    
                    try {
                        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                        const data = imageData.data;
                        // White removal threshold
                        for (let i = 0; i < data.length; i += 4) {
                            if (data[i] > 240 && data[i + 1] > 240 && data[i + 2] > 240) {
                                data[i + 3] = 0; // Make pixel completely transparent
                            }
                        }
                        ctx.putImageData(imageData, 0, 0);
                    } catch (e) {
                        console.error("Canvas pixel manipulation failed", e);
                    }
                    resolve(canvas); // Resolve with the processed transparent canvas!
                };
                img.src = src;
            });
        };

        const loadAll = async () => {
            const ring = await processImage(ringAsset);
            const bangle = await processImage(bangleAsset);
            const earring = await processImage(earringAsset);
            const necklace = await processImage(necklaceAsset);
            const forehead = await processImage(foreheadAsset);
            processedImagesRef.current = { ring, bangle, earring, necklace, forehead };
            setImagesReady(true);
        };
        loadAll();
    }, []);

    // Initialize MediaPipe Models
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
                    setErrorMsg("Failed to load AR models. Please check your internet connection.");
                    setIsModelLoading(false);
                }
            }
        };

        initializeModels();
        return () => { isMounted = false; };
    }, []);

    // Start Camera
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
            setErrorMsg("Camera access denied or not available. Please grant permissions.");
        }
    };

    // Helper to draw a processed canvas image centered at a landmark
    const drawCenteredImage = (ctx, img, x, y, width, height) => {
        if (!img || img.width === 0) return; // Images are now processed Canvas elements
        ctx.drawImage(img, x - width / 2, y - height / 2, width, height);
    };

    // Render AR Overlays
    const renderLoop = () => {
        if (!videoRef.current || !canvasRef.current || !cameraActive || !processedImagesRef.current) {
            requestRef.current = requestAnimationFrame(renderLoop);
            return;
        }

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const images = processedImagesRef.current;

        if (canvas.width !== video.videoWidth) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
        }

        ctx.save();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Flip canvas horizontally to mirror the camera
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        let startTimeMs = performance.now();

        try {
            // ==========================================
            // 1. BANGLES (Pose Tracking - Wrists)
            // ==========================================
            if (mode === 'bangle' && poseLandmarkerRef.current) {
                const poseResults = poseLandmarkerRef.current.detectForVideo(video, startTimeMs);
                if (poseResults.landmarks) {
                    for (const landmarks of poseResults.landmarks) {
                        const leftWrist = landmarks[15];
                        const rightWrist = landmarks[16];
                        
                        const bangleWidth = 140;
                        const bangleHeight = 140;

                        if (leftWrist && leftWrist.visibility > 0.5) {
                            drawCenteredImage(ctx, images.bangle, leftWrist.x * canvas.width, leftWrist.y * canvas.height, bangleWidth, bangleHeight);
                        }
                        if (rightWrist && rightWrist.visibility > 0.5) {
                            drawCenteredImage(ctx, images.bangle, rightWrist.x * canvas.width, rightWrist.y * canvas.height, bangleWidth, bangleHeight);
                        }
                    }
                }
            }

            // ==========================================
            // 2. FACE TRACKING (Necklace, Earrings, Forehead)
            // ==========================================
            if ((mode === 'necklace' || mode === 'earrings' || mode === 'forehead') && faceLandmarkerRef.current) {
                const faceResults = faceLandmarkerRef.current.detectForVideo(video, startTimeMs);
                if (faceResults.faceLandmarks) {
                    for (const landmarks of faceResults.faceLandmarks) {
                        
                        // FOREHEAD (Maang Tikka)
                        if (mode === 'forehead') {
                            const forehead = landmarks[10];
                            if (forehead) {
                                drawCenteredImage(ctx, images.forehead, forehead.x * canvas.width, (forehead.y * canvas.height) - 20, 100, 140);
                            }
                        }

                        // NECKLACE
                        if (mode === 'necklace') {
                            const chin = landmarks[152];
                            if (chin) {
                                // Anchor the necklace below the chin
                                drawCenteredImage(ctx, images.necklace, chin.x * canvas.width, (chin.y * canvas.height) + 140, 320, 320);
                            }
                        }

                        // EARRINGS (Cropping Pair Image)
                        if (mode === 'earrings') {
                            const leftEar = landmarks[234];
                            const rightEar = landmarks[454];
                            const img = images.earring;

                            if (img && img.width > 0) {
                                const halfWidth = img.width / 2;
                                const eHeight = img.height;
                                const renderWidth = 80;
                                const renderHeight = (eHeight / halfWidth) * renderWidth;

                                if (leftEar) {
                                    const x = leftEar.x * canvas.width;
                                    const y = leftEar.y * canvas.height;
                                    // Draw Right Half of image on the Left Ear (mirrored perspective)
                                    ctx.drawImage(img, halfWidth, 0, halfWidth, eHeight, x - (renderWidth/2), y, renderWidth, renderHeight);
                                }
                                if (rightEar) {
                                    const x = rightEar.x * canvas.width;
                                    const y = rightEar.y * canvas.height;
                                    // Draw Left Half of image on the Right Ear (mirrored perspective)
                                    ctx.drawImage(img, 0, 0, halfWidth, eHeight, x - (renderWidth/2), y, renderWidth, renderHeight);
                                }
                            }
                        }
                    }
                }
            }

            // ==========================================
            // 3. RINGS (Hand Tracking)
            // ==========================================
            if (mode === 'ring' && handLandmarkerRef.current) {
                const handResults = handLandmarkerRef.current.detectForVideo(video, startTimeMs);
                if (handResults.landmarks) {
                    for (const landmarks of handResults.landmarks) {
                        const ringFingerBase = landmarks[13];
                        if (ringFingerBase) {
                            drawCenteredImage(ctx, images.ring, ringFingerBase.x * canvas.width, ringFingerBase.y * canvas.height, 70, 70);
                        }
                    }
                }
            }

        } catch (e) {
            console.error("Error during rendering:", e);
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
    }, [cameraActive, mode]); // Rerun effect when mode changes


    return (
        <div className="tryon-page-wrapper" style={{ paddingTop: '190px', paddingBottom: '90px', minHeight: '100vh', backgroundColor: '#ffffff' }}>
            <div className="container">
                <div className="row text-center mb-5">
                    <div className="col-12">
                        <h2 className="text-dark" style={{ fontFamily: 'Playfair Display', letterSpacing: '2px' }}>
                            Virtual Try-On
                        </h2>
                        <p className="text-muted">Experience our luxury pieces instantly using AI tracking.</p>
                    </div>
                </div>

                {errorMsg && (
                    <div className="alert alert-danger d-flex align-items-center justify-content-center">
                        <AlertCircle className="me-2" /> {errorMsg}
                    </div>
                )}

                <div className="row justify-content-center">
                    <div className="col-lg-8">
                        <div className="ar-container" style={{ position: 'relative', borderRadius: '15px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.1)', backgroundColor: '#000', aspectRatio: '16/9' }}>
                            
                            <video 
                                ref={videoRef} 
                                autoPlay 
                                playsInline 
                                style={{ display: 'none' }}
                            ></video>

                            <canvas 
                                ref={canvasRef}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            ></canvas>

                            {!cameraActive && (
                                <div className="ar-overlay-state d-flex flex-column justify-content-center align-items-center" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.8)' }}>
                                    {isModelLoading ? (
                                        <>
                                            <RefreshCw className="text-white spin-animation mb-3" size={40} />
                                            <h4 className="text-white">Loading Vision ML Models...</h4>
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

                    {/* Controls Sidebar */}
                    <div className="col-lg-4 mt-4 mt-lg-0">
                        <div className="ar-controls p-4 h-100" style={{ backgroundColor: '#f8f9fa', borderRadius: '15px', border: '1px solid #e9ecef' }}>
                            <h4 className="text-dark mb-4" style={{ fontFamily: 'Playfair Display' }}>Select Jewelry</h4>
                            
                            <div className="d-grid gap-3">
                                <button 
                                    className={`btn ${mode === 'ring' ? 'btn-dark' : 'btn-outline-dark'} py-3`}
                                    onClick={() => setMode('ring')}
                                >
                                    Bridal Ring
                                </button>
                                <button 
                                    className={`btn ${mode === 'bangle' ? 'btn-dark' : 'btn-outline-dark'} py-3`}
                                    onClick={() => setMode('bangle')}
                                >
                                    Gold Bangle
                                </button>
                                <button 
                                    className={`btn ${mode === 'necklace' ? 'btn-dark' : 'btn-outline-dark'} py-3`}
                                    onClick={() => setMode('necklace')}
                                >
                                    Ruby Necklace
                                </button>
                                <button 
                                    className={`btn ${mode === 'earrings' ? 'btn-dark' : 'btn-outline-dark'} py-3`}
                                    onClick={() => setMode('earrings')}
                                >
                                    Drop Earrings
                                </button>
                                <button 
                                    className={`btn ${mode === 'forehead' ? 'btn-dark' : 'btn-outline-dark'} py-3`}
                                    onClick={() => setMode('forehead')}
                                >
                                    Maang Tikka
                                </button>
                            </div>

                            <div className="mt-5 p-3 rounded" style={{ backgroundColor: 'rgba(0, 0, 0, 0.05)', borderLeft: '4px solid #000' }}>
                                <p className="text-muted mb-0 small">
                                    <strong>Tips:</strong> For rings and bangles, show your hands clearly. For necklaces, earrings, and headpieces, face the camera directly in a well-lit environment.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TryOn;

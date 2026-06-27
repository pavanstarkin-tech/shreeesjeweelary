import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker, FaceLandmarker, DrawingUtils } from '@mediapipe/tasks-vision';
import { Camera, RefreshCw, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const TryOn = () => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [mode, setMode] = useState('ring'); // 'ring', 'earrings', 'necklace'
    const [isModelLoading, setIsModelLoading] = useState(true);
    const [cameraActive, setCameraActive] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const requestRef = useRef(null);

    const handLandmarkerRef = useRef(null);
    const faceLandmarkerRef = useRef(null);

    // Initialize MediaPipe Models
    useEffect(() => {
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
                    numHands: 1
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

                setIsModelLoading(false);
            } catch (err) {
                console.error("Error loading MediaPipe models:", err);
                setErrorMsg("Failed to load AR models. Please check your internet connection.");
                setIsModelLoading(false);
            }
        };

        initializeModels();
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

    // Render AR Overlays
    const renderLoop = () => {
        if (!videoRef.current || !canvasRef.current || !cameraActive) {
            requestRef.current = requestAnimationFrame(renderLoop);
            return;
        }

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const drawingUtils = new DrawingUtils(ctx);

        // Ensure canvas matches video size perfectly
        if (canvas.width !== video.videoWidth) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
        }

        ctx.save();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Flip canvas horizontally to mirror the camera
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        
        // Draw the video frame to the canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        let startTimeMs = performance.now();

        try {
            if (mode === 'ring' && handLandmarkerRef.current) {
                const handResults = handLandmarkerRef.current.detectForVideo(video, startTimeMs);
                if (handResults.landmarks) {
                    for (const landmarks of handResults.landmarks) {
                        // Ring finger is index 13 (base) and 14 (middle joint)
                        // We will place the ring on landmark 13
                        const ringFingerBase = landmarks[13];
                        const x = ringFingerBase.x * canvas.width;
                        const y = ringFingerBase.y * canvas.height;

                        // Draw Gold Ring Placeholder
                        ctx.beginPath();
                        ctx.ellipse(x, y, 20, 10, 0, 0, 2 * Math.PI);
                        ctx.lineWidth = 8;
                        ctx.strokeStyle = "#D4AF37"; // Gold color
                        ctx.stroke();
                        
                        // Jewel
                        ctx.beginPath();
                        ctx.arc(x, y - 5, 6, 0, 2 * Math.PI);
                        ctx.fillStyle = "#E0115F"; // Ruby red
                        ctx.fill();
                        ctx.strokeStyle = "#FFD700";
                        ctx.lineWidth = 2;
                        ctx.stroke();
                    }
                }
            } else if ((mode === 'earrings' || mode === 'necklace') && faceLandmarkerRef.current) {
                const faceResults = faceLandmarkerRef.current.detectForVideo(video, startTimeMs);
                if (faceResults.faceLandmarks) {
                    for (const landmarks of faceResults.faceLandmarks) {
                        
                        if (mode === 'earrings') {
                            // Left earlobe approx landmark 234/93, Right earlobe approx 454/323
                            const leftEar = landmarks[234];
                            const rightEar = landmarks[454];

                            const drawEarring = (ear) => {
                                if(!ear) return;
                                const x = ear.x * canvas.width;
                                const y = ear.y * canvas.height;
                                
                                // Drop Earring
                                ctx.beginPath();
                                ctx.moveTo(x, y);
                                ctx.lineTo(x, y + 30);
                                ctx.strokeStyle = "#D4AF37";
                                ctx.lineWidth = 3;
                                ctx.stroke();
                                
                                // Jewel Drop
                                ctx.beginPath();
                                ctx.arc(x, y + 35, 8, 0, 2 * Math.PI);
                                ctx.fillStyle = "#00FA9A"; // Emerald green
                                ctx.fill();
                                ctx.strokeStyle = "#D4AF37";
                                ctx.lineWidth = 2;
                                ctx.stroke();
                            };

                            drawEarring(leftEar);
                            drawEarring(rightEar);
                        }

                        if (mode === 'necklace') {
                            // Neck / Chin line approx landmarks 152 (bottom chin), 148, 377
                            const chin = landmarks[152];
                            if (chin) {
                                const x = chin.x * canvas.width;
                                const y = chin.y * canvas.height + 40; // drop down to neck

                                // Necklace Chain
                                ctx.beginPath();
                                ctx.arc(x, y - 20, 80, 0, Math.PI, false); // semi circle
                                ctx.strokeStyle = "#D4AF37";
                                ctx.lineWidth = 4;
                                ctx.stroke();

                                // Pendant
                                ctx.beginPath();
                                ctx.arc(x, y + 60, 15, 0, 2 * Math.PI);
                                ctx.fillStyle = "#E0115F";
                                ctx.fill();
                                ctx.strokeStyle = "#FFD700";
                                ctx.lineWidth = 3;
                                ctx.stroke();
                            }
                        }
                    }
                }
            }
        } catch (e) {
            console.error(e);
        }

        ctx.restore();
        requestRef.current = requestAnimationFrame(renderLoop);
    };

    // Trigger Render Loop when camera is active
    useEffect(() => {
        if (cameraActive) {
            requestRef.current = requestAnimationFrame(renderLoop);
        }
        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
        };
    }, [cameraActive, mode]);


    return (
        <div className="tryon-page-wrapper" style={{ paddingTop: '100px', minHeight: '100vh', backgroundColor: '#0a0f19' }}>
            <div className="container">
                <div className="row text-center mb-5">
                    <div className="col-12">
                        <h2 className="text-white" style={{ fontFamily: 'Playfair Display', letterSpacing: '2px' }}>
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
                        <div className="ar-container" style={{ position: 'relative', borderRadius: '15px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', backgroundColor: '#000', aspectRatio: '16/9' }}>
                            
                            {/* Hidden Video element for MediaPipe feed */}
                            <video 
                                ref={videoRef} 
                                autoPlay 
                                playsInline 
                                style={{ display: 'none' }}
                            ></video>

                            {/* Canvas for rendering Camera + AR Overlays */}
                            <canvas 
                                ref={canvasRef}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            ></canvas>

                            {!cameraActive && (
                                <div className="ar-overlay-state d-flex flex-column justify-content-center align-items-center" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.8)' }}>
                                    {isModelLoading ? (
                                        <>
                                            <RefreshCw className="text-white spin-animation mb-3" size={40} />
                                            <h4 className="text-white">Loading AI Models...</h4>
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
                        <div className="ar-controls p-4 h-100" style={{ backgroundColor: '#111827', borderRadius: '15px', border: '1px solid #1f2937' }}>
                            <h4 className="text-white mb-4" style={{ fontFamily: 'Playfair Display' }}>Select Jewelry</h4>
                            
                            <div className="d-grid gap-3">
                                <button 
                                    className={`btn ${mode === 'ring' ? 'btn-warning' : 'btn-outline-light'} py-3`}
                                    onClick={() => setMode('ring')}
                                >
                                    Royal Bridal Ring
                                </button>
                                <button 
                                    className={`btn ${mode === 'necklace' ? 'btn-warning' : 'btn-outline-light'} py-3`}
                                    onClick={() => setMode('necklace')}
                                >
                                    Heritage Ruby Necklace
                                </button>
                                <button 
                                    className={`btn ${mode === 'earrings' ? 'btn-warning' : 'btn-outline-light'} py-3`}
                                    onClick={() => setMode('earrings')}
                                >
                                    Emerald Drop Earrings
                                </button>
                            </div>

                            <div className="mt-5 p-3 rounded" style={{ backgroundColor: 'rgba(255, 215, 0, 0.1)', borderLeft: '4px solid #FFD700' }}>
                                <p className="text-white-50 mb-0 small">
                                    <strong>Tips:</strong> For rings, show your hand clearly to the camera with fingers spread. For necklaces and earrings, face the camera directly in a well-lit environment.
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

import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker, FaceLandmarker, PoseLandmarker, DrawingUtils } from '@mediapipe/tasks-vision';
import { Camera, RefreshCw, AlertCircle } from 'lucide-react';

const TryOn = () => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [isModelLoading, setIsModelLoading] = useState(true);
    const [cameraActive, setCameraActive] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const requestRef = useRef(null);

    const handLandmarkerRef = useRef(null);
    const faceLandmarkerRef = useRef(null);
    const poseLandmarkerRef = useRef(null);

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
            // 1. Pose Tracking (Shoulders, Neck, Torso, Arms)
            if (poseLandmarkerRef.current) {
                const poseResults = poseLandmarkerRef.current.detectForVideo(video, startTimeMs);
                if (poseResults.landmarks) {
                    for (const landmarks of poseResults.landmarks) {
                        const filteredPoseConnections = PoseLandmarker.POSE_CONNECTIONS.filter(conn => {
                            // Filter out Face and Hands
                            if (conn.start <= 10 || conn.end <= 10 || conn.start >= 17 || conn.end >= 17) return false;
                            // Remove Shoulder to Elbow connections
                            const leftArm = (conn.start === 11 && conn.end === 13) || (conn.start === 13 && conn.end === 11);
                            const rightArm = (conn.start === 12 && conn.end === 14) || (conn.start === 14 && conn.end === 12);
                            if (leftArm || rightArm) return false;
                            return true;
                        });
                        const filteredPoseLandmarks = landmarks.filter((_, index) => 
                            index > 10 && index < 17
                        );

                        drawingUtils.drawConnectors(landmarks, filteredPoseConnections, {
                            color: "#00FFFF", // Cyan body connections
                            lineWidth: 4
                        });
                        drawingUtils.drawLandmarks(filteredPoseLandmarks, {
                            color: "#FFFFFF",
                            lineWidth: 2,
                            radius: 6
                        });
                    }
                }
            }

            // 2. Face Tracking (Full facial mesh)
            if (faceLandmarkerRef.current) {
                const faceResults = faceLandmarkerRef.current.detectForVideo(video, startTimeMs);
                if (faceResults.faceLandmarks) {
                    for (const landmarks of faceResults.faceLandmarks) {
                        // Isolate specific jewelry anchor points
                        const anchorIndices = [10, 234, 454, 152]; // Forehead, Left Ear, Right Ear, Chin
                        const anchorLandmarks = anchorIndices.map(index => landmarks[index]).filter(Boolean);
                        
                        // Draw distinct markers on these specific points
                        drawingUtils.drawLandmarks(anchorLandmarks, {
                            color: "#FF00FF", // Magenta for jewelry anchors
                            lineWidth: 3,
                            radius: 8
                        });

                        // Optionally outline the face oval to connect them
                        drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_FACE_OVAL, { 
                            color: "#E0E0E080", // Semi-transparent white
                            lineWidth: 2
                        });
                    }
                }
            }

            // 3. Hand Tracking (Fingers)
            if (handLandmarkerRef.current) {
                const handResults = handLandmarkerRef.current.detectForVideo(video, startTimeMs);
                if (handResults.landmarks) {
                    for (const landmarks of handResults.landmarks) {
                        drawingUtils.drawConnectors(landmarks, HandLandmarker.HAND_CONNECTIONS, {
                            color: "#00FF00", // Green hand connections
                            lineWidth: 3
                        });
                        drawingUtils.drawLandmarks(landmarks, {
                            color: "#FF0000",
                            lineWidth: 2,
                            radius: 4
                        });
                    }
                }
            }

        } catch (e) {
            console.error("Error during rendering:", e);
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
    }, [cameraActive]);


    return (
        <div className="tryon-page-wrapper" style={{ paddingTop: '190px', paddingBottom: '90px', minHeight: '100vh', backgroundColor: '#ffffff' }}>
            <div className="container">
                <div className="row text-center mb-5">
                    <div className="col-12">
                        <h2 className="text-dark" style={{ fontFamily: 'Playfair Display', letterSpacing: '2px' }}>
                            Full-Body AI Tracking
                        </h2>
                        <p className="text-muted">Simultaneous Pose, Face, and Hand skeletal tracking.</p>
                    </div>
                </div>

                {errorMsg && (
                    <div className="alert alert-danger d-flex align-items-center justify-content-center">
                        <AlertCircle className="me-2" /> {errorMsg}
                    </div>
                )}

                <div className="row justify-content-center">
                    <div className="col-lg-10">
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
                        
                        <div className="mt-4 p-4 rounded text-center" style={{ backgroundColor: 'rgba(255, 215, 0, 0.1)', border: '1px solid #FFD700' }}>
                            <p className="text-dark mb-0">
                                <strong>System Status:</strong> Running FaceLandmarker, HandLandmarker, and PoseLandmarker simultaneously via WebAssembly GPU delegation. Step back to view full shoulder and neck tracking.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TryOn;

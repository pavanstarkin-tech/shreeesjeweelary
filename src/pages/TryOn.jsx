import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FilesetResolver, HandLandmarker, FaceLandmarker, PoseLandmarker } from '@mediapipe/tasks-vision';
import { Camera, RefreshCw, AlertCircle, Maximize2, Move, RotateCcw, ChevronDown, ChevronUp, ArrowLeft, Settings, X, ShoppingBag, Trash2, Plus, Minus, Check, Layers, Sparkles, ChevronRight, Download, Share2, MessageCircle, ShieldCheck, Copy, ExternalLink } from 'lucide-react';
import { db } from '../firebase';
import { ref, get } from 'firebase/database';
import { DEFAULT_PRODUCTS } from '../data/defaultProducts';
import { useCart } from '../contexts/CartContext';
import { useSettings } from '../contexts/SettingsContext';
import PageSEO from '../components/PageSEO';

const WHATSAPP_LOGO_URL = 'https://img.magnific.com/premium-vector/vector-whatsapp-social-media-logo_1093524-447.jpg?semt=ais_hybrid&w=740&q=80';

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
    const navigate = useNavigate();
    const targetProductId = location.state?.productId;

    // Cart & Settings Context Integration
    const { cartItems, addToCart, removeFromCart, updateQuantity, cartTotal, cartCount } = useCart();
    const { settings } = useSettings();
    const [addedToast, setAddedToast] = useState('');

    // Save / Share Try-On Capture & Consent State
    const [captureModalOpen, setCaptureModalOpen] = useState(false);
    const [captureMode, setCaptureMode] = useState('save'); // 'save' | 'share'
    const [capturedRawCanvas, setCapturedRawCanvas] = useState(null);
    const [capturedDataUrl, setCapturedDataUrl] = useState('');
    const [capturedProducts, setCapturedProducts] = useState([]);
    const [includeWatermark, setIncludeWatermark] = useState(true);
    const [captureConsent, setCaptureConsent] = useState(false);
    const [shutterFlash, setShutterFlash] = useState(false);
    const [shareCopied, setShareCopied] = useState(false);
    const [captureNotice, setCaptureNotice] = useState('');

    // ==========================================
    // UI State & Multi-Product Try-On Layers
    // ==========================================
    const [activeCategory, setActiveCategory] = useState('necklace');
    const [activeIndex, setActiveIndex] = useState(0);
    const [adjustments, setAdjustments] = useState({ scale: 1, offsetX: 0, offsetY: 0, rotation: 0 });
    const [showGuide, setShowGuide] = useState(true);
    const guideTimerRef = useRef(null);

    // Multi-Product Try-On active layers stack (category -> asset object)
    const [activeLayers, setActiveLayers] = useState({
        necklace: null,
        earring: null,
        bangle: null,
        ring: null,
        forehead: null
    });
    const activeLayersRef = useRef({
        necklace: null,
        earring: null,
        bangle: null,
        ring: null,
        forehead: null
    });

    // Default per-category AR presets
    const DEFAULT_CAT_ADJUSTMENTS = {
        necklace: { scale: 1, offsetX: 0, offsetY: 0, rotation: 0 },
        bangle:   { scale: 1, offsetX: 0, offsetY: 0, rotation: 0 },
        earring:  { scale: 0.8, offsetX: -3, offsetY: 73, rotation: 2 },
        ring:     { scale: 1, offsetX: 0, offsetY: -52, rotation: 0 },
        forehead: { scale: 1, offsetX: 0, offsetY: 0, rotation: 0 },
    };

    // Per-product independent fine-tune adjustments map (productId -> {scale, offsetX, offsetY, rotation})
    const [productAdjustments, setProductAdjustments] = useState({});
    const productAdjustmentsRef = useRef({});

    const getAdjustmentsForProduct = (product, catKey) => {
        const prodId = product?.id;
        if (prodId && productAdjustmentsRef.current[prodId]) {
            return productAdjustmentsRef.current[prodId];
        }
        return DEFAULT_CAT_ADJUSTMENTS[catKey] || { scale: 1, offsetX: 0, offsetY: 0, rotation: 0 };
    };

    // Currently selected product object and processed asset
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [selectedAsset, setSelectedAsset] = useState(null);

    // Left Product Specs Sidebar and Right Shopping Cart Sidebar open states
    // Desktop (>=768px): Both initially OPEN. Mobile (<768px): Both initially HIDDEN.
    const [isSpecsOpen, setIsSpecsOpen] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 768);
    const [isCartOpen, setIsCartOpen] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 768);

    const categoryGuides = {
        bangle:   { img: './assets/img/tryon-guides/guide_bangle.png',   title: 'Bangle Try-On',      tips: ['Extend both arms toward camera', 'Keep wrists clearly in frame', 'Good lighting helps tracking'] },
        ring:     { img: './assets/img/tryon-guides/guide_ring.png',     title: 'Ring Try-On',        tips: ['Hold your hand open toward camera', 'Spread fingers gently', 'Keep hand still & steady'] },
        necklace: { img: './assets/img/tryon-guides/guide_necklace.png', title: 'Necklace Try-On',    tips: ['Stand slightly back from camera', 'Show full neck & collarbone', 'Face camera straight on'] },
        earring:  { img: './assets/img/tryon-guides/guide_earring.png',  title: 'Earrings Try-On',    tips: ['Face camera directly', 'Keep both ears visible', 'Tilt head slightly for best fit'] },
        forehead: { img: './assets/img/tryon-guides/guide_forehead.png', title: 'Maang Tikka Try-On', tips: ['Face camera directly', 'Part hair to reveal forehead', 'Keep head straight & still'] },
    };

    const [processedAssets, setProcessedAssets] = useState({ ring: [], bangle: [], earring: [], necklace: [], forehead: [] });
    const [assetsReady, setAssetsReady] = useState(false);
    const [isControlsExpanded, setIsControlsExpanded] = useState(false);
    const processedAssetsRef = useRef({ ring: [], bangle: [], earring: [], necklace: [], forehead: [] });

    // Dynamic Asset Loading from Firebase / Defaults
    useEffect(() => {
        const loadAssets = async () => {
            try {
                let products = [];
                try {
                    const snapshot = await get(ref(db, 'catalog/data'));
                    if (snapshot.exists()) {
                        const val = snapshot.val();
                        products = typeof val === 'string' ? JSON.parse(val) : val;
                    }
                } catch (err) {
                    console.warn("Could not fetch TryOn products from DB, using defaults:", err);
                }

                if (!products || !Array.isArray(products) || products.length === 0) {
                    products = DEFAULT_PRODUCTS;
                }

                const grouped = { ring: [], bangle: [], earring: [], necklace: [], forehead: [] };
                
                products.forEach(p => {
                    const type = p.tryOnType || (p.category ? p.category.toLowerCase() : '');
                    if (type === 'rings' || type === 'ring') grouped.ring.push(p);
                    else if (type === 'bangles' || type === 'bangle') grouped.bangle.push(p);
                    else if (type === 'earrings' || type === 'earring') grouped.earring.push(p);
                    else if (type === 'necklaces' || type === 'necklace') grouped.necklace.push(p);
                    else if (type === 'maang_tikka' || type === 'maang tikka' || type === 'forehead') grouped.forehead.push(p);
                });

                const resolveTryOnSrc = (product) => {
                    let tryonSrc = product.images?.tryon;
                    const showcaseSrc = product.images?.showcase;

                    const isInvalidOrShowcase = !tryonSrc || 
                        tryonSrc === showcaseSrc || 
                        (typeof tryonSrc === 'string' && (
                            tryonSrc.includes('jeweelary-defults') || 
                            tryonSrc.includes('inperson-jevelary') || 
                            tryonSrc.includes('showcase')
                        ));

                    if (isInvalidOrShowcase) {
                        const type = product.tryOnType || (product.category ? product.category.toLowerCase() : '');
                        if (type === 'rings' || type === 'ring') return 'https://shreesj.com/media/tryon/tryon_p13_rings_5_nzgi41.png';
                        if (type === 'bangles' || type === 'bangle') return 'https://shreesj.com/media/tryon/tryon_p5_bangles_5_fbzhmc.png';
                        if (type === 'earrings' || type === 'earring') return 'https://shreesj.com/media/tryon/tryon_p9_earrings_7_tubdma.png';
                        if (type === 'necklaces' || type === 'necklace') return 'https://shreesj.com/media/tryon/tryon_p1_neckless_1_vkghxb.png';
                        if (type === 'maang_tikka' || type === 'forehead') return 'https://shreesj.com/media/tryon/tryon_p17_forhead_xdt0dy.png';
                    }

                    return tryonSrc;
                };

                const processImage = (src) => {
                    return new Promise((resolve) => {
                        const attemptLoad = (useCors) => {
                            const img = new Image();
                            if (useCors) img.crossOrigin = 'anonymous';
                            img.onload = () => {
                                const canvas = document.createElement('canvas');
                                canvas.width = img.naturalWidth || img.width || 300;
                                canvas.height = img.naturalHeight || img.height || 300;
                                const ctx = canvas.getContext('2d', { willReadFrequently: true });

                                try {
                                    ctx.drawImage(img, 0, 0);
                                    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                                    const data = imageData.data;
                                    for (let i = 0; i < data.length; i += 4) {
                                        if (data[i] > 235 && data[i + 1] > 235 && data[i + 2] > 235) {
                                            data[i + 3] = 0; // Transparent
                                        }
                                    }
                                    ctx.putImageData(imageData, 0, 0);
                                    canvas.thumbnailUrl = canvas.toDataURL();
                                    resolve(canvas);
                                } catch (e) {
                                    // Canvas tainted by cross-origin server without CORS header
                                    canvas.thumbnailUrl = src;
                                    resolve(canvas);
                                }
                            };
                            img.onerror = () => {
                                if (useCors) {
                                    // Retry without CORS so AR still renders
                                    attemptLoad(false);
                                    return;
                                }
                                const fallbackCanvas = document.createElement('canvas');
                                fallbackCanvas.width = 300;
                                fallbackCanvas.height = 300;
                                fallbackCanvas.thumbnailUrl = src;
                                resolve(fallbackCanvas);
                            };
                            img.src = src;
                        };
                        attemptLoad(true);
                    });
                };

                const finalAssets = { ring: [], bangle: [], earring: [], necklace: [], forehead: [] };
                for (const key in grouped) {
                    const processed = [];
                    for (const product of grouped[key]) {
                        try {
                            const tryonSrc = resolveTryOnSrc(product);
                            const canvas = await processImage(tryonSrc);
                            processed.push({ product, canvas });
                        } catch (err) {
                            console.error("Failed to load try-on image", product.images?.tryon);
                        }
                    }
                    finalAssets[key] = processed;
                    processedAssetsRef.current[key] = processed;
                }

                setProcessedAssets(finalAssets);
                setAssetsReady(true);

                // Auto-select target product or default active layers
                let initialSelectedObj = null;
                let targetCatKey = 'necklace';

                if (targetProductId) {
                    for (const catKey in finalAssets) {
                        const idx = finalAssets[catKey].findIndex(item => String(item.product.id) === String(targetProductId));
                        if (idx !== -1) {
                            targetCatKey = catKey;
                            initialSelectedObj = finalAssets[catKey][idx];
                            setActiveIndex(idx);
                            break;
                        }
                    }
                }

                if (!initialSelectedObj) {
                    initialSelectedObj = finalAssets['necklace']?.[0] || finalAssets['bangle']?.[0];
                    if (initialSelectedObj) {
                        targetCatKey = initialSelectedObj.product.tryOnType === 'bangles' ? 'bangle' : 'necklace';
                    }
                }

                if (initialSelectedObj) {
                    setActiveCategory(targetCatKey);
                    setSelectedProduct(initialSelectedObj.product);
                    setSelectedAsset(initialSelectedObj);
                    const initLayers = { necklace: null, earring: null, bangle: null, ring: null, forehead: null, [targetCatKey]: initialSelectedObj };
                    setActiveLayers(initLayers);
                    activeLayersRef.current = initLayers;
                }

            } catch (err) {
                console.error("Error loading assets from Firebase:", err);
                setAssetsReady(true);
            }
        };

        loadAssets();
    }, []);

    // Toggle product selection (Supports multi-product try-on simultaneously)
    const handleSelectProduct = (catKey, assetObj, idx) => {
        setActiveCategory(catKey);
        setActiveIndex(idx);
        setSelectedProduct(assetObj.product);
        setSelectedAsset(assetObj);

        setActiveLayers(prev => {
            const currentSelectedInCat = prev[catKey]?.product?.id === assetObj.product.id;
            // If already active, toggle off; if different or unselected, activate layer!
            const newLayerState = currentSelectedInCat ? null : assetObj;
            const updated = { ...prev, [catKey]: newLayerState };
            activeLayersRef.current = updated;
            return updated;
        });
    };

    // Remove active layer from multi try-on stack
    const handleRemoveLayer = (catKey) => {
        setActiveLayers(prev => {
            const updated = { ...prev, [catKey]: null };
            activeLayersRef.current = updated;
            return updated;
        });
    };

    // Clear all try-on layers
    const handleClearAllLayers = () => {
        const cleared = { necklace: null, earring: null, bangle: null, ring: null, forehead: null };
        setActiveLayers(cleared);
        activeLayersRef.current = cleared;
    };

    // Add selected product to cart with visual notification toast
    const handleAddToCartCurrent = (product) => {
        if (!product) return;
        addToCart(product, 1);
        setAddedToast(`Added "${product.name}" to cart!`);
        setIsCartOpen(true); // Slide open Right Shopping Cart Sidebar
        setTimeout(() => setAddedToast(''), 3000);
    };

    const showToast = (msg) => {
        setAddedToast(msg);
        setTimeout(() => setAddedToast(''), 3200);
    };

    // Helper: Get active tried-on products list
    const getActiveTriedProducts = () => {
        const layered = Object.values(activeLayersRef.current)
            .filter(Boolean)
            .map(item => item.product);
        if (layered.length > 0) return layered;
        return selectedProduct ? [selectedProduct] : [];
    };

    // Helper: Build branded composite DataURL from raw snapshot canvas
    const renderSnapshotDataUrl = (sourceCanvas, productsList, withWatermark) => {
        if (!sourceCanvas) return '';
        const out = document.createElement('canvas');
        out.width = sourceCanvas.width;
        out.height = sourceCanvas.height;
        const octx = out.getContext('2d');
        octx.drawImage(sourceCanvas, 0, 0);

        if (withWatermark) {
            const barHeight = Math.max(68, Math.round(out.height * 0.11));
            const grad = octx.createLinearGradient(0, out.height - barHeight - 24, 0, out.height);
            grad.addColorStop(0, 'rgba(13, 13, 13, 0)');
            grad.addColorStop(0.35, 'rgba(13, 13, 13, 0.78)');
            grad.addColorStop(1, 'rgba(13, 13, 13, 0.94)');
            octx.fillStyle = grad;
            octx.fillRect(0, out.height - barHeight - 24, out.width, barHeight + 24);

            // Subtle gold hairline
            octx.fillStyle = 'rgba(223, 170, 67, 0.55)';
            octx.fillRect(24, out.height - barHeight + 4, out.width - 48, 1);

            const primary = productsList?.[0];
            const brandFontSize = Math.max(15, Math.round(out.width * 0.017));
            const subFontSize = Math.max(12, Math.round(out.width * 0.013));

            octx.fillStyle = '#dfaa43';
            octx.font = `600 ${brandFontSize}px "Playfair Display", Georgia, serif`;
            octx.fillText('SHREE SATYANARAYAN JEWELLERS', 28, out.height - barHeight + 28);

            octx.fillStyle = 'rgba(255, 255, 255, 0.85)';
            octx.font = `500 ${subFontSize}px Inter, sans-serif`;
            const productSummary = primary
                ? `${primary.name}${productsList.length > 1 ? ` + ${productsList.length - 1} more` : ''}  •  ${typeof primary.price === 'number' ? '₹' + primary.price.toLocaleString('en-IN') : primary.price}`
                : 'Virtual AR Try-On Studio';
            octx.fillText(productSummary, 28, out.height - barHeight + 28 + subFontSize + 8);

            octx.textAlign = 'right';
            octx.fillStyle = 'rgba(223, 170, 67, 0.8)';
            octx.font = `600 ${Math.max(11, subFontSize - 1)}px Inter, sans-serif`;
            octx.fillText('AR VIRTUAL TRY-ON', out.width - 28, out.height - barHeight + 34);
            octx.textAlign = 'left';
        }

        return out.toDataURL('image/png', 0.95);
    };

    // Re-render preview when watermark toggle changes
    useEffect(() => {
        if (capturedRawCanvas && captureModalOpen) {
            try {
                const url = renderSnapshotDataUrl(capturedRawCanvas, capturedProducts, includeWatermark);
                setCapturedDataUrl(url);
            } catch (e) {
                console.warn('Could not re-render watermarked snapshot:', e);
            }
        }
    }, [includeWatermark, capturedRawCanvas, captureModalOpen, capturedProducts]);

    // Capture current AR Try-On frame
    const handleCaptureTryOn = (mode = 'save') => {
        if (!cameraActive || !canvasRef.current || canvasRef.current.width === 0) {
            showToast('Enable your camera first to capture your Try-On look.');
            return;
        }

        setShutterFlash(true);
        setTimeout(() => setShutterFlash(false), 260);

        const activeProds = getActiveTriedProducts();
        setCapturedProducts(activeProds);
        setCaptureMode(mode);
        setCaptureNotice('');
        setShareCopied(false);

        const srcCanvas = canvasRef.current;
        const copyCanvas = document.createElement('canvas');
        copyCanvas.width = srcCanvas.width;
        copyCanvas.height = srcCanvas.height;
        const cctx = copyCanvas.getContext('2d');
        cctx.drawImage(srcCanvas, 0, 0);

        try {
            const dataUrl = renderSnapshotDataUrl(copyCanvas, activeProds, includeWatermark);
            setCapturedRawCanvas(copyCanvas);
            setCapturedDataUrl(dataUrl);
            setCaptureModalOpen(true);
        } catch (err) {
            // Fallback: If a remote jewellery image lacked CORS headers and tainted canvas, capture the mirrored video frame
            console.warn('AR canvas export blocked by CORS, falling back to video frame:', err);
            try {
                const video = videoRef.current;
                const fallback = document.createElement('canvas');
                fallback.width = video.videoWidth || 1280;
                fallback.height = video.videoHeight || 720;
                const fctx = fallback.getContext('2d');
                fctx.translate(fallback.width, 0);
                fctx.scale(-1, 1);
                fctx.drawImage(video, 0, 0, fallback.width, fallback.height);
                fctx.setTransform(1, 0, 0, 1, 0, 0);
                const dataUrl = renderSnapshotDataUrl(fallback, activeProds, includeWatermark);
                setCapturedRawCanvas(fallback);
                setCapturedDataUrl(dataUrl);
                setCaptureNotice('Some external jewellery assets restricted direct export; product details are tagged on your snapshot.');
                setCaptureModalOpen(true);
            } catch (fallbackErr) {
                showToast('Unable to capture snapshot right now. Please try again.');
            }
        }
    };

    // Save Try-On: Download PNG after explicit consent
    const handleDownloadSnapshot = () => {
        if (!captureConsent || !capturedDataUrl) return;
        const primaryName = capturedProducts[0]?.name || 'virtual-look';
        const slug = primaryName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        const link = document.createElement('a');
        link.href = capturedDataUrl;
        link.download = `ss-jewellers-tryon-${slug || 'look'}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast('Try-On photo saved to your device!');
    };

    // Share Try-On: Native Web Share API (with image file) or smart fallback
    const handleShareSnapshot = async () => {
        if (!captureConsent || !capturedDataUrl) return;
        const primary = capturedProducts[0];
        const shareTitle = primary
            ? `Trying on ${primary.name} at Shree Satyanarayan Jewellers`
            : 'My Virtual Jewellery Try-On Look';
        const shareText = primary
            ? `Look how this ${primary.name} (${typeof primary.price === 'number' ? '₹' + primary.price.toLocaleString('en-IN') : primary.price}) looks on me! Tried it virtually at Shree Satyanarayan Jewellers.`
            : 'Check out my Virtual Jewellery Try-On look from Shree Satyanarayan Jewellers!';
        const basePath = window.location.pathname.startsWith('/shreeesjeweelary') ? '/shreeesjeweelary' : '';
        const shareUrl = `${window.location.origin}${basePath}/try-on`;

        try {
            const res = await fetch(capturedDataUrl);
            const blob = await res.blob();
            const file = new File([blob], 'ss-jewellers-tryon.png', { type: 'image/png' });

            if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    title: shareTitle,
                    text: shareText,
                    files: [file]
                });
                showToast('Look shared successfully!');
                return;
            }
            if (navigator.share) {
                await navigator.share({
                    title: shareTitle,
                    text: shareText,
                    url: shareUrl
                });
                showToast('Look link shared!');
                return;
            }
        } catch (err) {
            if (err?.name === 'AbortError') return;
        }

        // Desktop fallback: copy share message + link
        try {
            await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
            setShareCopied(true);
            showToast('Share text & link copied! You can also download the photo to attach.');
            setTimeout(() => setShareCopied(false), 3000);
        } catch (e) {
            handleDownloadSnapshot();
        }
    };

    // Share look message to Friends/Family via WhatsApp
    const handleShareToFriendsWhatsApp = () => {
        if (!captureConsent) return;
        const primary = capturedProducts[0];
        const basePath = window.location.pathname.startsWith('/shreeesjeweelary') ? '/shreeesjeweelary' : '';
        const shareUrl = `${window.location.origin}${basePath}/try-on`;
        const msg = primary
            ? `Hey! What do you think of this *${primary.name}* (${typeof primary.price === 'number' ? '₹' + primary.price.toLocaleString('en-IN') : primary.price}) I just tried on virtually at Shree Satyanarayan Jewellers? ✨\nTry it here: ${shareUrl}`
            : `Check out my virtual jewellery try-on look from Shree Satyanarayan Jewellers! ✨\n${shareUrl}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    };

    // AR-to-WhatsApp: Enquire directly with the store about the exact product(s) being tried on
    const handleWhatsAppEnquiry = (specificProduct = null) => {
        const rawNumber = settings?.whatsapp?.number || settings?.contact?.phone || '919876543210';
        const cleanNumber = String(rawNumber).replace(/\D/g, '') || '919876543210';

        const activeList = specificProduct ? [specificProduct] : getActiveTriedProducts();
        const primary = specificProduct || selectedProduct || activeList[0];
        const basePath = window.location.pathname.startsWith('/shreeesjeweelary') ? '/shreeesjeweelary' : '';
        const storeUrl = `${window.location.origin}${basePath}/shop`;

        let message = '';
        if (primary) {
            const priceStr = typeof primary.price === 'number'
                ? '₹' + primary.price.toLocaleString('en-IN')
                : (primary.price || 'Price on request');
            const extraLayers = activeList.filter(p => p.id !== primary.id);

            message = `Hello Shree Satyanarayan Jewellers! ✨\n\n` +
                `I am currently trying on this piece in your *AR Virtual Try-On* and would like to enquire about it:\n\n` +
                `• *Product:* ${primary.name}\n` +
                `• *Category:* ${primary.category || primary.tryOnType || 'Jewellery'}\n` +
                `• *Price:* ${priceStr}\n` +
                `• *Product Code:* ${primary.id}\n`;

            if (extraLayers.length > 0) {
                message += `\n*Also paired in my AR look:*\n`;
                extraLayers.forEach(p => {
                    const pPrice = typeof p.price === 'number' ? '₹' + p.price.toLocaleString('en-IN') : p.price;
                    message += `• ${p.name} (${pPrice})\n`;
                });
            }

            message += `\nCould you please share gold weight, purity details, and availability?\n${storeUrl}`;
        } else {
            message = `Hello Shree Satyanarayan Jewellers! ✨ I'm exploring your AR Virtual Try-On studio and would love assistance choosing a piece.`;
        }

        window.open(`https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    };

    // Reset guide popup on category change, auto-dismiss after 4s
    useEffect(() => {
        setShowGuide(true);
        if (guideTimerRef.current) clearTimeout(guideTimerRef.current);
        guideTimerRef.current = setTimeout(() => setShowGuide(false), 4000);
        return () => clearTimeout(guideTimerRef.current);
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

    useEffect(() => {
        const checkAndAutoStart = async () => {
            try {
                const permissionStatus = await navigator.permissions.query({ name: 'camera' });
                if (permissionStatus.state === 'granted') {
                    startCamera();
                }
            } catch (e) {}
        };
        checkAndAutoStart();
    }, []);


    // ==========================================
    // Multi-Product AR Render Loop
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
        
        // Mirror Camera Feed
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const layers = activeLayersRef.current;
        const startTimeMs = performance.now();

        // Helper to draw auto-rotated image with per-product adjustments applied
        const drawAdjusted = (img, x, y, baseWidth, baseHeight, baseAngleRadians, adj) => {
            const scale = adj?.scale ?? 1;
            const offsetX = adj?.offsetX ?? 0;
            const offsetY = adj?.offsetY ?? 0;
            const rotation = adj?.rotation ?? 0;

            const w = baseWidth * scale;
            const h = baseHeight * scale;
            const finalX = x - parseInt(offsetX); 
            const finalY = y + parseInt(offsetY);
            const finalAngle = baseAngleRadians + (rotation * Math.PI / 180);

            ctx.save();
            ctx.translate(finalX, finalY);
            ctx.rotate(finalAngle);
            ctx.drawImage(img, -w / 2, -h / 2, w, h);
            ctx.restore();
        };

        const getHeadTilt = (landmarks) => {
            const leftEye = landmarks[33];
            const rightEye = landmarks[263];
            if (!leftEye || !rightEye) return 0;
            return Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x);
        };

        try {
            // Safely execute MediaPipe Vision Detectors once per frame
            let handResults = null;
            let faceResults = null;
            let poseResults = null;

            if ((layers.ring || layers.bangle) && handLandmarkerRef.current) {
                try { handResults = handLandmarkerRef.current.detectForVideo(video, startTimeMs); } catch (e) {}
            }
            if ((layers.necklace || layers.earring || layers.forehead) && faceLandmarkerRef.current) {
                try { faceResults = faceLandmarkerRef.current.detectForVideo(video, startTimeMs); } catch (e) {}
            }
            if (layers.bangle && poseLandmarkerRef.current) {
                try { poseResults = poseLandmarkerRef.current.detectForVideo(video, startTimeMs); } catch (e) {}
            }

            // 1. BANGLES (Dual Hand Wrist & Pose Wrist Landmark Tracking)
            if (layers.bangle) {
                const bangleAdj = getAdjustmentsForProduct(layers.bangle.product, 'bangle');
                let bangleDrawn = false;

                // Priority 1: Hand Landmarker Wrist Tracking (Fast, reliable close-up wrist tracking)
                if (handResults && handResults.landmarks && handResults.landmarks.length > 0) {
                    for (const landmarks of handResults.landmarks) {
                        const wrist = landmarks[0];
                        const mcp = landmarks[9];
                        if (wrist) {
                            let armAngle = 0;
                            if (mcp) {
                                const dx = mcp.x - wrist.x;
                                const dy = mcp.y - wrist.y;
                                armAngle = Math.atan2(dy, dx) - (Math.PI / 2);
                            }
                            drawAdjusted(layers.bangle.canvas, wrist.x * canvas.width, wrist.y * canvas.height, 140, 140, armAngle, bangleAdj);
                            bangleDrawn = true;
                        }
                    }
                }

                // Priority 2: Pose Landmarker Wrist Tracking (Full upper-body view fallback)
                if (!bangleDrawn && poseResults && poseResults.landmarks) {
                    for (const landmarks of poseResults.landmarks) {
                        if (landmarks[15]) {
                            const dx = landmarks[13] ? landmarks[15].x - landmarks[13].x : 0;
                            const dy = landmarks[13] ? landmarks[15].y - landmarks[13].y : 1;
                            const armAngle = Math.atan2(dy, dx) - (Math.PI / 2);
                            drawAdjusted(layers.bangle.canvas, landmarks[15].x * canvas.width, landmarks[15].y * canvas.height, 140, 140, armAngle, bangleAdj);
                        }
                        if (landmarks[16]) {
                            const dx = landmarks[14] ? landmarks[16].x - landmarks[14].x : 0;
                            const dy = landmarks[14] ? landmarks[16].y - landmarks[14].y : 1;
                            const armAngle = Math.atan2(dy, dx) - (Math.PI / 2);
                            drawAdjusted(layers.bangle.canvas, landmarks[16].x * canvas.width, landmarks[16].y * canvas.height, 140, 140, armAngle, bangleAdj);
                        }
                    }
                }
            }

            // 2. FACE (Necklace, Earrings, Maang Tikka Tracking)
            if ((layers.necklace || layers.earring || layers.forehead) && faceResults && faceResults.faceLandmarks) {
                for (const landmarks of faceResults.faceLandmarks) {
                    const headTilt = getHeadTilt(landmarks);

                    if (layers.forehead) {
                        const foreheadAdj = getAdjustmentsForProduct(layers.forehead.product, 'forehead');
                        const foreheadPoint = landmarks[10];
                        if (foreheadPoint) drawAdjusted(layers.forehead.canvas, foreheadPoint.x * canvas.width, (foreheadPoint.y * canvas.height) - 20, 100, 140, headTilt, foreheadAdj);
                    }
                    
                    if (layers.necklace) {
                        const necklaceAdj = getAdjustmentsForProduct(layers.necklace.product, 'necklace');
                        const chinPoint = landmarks[152];
                        if (chinPoint) drawAdjusted(layers.necklace.canvas, chinPoint.x * canvas.width, (chinPoint.y * canvas.height) + 140, 320, 320, headTilt, necklaceAdj);
                    }

                    if (layers.earring) {
                        const earringAdj = getAdjustmentsForProduct(layers.earring.product, 'earring');
                        const leftEar = landmarks[234];
                        const rightEar = landmarks[454];
                        const img = layers.earring.canvas;
                        if (img && img.width > 0) {
                            const halfWidth = img.width / 2;
                            const eHeight = img.height;
                            const renderWidth = 80;
                            const renderHeight = (eHeight / halfWidth) * renderWidth;
                            const w = renderWidth * earringAdj.scale;
                            const h = renderHeight * earringAdj.scale;
                            const finalAngle = headTilt + (earringAdj.rotation * Math.PI / 180);

                            if (leftEar) {
                                const finalX = (leftEar.x * canvas.width) - parseInt(earringAdj.offsetX);
                                const finalY = (leftEar.y * canvas.height) + parseInt(earringAdj.offsetY);
                                ctx.save();
                                ctx.translate(finalX, finalY);
                                ctx.rotate(finalAngle);
                                ctx.drawImage(img, halfWidth, 0, halfWidth, eHeight, -w/2, -h/2, w, h);
                                ctx.restore();
                            }
                            if (rightEar) {
                                const finalX = (rightEar.x * canvas.width) - parseInt(earringAdj.offsetX);
                                const finalY = (rightEar.y * canvas.height) + parseInt(earringAdj.offsetY);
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

            // 3. RINGS (Hand Tracking)
            if (layers.ring && handResults && handResults.landmarks) {
                const ringAdj = getAdjustmentsForProduct(layers.ring.product, 'ring');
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
                        drawAdjusted(layers.ring.canvas, ringBase.x * canvas.width, ringBase.y * canvas.height, 70, 70, fingerAngle, ringAdj);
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
        requestRef.current = requestAnimationFrame(renderLoop);
        return () => cancelAnimationFrame(requestRef.current);
    }, [cameraActive, productAdjustments, assetsReady]);

    const currentActiveLayerProduct = activeLayers[activeCategory]?.product || selectedProduct;
    const currentAdjustments = getAdjustmentsForProduct(currentActiveLayerProduct, activeCategory);

    const handleAdjustment = (e) => {
        const { name, value } = e.target;
        const targetId = currentActiveLayerProduct?.id;
        if (!targetId) return;

        const updated = {
            ...productAdjustmentsRef.current,
            [targetId]: {
                ...currentAdjustments,
                [name]: parseFloat(value)
            }
        };

        productAdjustmentsRef.current = updated;
        setProductAdjustments(updated);
    };

    const handleResetAdjustments = () => {
        const targetId = currentActiveLayerProduct?.id;
        if (!targetId) return;

        const defaultSetting = DEFAULT_CAT_ADJUSTMENTS[activeCategory] || { scale: 1, offsetX: 0, offsetY: 0, rotation: 0 };
        const updated = {
            ...productAdjustmentsRef.current,
            [targetId]: { ...defaultSetting }
        };

        productAdjustmentsRef.current = updated;
        setProductAdjustments(updated);
    };

    // Calculate active try-on items count
    const activeLayersCount = useMemo(() => {
        return Object.values(activeLayers).filter(Boolean).length;
    }, [activeLayers]);

    return (
        <div className="tryon-layout-wrapper">
            <PageSEO
                title="Virtual AR Jewellery Try-On | Shree Satyanarayan Jewellers, Bargarh"
                description="Try on 22K gold necklaces, earrings, bangles, rings, and maang tikka live using your camera at Shree Satyanarayan Jewellers."
            />
            {/* Notification Toast */}
            {addedToast && (
                <div className="tryon-toast-alert">
                    <Check size={18} className="me-2 text-success" />
                    <span>{addedToast}</span>
                </div>
            )}

            {/* ==========================================
                LEFT SIDEBAR: PRODUCT SPECS & COMBO STACK
               ========================================== */}
            <aside className={`tryon-left-sidebar ${isSpecsOpen ? 'open' : 'closed'}`}>
                <div className="tryon-sidebar-header">
                    <h5 className="m-0 text-white d-flex align-items-center gap-2 fw-bold" style={{ fontFamily: 'Playfair Display' }}>
                        <Sparkles size={20} className="text-gold" /> Product Specs
                    </h5>
                    <button className="tryon-sidebar-close" onClick={() => setIsSpecsOpen(false)} title="Close Specs">
                        <X size={20} />
                    </button>
                </div>

                <div className="tryon-sidebar-body p-4">
                    {selectedProduct ? (
                        <div className="selected-product-card-luxury">
                            <div className="product-thumb-preview text-center" style={{ background: 'rgba(255,255,255,0.04)', padding: '16px', borderRadius: '20px', position: 'relative' }}>
                                <img 
                                    src={selectedAsset?.canvas?.thumbnailUrl || selectedProduct.images?.showcase || selectedProduct.image} 
                                    alt={selectedProduct.name} 
                                    className="img-fluid"
                                    style={{ maxHeight: '220px', width: '100%', objectFit: 'contain', filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.6))' }}
                                />
                                <span className="product-cat-pill">{selectedProduct.category || selectedProduct.tryOnType}</span>
                            </div>

                            <div className="product-details-content mt-3">
                                <div className="d-flex justify-content-between align-items-start">
                                    <h4 className="product-title-heading">{selectedProduct.name}</h4>
                                    <div className="rating-tag">★ {selectedProduct.rating || "4.9"}</div>
                                </div>

                                <div className="price-tag-large my-2">
                                    {typeof selectedProduct.price === 'number' ? "₹" + selectedProduct.price.toLocaleString('en-IN') : selectedProduct.price}
                                </div>

                                <p className="product-description-text">
                                    {selectedProduct.description || "Handcrafted with fine 22K gold, precious gemstones, and traditional artistry for special celebrations."}
                                </p>

                                <div className="stock-info-row mb-3">
                                    <span className="stock-dot"></span>
                                    <span className="stock-text">In Stock • Express Insured Delivery</span>
                                </div>

                                {/* Main Add to Cart Button */}
                                <button 
                                    className="btn btn-gold-add-cart w-100 py-3 font-weight-bold shadow-lg"
                                    style={{ borderRadius: '20px' }}
                                    onClick={() => handleAddToCartCurrent(selectedProduct)}
                                >
                                    <ShoppingBag size={18} className="me-2" /> Add to Shopping Bag
                                </button>

                                {/* AR-to-WhatsApp Enquiry Button */}
                                <button
                                    className="btn btn-whatsapp-enquire w-100 py-3 mt-2 fw-bold"
                                    onClick={() => handleWhatsAppEnquiry(selectedProduct)}
                                >
                                    <img src={WHATSAPP_LOGO_URL} alt="WhatsApp" className="whatsapp-btn-logo me-2" /> Enquire on WhatsApp
                                </button>

                                {/* Quick Save & Share Row */}
                                <div className="d-flex gap-2 mt-2">
                                    <button
                                        className="btn btn-tryon-ghost flex-fill py-2"
                                        onClick={() => handleCaptureTryOn('save')}
                                        title="Save Try-On photo"
                                    >
                                        <Download size={15} className="me-1" /> Save Look
                                    </button>
                                    <button
                                        className="btn btn-tryon-ghost flex-fill py-2"
                                        onClick={() => handleCaptureTryOn('share')}
                                        title="Share Try-On look"
                                    >
                                        <Share2 size={15} className="me-1" /> Share
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-5 text-white-50">
                            <Sparkles size={36} className="mb-3 text-gold" />
                            <p>Select any jewelry design from the bottom menu to view specs.</p>
                        </div>
                    )}

                    {/* Active Combo Stack Section */}
                    <div className="active-layers-combo-section mt-4 pt-3 border-top border-secondary">
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h6 className="section-subtitle m-0 text-gold d-flex align-items-center">
                                <Layers size={16} className="me-2" /> Active Combo Stack ({activeLayersCount})
                            </h6>
                            {activeLayersCount > 0 && (
                                <button className="btn-clear-layers" onClick={handleClearAllLayers}>Clear All</button>
                            )}
                        </div>

                        <div className="layers-list-wrapper">
                            {['necklace', 'earring', 'bangle', 'ring', 'forehead'].map(cat => {
                                const layerItem = activeLayers[cat];
                                const catName = cat === 'necklace' ? 'Necklace' : cat === 'earring' ? 'Earrings' : cat === 'bangle' ? 'Bangles' : cat === 'ring' ? 'Ring' : 'Maang Tikka';
                                return (
                                    <div key={cat} className={`layer-row-item ${layerItem ? 'active' : 'empty'}`}>
                                        <span className="layer-cat-name">{catName}</span>
                                        {layerItem ? (
                                            <div className="d-flex align-items-center gap-2">
                                                <span className="layer-product-name">{layerItem.product.name}</span>
                                                <button 
                                                    className="layer-remove-btn" 
                                                    onClick={() => handleRemoveLayer(cat)}
                                                    title="Remove from AR"
                                                >
                                                    <X size={14} />
                                                </button>
                                            </div>
                                        ) : (
                                            <span className="layer-none">None selected</span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </aside>

            {/* ==========================================
                CENTER AR CAMERA VIEWPORT
               ========================================== */}
            <div className="tryon-camera-viewport">
                {/* Background Video & AR Canvas */}
                <video ref={videoRef} autoPlay playsInline className="snap-video"></video>
                <canvas ref={canvasRef} className="snap-canvas"></canvas>

                {/* Camera Shutter Flash Effect */}
                {shutterFlash && <div className="tryon-shutter-flash" />}

                {/* Error Overlay */}
                {errorMsg && (
                    <div className="snap-error">
                        <AlertCircle className="me-2" /> {errorMsg}
                    </div>
                )}

                {/* Loading / Camera Enable Overlay */}
                {!cameraActive && (
                    <div className="snap-overlay-state">
                        {isModelLoading || !assetsReady ? (
                            <>
                                <RefreshCw className="text-white spin-animation mb-3" size={44} />
                                <h4 className="text-white">Loading Engine & Assets...</h4>
                            </>
                        ) : (
                            <>
                                <Camera className="text-white mb-3" size={54} />
                                <button className="btn btn-outline-light px-5 py-3 rounded-pill font-weight-bold" onClick={startCamera}>
                                    Enable Camera
                                </button>
                            </>
                        )}
                    </div>
                )}

                {/* Top Control Bar */}
                <div className="snap-top-bar">
                    <div className="d-flex align-items-center gap-2">
                        <Link to="/" className="snap-icon-btn" title="Back to Home">
                            <ArrowLeft size={22} />
                        </Link>
                        <button 
                            className={`snap-icon-btn ${isSpecsOpen ? 'active' : ''}`}
                            title="Product Specs"
                            onClick={() => setIsSpecsOpen(!isSpecsOpen)}
                        >
                            <Sparkles size={22} />
                        </button>
                    </div>

                    {/* Active Selected Product Badge (Desktop Only) */}
                    {selectedProduct && (
                        <div className="active-product-badge text-center d-none d-md-flex">
                            <span className="product-name">{selectedProduct.name}</span>
                            <span className="product-price">
                                {typeof selectedProduct.price === 'number' ? "₹" + selectedProduct.price.toLocaleString('en-IN') : selectedProduct.price}
                            </span>
                        </div>
                    )}

                    <div className="d-flex gap-3 align-items-center">
                        <button 
                            className="snap-icon-btn" 
                            title="Fine-Tune Placement"
                            onClick={() => setIsControlsExpanded(!isControlsExpanded)}
                        >
                            <Settings size={22} />
                        </button>
                        <button 
                            className={`snap-icon-btn ${isCartOpen ? 'active' : ''}`}
                            title="Shopping Cart"
                            onClick={() => setIsCartOpen(!isCartOpen)}
                        >
                            <ShoppingBag size={22} />
                            {cartCount > 0 && <span className="cart-badge-dot">{cartCount}</span>}
                        </button>
                    </div>
                </div>

                {/* Floating Adjustments Drawer (Fine-tune controls) */}
                <div className={`snap-adjustments-drawer ${isControlsExpanded ? 'open' : ''}`}>
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <div>
                            <h5 className="text-white m-0" style={{ fontFamily: 'Playfair Display' }}>Fine-Tune Position</h5>
                            {currentActiveLayerProduct && (
                                <small className="text-gold d-block mt-1">{currentActiveLayerProduct.name}</small>
                            )}
                        </div>
                        <button className="text-white bg-transparent border-0 p-0" onClick={() => setIsControlsExpanded(false)}>
                            <X size={22} />
                        </button>
                    </div>
                    
                    <div className="mb-4">
                        <label className="form-label d-flex justify-content-between text-white-50 small">
                            <span><Maximize2 size={14} className="me-1"/> Scale</span>
                            <span>{(currentAdjustments.scale || 1).toFixed(1)}x</span>
                        </label>
                        <input type="range" className="luxury-slider" name="scale" min="0.5" max="2" step="0.1" value={currentAdjustments.scale || 1} onChange={handleAdjustment} />
                    </div>

                    <div className="mb-4">
                        <label className="form-label d-flex justify-content-between text-white-50 small">
                            <span><Move size={14} className="me-1"/> Offset X</span>
                            <span>{currentAdjustments.offsetX || 0}px</span>
                        </label>
                        <input type="range" className="luxury-slider" name="offsetX" min="-100" max="100" step="1" value={currentAdjustments.offsetX || 0} onChange={handleAdjustment} />
                    </div>

                    <div className="mb-4">
                        <label className="form-label d-flex justify-content-between text-white-50 small">
                            <span><Move size={14} className="me-1"/> Offset Y</span>
                            <span>{currentAdjustments.offsetY || 0}px</span>
                        </label>
                        <input type="range" className="luxury-slider" name="offsetY" min="-100" max="100" step="1" value={currentAdjustments.offsetY || 0} onChange={handleAdjustment} />
                    </div>

                    <div className="mb-4">
                        <label className="form-label d-flex justify-content-between text-white-50 small">
                            <span><RotateCcw size={14} className="me-1"/> Rotation</span>
                            <span>{currentAdjustments.rotation || 0}°</span>
                        </label>
                        <input type="range" className="luxury-slider" name="rotation" min="-180" max="180" step="1" value={currentAdjustments.rotation || 0} onChange={handleAdjustment} />
                    </div>

                    <button className="btn btn-luxury-reset text-white border-white w-100 mt-2 py-2" onClick={handleResetAdjustments}>
                        Reset Product Defaults
                    </button>
                </div>

                {/* Floating Right-Side Vertical AR Action Dock: Save, Share, WhatsApp */}
                {cameraActive && (
                    <div className="tryon-floating-actions">
                        <button
                            className="tryon-action-pill tryon-action-capture"
                            onClick={() => handleCaptureTryOn('save')}
                            data-tooltip="Save Look"
                            aria-label="Save Try-On Photo"
                            title="Save Try-On Photo"
                        >
                            <Camera size={20} />
                        </button>
                        <button
                            className="tryon-action-pill tryon-action-share"
                            onClick={() => handleCaptureTryOn('share')}
                            data-tooltip="Share Look"
                            aria-label="Share Try-On Look"
                            title="Share Try-On Look"
                        >
                            <Share2 size={19} />
                        </button>
                        <button
                            className="tryon-action-pill tryon-action-whatsapp"
                            onClick={() => handleWhatsAppEnquiry()}
                            data-tooltip="Enquire on WhatsApp"
                            aria-label="Enquire on WhatsApp about this product"
                            title="Enquire on WhatsApp"
                        >
                            <img src={WHATSAPP_LOGO_URL} alt="WhatsApp" className="tryon-whatsapp-circle-img" />
                        </button>
                    </div>
                )}

                {/* Bottom UI: Category Selector Pills & Product Lenses */}
                <div className="snap-bottom-ui">
                    {/* Category Selector Pills */}
                    <div className="snap-categories-scroll">
                        {['necklace', 'bangle', 'earring', 'ring', 'forehead'].map(cat => (
                            <button 
                                key={cat}
                                className={`snap-category-pill ${activeCategory === cat ? 'active' : ''}`}
                                onClick={() => {
                                    setActiveCategory(cat);
                                    setActiveIndex(0);
                                }}
                            >
                                {cat === 'necklace' ? 'Necklaces' : cat === 'bangle' ? 'Bangles' : cat === 'earring' ? 'Earrings' : cat === 'ring' ? 'Rings' : 'Maang Tikka'}
                                {activeLayers[cat] && <span className="active-layer-indicator">•</span>}
                            </button>
                        ))}
                    </div>

                    {/* Product Variation Lenses */}
                    <div className="snap-lenses-scroll">
                        {!assetsReady ? (
                            <div className="d-flex align-items-center gap-3 justify-content-center w-100 py-1 overflow-hidden">
                                {[1, 2, 3, 4, 5, 6].map((n) => (
                                    <div key={n} className="product-lens-skeleton">
                                        <div className="skeleton-circle-inner"></div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            processedAssets[activeCategory]?.map((assetObj, idx) => {
                                const isCurrentlyLayered = activeLayers[activeCategory]?.product?.id === assetObj.product.id;
                                return (
                                    <button 
                                        key={assetObj.product.id || idx}
                                        onClick={() => handleSelectProduct(activeCategory, assetObj, idx)}
                                        className={`snap-lens ${isCurrentlyLayered ? 'active' : ''}`}
                                        style={{ backgroundImage: `url("${assetObj.canvas.thumbnailUrl}")` }}
                                        aria-label={`Select ${assetObj.product.name}`}
                                        title={assetObj.product.name}
                                    >
                                        {isCurrentlyLayered && <div className="lens-check-overlay"><Check size={16} /></div>}
                                    </button>
                                );
                            })
                        )}
                        {assetsReady && processedAssets[activeCategory]?.length === 0 && (
                            <p className="text-white-50 small text-center mt-4 w-100">No designs found.</p>
                        )}
                    </div>
                </div>

                {/* Pose Guide Popup */}
                {categoryGuides[activeCategory] && (
                    <div className={`tryon-guide-popup ${showGuide ? 'visible' : ''}`}>
                        <button
                            className="tryon-guide-close"
                            onClick={() => { setShowGuide(false); clearTimeout(guideTimerRef.current); }}
                            aria-label="Close guide"
                        >✕</button>
                        <img
                            src={categoryGuides[activeCategory].img}
                            alt={categoryGuides[activeCategory].title}
                            className="tryon-guide-img"
                        />
                        <div className="tryon-guide-body">
                            <h5 className="tryon-guide-title">{categoryGuides[activeCategory].title}</h5>
                            <ul className="tryon-guide-tips">
                                {categoryGuides[activeCategory].tips.map((tip, i) => (
                                    <li key={i}>✦ {tip}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}
            </div>

            {/* ==========================================
                RIGHT SIDEBAR: SHOPPING BAG CART
               ========================================== */}
            <aside className={`tryon-right-sidebar ${isCartOpen ? 'open' : 'closed'}`}>
                <div className="tryon-sidebar-header">
                    <h5 className="m-0 text-white d-flex align-items-center gap-2 fw-bold" style={{ fontFamily: 'Playfair Display' }}>
                        <ShoppingBag size={20} className="text-gold" /> Shopping Bag ({cartCount})
                    </h5>
                    <button className="tryon-sidebar-close" onClick={() => setIsCartOpen(false)} title="Close Cart">
                        <X size={20} />
                    </button>
                </div>

                <div className="tryon-sidebar-body p-4 d-flex flex-column h-100">
                    {cartItems.length === 0 ? (
                        <div className="text-center py-5 text-white-50 my-auto">
                            <ShoppingBag size={48} className="mb-3 text-gold opacity-50" />
                            <h5>Your Shopping Bag is Empty</h5>
                            <p className="small">Try on jewelry designs and click "Add to Shopping Bag" to add items.</p>
                        </div>
                    ) : (
                        <>
                            <div className="cart-items-scrollable flex-grow-1">
                                {cartItems.map((item) => (
                                    <div key={item.id} className="cart-item-row-luxury">
                                        <img 
                                            src={item.image || item.images?.showcase} 
                                            alt={item.name} 
                                            className="cart-item-thumb"
                                        />
                                        <div className="cart-item-details">
                                            <h6 className="cart-item-title">{item.name}</h6>
                                            <div className="cart-item-price">
                                                {typeof item.price === 'number' ? "₹" + item.price.toLocaleString('en-IN') : item.price}
                                            </div>
                                            
                                            {/* Quantity Controls */}
                                            <div className="qty-control-wrap mt-2">
                                                <button className="qty-btn" onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                                                    <Minus size={12} />
                                                </button>
                                                <span className="qty-val">{item.quantity}</span>
                                                <button className="qty-btn" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                                                    <Plus size={12} />
                                                </button>
                                            </div>
                                        </div>
                                        <button 
                                            className="cart-item-delete-btn" 
                                            onClick={() => removeFromCart(item.id)}
                                            title="Remove item"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            {/* Cart Subtotal & Checkout CTA */}
                            <div className="cart-footer-summary pt-3 mt-auto border-top border-secondary">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <span className="text-white-50">Subtotal</span>
                                    <span className="cart-subtotal-gold">
                                        ₹{cartTotal.toLocaleString('en-IN')}
                                    </span>
                                </div>
                                <button 
                                    className="btn btn-gold-checkout w-100 py-3 font-weight-bold"
                                    style={{ borderRadius: '20px' }}
                                    onClick={() => navigate('/checkout')}
                                >
                                    Proceed to Checkout <ChevronRight size={18} className="ms-1" />
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </aside>

            {/* ==========================================
                SAVE & SHARE TRY-ON MODAL (WITH CLEAR CONSENT)
               ========================================== */}
            {captureModalOpen && (
                <div className="tryon-capture-backdrop" onClick={() => setCaptureModalOpen(false)}>
                    <div className="tryon-capture-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="tryon-capture-header">
                            <div>
                                <span className="tryon-capture-kicker">VIRTUAL TRY-ON STUDIO</span>
                                <h4 className="m-0 text-white" style={{ fontFamily: 'Playfair Display' }}>
                                    {captureMode === 'share' ? 'Share Your Jewellery Look' : 'Save Your Try-On Photo'}
                                </h4>
                            </div>
                            <button
                                className="tryon-sidebar-close"
                                onClick={() => setCaptureModalOpen(false)}
                                aria-label="Close capture preview"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="tryon-capture-body">
                            {/* Captured Photo Preview */}
                            <div className="tryon-capture-preview-frame">
                                {capturedDataUrl && (
                                    <img src={capturedDataUrl} alt="Virtual Try-On Snapshot" className="tryon-capture-img" />
                                )}
                                {capturedProducts.length > 0 && (
                                    <div className="tryon-capture-tags">
                                        {capturedProducts.map((p) => (
                                            <span key={p.id} className="tryon-capture-tag-pill">
                                                <Sparkles size={11} className="me-1" />
                                                {p.name}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {captureNotice && (
                                <div className="tryon-capture-notice">
                                    <AlertCircle size={15} className="me-2 flex-shrink-0" />
                                    <span>{captureNotice}</span>
                                </div>
                            )}

                            {/* Watermark Toggle */}
                            <label className="tryon-watermark-toggle">
                                <input
                                    type="checkbox"
                                    checked={includeWatermark}
                                    onChange={(e) => setIncludeWatermark(e.target.checked)}
                                />
                                <span>Include Shree Satyanarayan Jewellers studio badge &amp; product name</span>
                            </label>

                            {/* Explicit Privacy & Consent Box */}
                            <div className={`tryon-consent-box ${captureConsent ? 'consented' : ''}`}>
                                <div className="d-flex align-items-start gap-2">
                                    <ShieldCheck size={20} className="text-gold flex-shrink-0 mt-1" />
                                    <div>
                                        <div className="fw-semibold text-white small mb-1">Privacy &amp; Photo Consent</div>
                                        <p className="tryon-consent-copy mb-2">
                                            Your Try-On photo is generated locally in your browser and is <strong>never uploaded or stored</strong> on our servers without your action.
                                        </p>
                                        <label className="tryon-consent-check">
                                            <input
                                                type="checkbox"
                                                checked={captureConsent}
                                                onChange={(e) => setCaptureConsent(e.target.checked)}
                                            />
                                            <span>I consent to capturing and saving or sharing this Virtual Try-On photo.</span>
                                        </label>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="tryon-capture-actions">
                                <button
                                    className="btn btn-gold-add-cart py-3 fw-bold flex-fill d-flex align-items-center justify-content-center gap-2"
                                    disabled={!captureConsent}
                                    onClick={handleDownloadSnapshot}
                                >
                                    <Download size={18} /> Download Photo
                                </button>

                                <button
                                    className="btn btn-tryon-share-primary py-3 fw-bold flex-fill d-flex align-items-center justify-content-center gap-2"
                                    disabled={!captureConsent}
                                    onClick={handleShareSnapshot}
                                >
                                    {shareCopied ? <Check size={18} /> : <Share2 size={18} />}
                                    {shareCopied ? 'Link Copied!' : 'Share Look'}
                                </button>
                            </div>

                            {/* Secondary Share & WhatsApp Enquiry Row */}
                            <div className="tryon-capture-secondary-actions">
                                <button
                                    className="btn btn-tryon-ghost flex-fill py-2"
                                    disabled={!captureConsent}
                                    onClick={handleShareToFriendsWhatsApp}
                                >
                                    <ExternalLink size={14} className="me-1" /> Share to Friends on WhatsApp
                                </button>
                                <button
                                    className="btn btn-whatsapp-enquire flex-fill py-2 fw-semibold"
                                    onClick={() => handleWhatsAppEnquiry(capturedProducts[0] || selectedProduct)}
                                >
                                    <img src={WHATSAPP_LOGO_URL} alt="WhatsApp" className="whatsapp-btn-logo me-2" /> Enquire Store on WhatsApp
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TryOn;

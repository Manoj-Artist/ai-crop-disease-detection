import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import {
  Camera,
  Upload,
  CloudSun,
  Sprout,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Loader2,
  Thermometer,
  CloudRain,
  Info,
  Languages,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

// Initialize Gemini
let genAIInstance = null;
const getGenAI = () => {
  if (!genAIInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("GEMINI_API_KEY is not defined");
    }
    genAIInstance = new GoogleGenAI({ apiKey: apiKey || '' });
  }
  return genAIInstance;
};

const translations = {
  en: {
    title: "Farmer Assistant",
    hero: "Protect Your Crops with AI",
    subHero: "Scan your crop leaves to identify diseases and get expert treatment advice instantly.",
    scanBtn: "Scan Crop Disease",
    uploadInfo: "Upload a clear photo of the affected leaf",
    weather: "Local Weather",
    review: "Review Photo",
    retake: "Retake",
    startAnalysis: "Start Analysis",
    analyzing: "Analyzing Leaf...",
    confidence: "Confidence",
    treatment: "Immediate Treatment",
    fertilizer: "Recommended Fertilizer",
    organic: "Organic Alternative",
    scanAnother: "Scan Another Crop",
    error: "Failed to analyze image. Please try again with a clearer photo.",
    camera: "Use Camera",
    capture: "Capture Photo",
    switchCam: "Switch Camera"
  },
  hi: {
    title: "किसान सहायक",
    hero: "AI के साथ अपनी फसलों की रक्षा करें",
    subHero: "रोगों की पहचान करने और तुरंत विशेषज्ञ उपचार सलाह प्राप्त करने के लिए अपनी फसल की पत्तियों को स्कैन करें।",
    scanBtn: "फसल रोग स्कैन करें",
    uploadInfo: "प्रभावित पत्ती की स्पष्ट फोटो अपलोड करें",
    weather: "स्थानीय मौसम",
    review: "फोटो की समीक्षा करें",
    retake: "फिर से लें",
    startAnalysis: "विश्लेषण शुरू करें",
    analyzing: "पत्ती का विश्लेषण हो रहा है...",
    confidence: "आत्मविश्वास",
    treatment: "तत्काल उपचार",
    fertilizer: "अनुशंसित उर्वरक",
    organic: "जैविक विकल्प",
    scanAnother: "एक और फसल स्कैन करें",
    error: "छवि का विश्लेषण करने में विफल। कृपया स्पष्ट फोटो के साथ पुनः प्रयास करें।",
    camera: "कैमरा उपयोग करें",
    capture: "फोटो लें",
    switchCam: "कैमरा बदलें"
  },
  te: {
    title: "రైతు సహాయకుడు",
    hero: "AI తో మీ పంటలను రక్షించుకోండి",
    subHero: "వ్యాధులను గుర్తించడానికి మరియు తక్షణ నిపుణుల చికిత్స సలహాలను పొందడానికి మీ పంట ఆకులను స్కాన్ చేయండి.",
    scanBtn: "పంట వ్యాధిని స్కాన్ చేయండి",
    uploadInfo: "ప్రభావిత ఆకు యొక్క స్పష్టమైన ఫోటోను అప్‌లోడ్ చేయండి",
    weather: "స్థానిక వాతావరణం",
    review: "ఫోటోను సమీక్షించండి",
    retake: "మళ్ళీ తీయండి",
    startAnalysis: "విశ్లేషణ ప్రారంభించండి",
    analyzing: "ఆకు విశ్లేషించబడుతోంది...",
    confidence: "విశ్వాసం",
    treatment: "తక్షణ చికిత్స",
    fertilizer: "సిఫార్సు చేసిన ఎరువులు",
    organic: "సేంద్రీయ ప్రత్యామ్నాయం",
    scanAnother: "మరో పంటను స్కాన్ చేయండి",
    error: "చిత్రాన్ని విశ్లేషించడంలో విఫలమైంది. దయచేసి స్పష్టమైన ఫోటోతో మళ్ళీ ప్రయత్నించండి.",
    camera: "కెమెరా ఉపయోగించండి",
    capture: "ఫోటో తీయండి",
    switchCam: "కెమెరా మార్చండి"
  },
  ta: {
    title: "விவசாயி உதவியாளர்",
    hero: "AI மூலம் உங்கள் பயிர்களைப் பாதுகாக்கவும்",
    subHero: "நோய்களைக் கண்டறியவும், உடனடி நிபுணர் சிகிச்சை ஆலோசனைகளைப் பெறவும் உங்கள் பயிர் இலைகளை ஸ்கேன் செய்யுங்கள்.",
    scanBtn: "பயிர் நோயை ஸ்கேன் செய்க",
    uploadInfo: "பாதிக்கப்பட்ட இலையின் தெளிவான புகைப்படத்தைப் பதிவேற்றவும்",
    weather: "உள்ளூர் வானிலை",
    review: "புகைப்படத்தை மதிப்பாய்வு செய்க",
    retake: "மீண்டும் எடுக்கவும்",
    startAnalysis: "பகுப்பாய்வைத் தொடங்கவும்",
    analyzing: "இலை பகுப்பாய்வு செய்யப்படுகிறது...",
    confidence: "நம்பிக்கை",
    treatment: "உடனடி சிகிச்சை",
    fertilizer: "பரிந்துரைக்கப்பட்ட உரம்",
    organic: "இயற்கை மாற்று",
    scanAnother: "மற்றொரு பயிரை ஸ்கேன் செய்க",
    error: "படத்தைப் பகுப்பாய்வு செய்வதில் தோல்வி. தெளிவான புகைப்படத்துடன் மீண்டும் முயற்சிக்கவும்.",
    camera: "கேமராவைப் பயன்படுத்தவும்",
    capture: "புகைப்படம் எடுக்கவும்",
    switchCam: "கேமராவை மாற்றவும்"
  },
  mr: {
    title: "शेतकरी सहाय्यक",
    hero: "AI सह आपल्या पिकांचे रक्षण करा",
    subHero: "रोगांची ओळख पटवण्यासाठी आणि त्वरित तज्ञ उपचार सल्ला मिळवण्यासाठी आपल्या पिकाच्या पानांचे स्कॅन करा.",
    scanBtn: "पीक रोग स्कॅन करा",
    uploadInfo: "बाधित पानाचा स्पष्ट फोटो अपलोड करा",
    weather: "स्थानिक हवामान",
    review: "फोटोचे पुनरावलोकन करा",
    retake: "पुन्हा घ्या",
    startAnalysis: "विश्लेषण सुरू करा",
    analyzing: "पानाचे विश्लेषण होत आहे...",
    confidence: "आत्मविश्वास",
    treatment: "त्वरित उपचार",
    fertilizer: "शिफारस केलेले खत",
    organic: "सेंद्रिय पर्याय",
    scanAnother: "दुसरे पीक स्कॅन करा",
    error: "प्रतिमेचे विश्लेषण करण्यात अपयश. कृपया स्पष्ट फोटोसह पुन्हा प्रयत्न करा।",
    camera: "कॅमेरा वापरा",
    capture: "फोटो काढा",
    switchCam: "कॅमेरा बदला"
  },
  kn: {
    title: "ರೈತ ಸಹಾಯಕ",
    hero: "AI ಮೂಲಕ ನಿಮ್ಮ ಬೆಳೆಗಳನ್ನು ರಕ್ಷಿಸಿ",
    subHero: "ರೋಗಗಳನ್ನು ಗುರುತಿಸಲು ಮತ್ತು ತಕ್ಷಣದ ತಜ್ಞ ಚಿಕಿತ್ಸಾ ಸಲಹೆ ಪಡೆಯಲು ನಿಮ್ಮ ಬೆಳೆ ಎಲೆಗಳನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ.",
    scanBtn: "ಬೆಳೆ ರೋಗ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
    uploadInfo: "ಬಾಧಿತ ಎಲೆಯ ಸ್ಪಷ್ಟ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    weather: "ಸ್ಥಳೀಯ ಹವಾಮಾನ",
    review: "ಫೋಟೋ ಪರಿಶೀಲಿಸಿ",
    retake: "ಮತ್ತೆ ತೆಗೆದುಕೊಳ್ಳಿ",
    startAnalysis: "ವಿಶ್ಲೇಷಣೆ ಪ್ರಾರಂಭಿಸಿ",
    analyzing: "ಎಲೆ ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...",
    confidence: "ನಂಬಿಕೆ",
    treatment: "ತಕ್ಷಣದ ಚಿಕಿತ್ಸೆ",
    fertilizer: "ಶಿಫಾರಸು ಮಾಡಿದ ಗೊಬ್ಬರ",
    organic: "ಸಾವಯವ ಪರ್ಯಾಯ",
    scanAnother: "ಮತ್ತೊಂದು ಬೆಳೆಯನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
    error: "ಚಿತ್ರ ವಿಶ್ಲೇಷಿಸಲು ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟ ಫೋಟೋದೊಂದಿಗೆ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
    camera: "ಕ್ಯಾಮೆರಾ ಬಳಸಿ",
    capture: "ಫೋಟೋ ತೆಗೆಯಿರಿ",
    switchCam: "ಕ್ಯಾಮೆರಾ ಬದಲಿಸಿ"
  }
};

export default function App() {
  const weatherIcons = {
    sunny: '☀️',
    clear: '☀️',
    'partly cloudy': '⛅',
    cloudy: '☁️',
    overcast: '☁️',
    rain: '🌧️',
    showers: '🌧️',
    drizzle: '🌧️',
    thunderstorm: '⛈️',
    storm: '⛈️',
    snow: '❄️',
    fog: '🌫️',
    mist: '🌫️',
    haze: '🌫️',
    wind: '💨',
    default: '🌤️'
  };
  const [userLocation, setUserLocation] = useState(null);
  const [lang, setLang] = useState('en');
  const [state, setState] = useState('home'); // home, camera, scanning, results
  const [weather, setWeather] = useState(null);
  const [image, setImage] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [apiKeyMissing, setApiKeyMissing] = useState(false);

  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const t = translations[lang];

  useEffect(() => {
    console.log("Protocol:", window.location.protocol);
    console.log("In Iframe:", window.parent !== window);
    console.log("Referrer:", document.referrer);
    console.log("Secure Context:", window.isSecureContext);
    if (document.permissionsPolicy) {
      console.log("Camera Policy:", document.permissionsPolicy.allowsFeature('camera'));
      console.log("Geolocation Policy:", document.permissionsPolicy.allowsFeature('geolocation'));
    }
    console.log("User Agent:", navigator.userAgent);
    if (navigator.userAgentData) {
      console.log("User Agent Data:", navigator.userAgentData.brands.map(b => `${b.brand} ${b.version}`));
    }

    if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
      navigator.mediaDevices.enumerateDevices().then(devices => {
        console.log("Media Devices:", devices.map(d => `${d.kind}: ${d.label}`));
      }).catch(e => console.warn("Could not enumerate media devices", e));
      console.log("Supported Constraints:", navigator.mediaDevices.getSupportedConstraints());
    }

    const key = process.env.GEMINI_API_KEY;
    if (!key || key === 'MY_GEMINI_API_KEY' || key.includes('TODO')) {
      console.warn("GEMINI_API_KEY is missing or invalid (placeholder detected in frontend)");
      setApiKeyMissing(true);
    } else {
      console.log("GEMINI_API_KEY is defined in frontend");
    }

    // Check geolocation permission if available
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions.query({ name: 'geolocation' }).then(status => {
        console.log("Geolocation permission status:", status.state);
      }).catch(e => console.warn("Could not check geolocation permission status", e));
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          // --- NEW LINE: Save the exact coordinates ---
          setUserLocation({ lat: latitude, lon: longitude });

          fetchWeather(latitude, longitude);
        },
        () => fetchWeather() // Fallback if they deny location
      );
    } else {
      fetchWeather();
    }
  }, []);

  const fetchWeather = async (lat, lon) => {
    try {
      const url = lat && lon ? `/api/weather?lat=${lat}&lon=${lon}` : '/api/weather';
      const res = await fetch(url);
      const data = await res.json();
      setWeather(data);
    } catch (err) {
      console.error("Weather fetch failed", err);
    }
  };

  const startCamera = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError("Camera is not supported in this browser or context.");
      return;
    }

    // Check permission status if available
    if (navigator.permissions && navigator.permissions.query) {
      try {
        const permissionStatus = await navigator.permissions.query({ name: 'camera' });
        console.log("Camera permission status:", permissionStatus.state);
        if (permissionStatus.state === 'denied') {
          setError("Camera permission is denied. Please reset permissions in your browser settings.");
          return;
        }
      } catch (e) {
        console.warn("Could not check camera permission status", e);
      }
    }

    try {
      // Request permission first to handle "Permission denied" early
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      // If successful, stop it immediately and switch state
      // The useEffect will re-initialize it when the video element is ready
      stream.getTracks().forEach(track => track.stop());
      setState('camera');
      setError(null);
    } catch (err) {
      console.error("Camera access denied", err);
      setError("Camera access denied. Please ensure you have allowed camera permissions in your browser settings.");
    }
  };

  useEffect(() => {
    let stream = null;
    const initCamera = async () => {
      if (state === 'camera') {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' }
          });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            setIsCameraActive(true);
          }
        } catch (err) {
          console.error("Camera access denied", err);
          setError("Camera access denied. Please use file upload.");
          setState('home');
        }
      }
    };

    initCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [state]);

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      setImage(dataUrl);
      stopCamera();
      setState('scanning');
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result);
        setState('scanning');
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async () => {
    if (!image) return;
    setIsAnalyzing(true);
    setError(null);

    try {
      const genAI = getGenAI();
      const base64Data = image.split(',')[1];
      const prompt = `Analyze this crop leaf image for diseases. 
      Return the result in JSON format with these exact keys: 
      "disease", "confidence", "description", "solution", "fertilizer", "organic_method".
      If no disease is found, state "Healthy" for disease.
      IMPORTANT: Provide all text values in ${lang === 'en' ? 'English' : translations[lang].title} language.
      Keep descriptions concise and farmer-friendly.`;

      const response = await genAI.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [{
          parts: [
            { text: prompt },
            { inlineData: { mimeType: "image/jpeg", data: base64Data } }
          ]
        }],
        config: { responseMimeType: "application/json" }
      });

      const responseText = response.text;
      if (!responseText) throw new Error("Empty response");
      const parsedResult = JSON.parse(responseText);
      setResult(parsedResult);
      setState('results');
    } catch (err) {
      console.error("Analysis failed", err);
      setError(t.error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    stopCamera();
    setState('home');
    setImage(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#1A1A1A] font-serif selection:bg-[#5A5A40] selection:text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-[#5A5A40]/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sprout className="text-[#5A5A40] w-6 h-6" />
          <h1 className="text-xl font-bold tracking-tight text-[#5A5A40]">{t.title}</h1>
        </div>

        <div className="flex items-center gap-4">
          {apiKeyMissing && (
            <div className="flex items-center gap-1 text-red-500 text-xs font-bold animate-pulse bg-red-50 px-2 py-1 rounded-full border border-red-100">
              <AlertCircle className="w-4 h-4" />
              <span>Set Gemini API Key in Secrets</span>
            </div>
          )}
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="bg-[#F5F5F0] border-none rounded-full px-3 py-1 text-xs font-sans font-bold text-[#5A5A40] focus:ring-2 focus:ring-[#5A5A40]"
          >
            <option value="en">EN</option>
            <option value="hi">हिन्दी</option>
            <option value="te">తెలుగు</option>
            <option value="ta">தமிழ்</option>
            <option value="mr">मराठी</option>
            <option value="kn">ಕನ್ನಡ</option>
          </select>
          {weather && (
            <div className="hidden sm:flex items-center gap-3 text-sm font-sans font-medium text-[#5A5A40]/80">
              <div className="flex items-center gap-1">
                <Thermometer className="w-4 h-4" />
                <span>{weather.temp}°C</span>
              </div>
              <div className="flex items-center gap-1">
                {
                  weatherIcons[weather.condition.toLowerCase()] || weatherIcons['default']
                }
                <span>{weather.condition}</span>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-6 pb-24">
        <AnimatePresence mode="wait">
          {state === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <section className="text-center space-y-4 py-8">
                <h2 className="text-4xl font-bold text-[#5A5A40] leading-tight">
                  {t.hero}
                </h2>
                <p className="text-lg text-[#5A5A40]/70 max-w-md mx-auto">
                  {t.subHero}
                </p>
              </section>

              {weather && (
                <section className="bg-white rounded-[32px] p-6 shadow-sm border border-[#5A5A40]/5 space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="font-sans font-bold uppercase tracking-wider text-xs text-[#5A5A40]/50">
                      {t.weather}
                    </h3>
                    <span className="text-xs font-sans font-medium text-[#5A5A40]/40">{weather.city}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    {weather.forecast.map((f, i) => (
                      <div key={i} className="text-center space-y-2">
                        <p className="text-xs font-sans font-semibold text-[#5A5A40]/60">{f.day}</p>
                        <div className="bg-[#F5F5F0] rounded-2xl p-3 flex flex-col items-center gap-1">
                          {
                            weatherIcons[f.condition.toLowerCase()] || weatherIcons['default']
                          }
                          <span className="text-sm font-bold">{f.temp}°C</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <div className="grid gap-4">
                <button
                  onClick={startCamera}
                  className="w-full bg-[#5A5A40] text-white rounded-[32px] py-6 px-8 flex items-center justify-center gap-3 text-xl font-bold shadow-lg shadow-[#5A5A40]/20 hover:scale-[1.02] transition-transform"
                >
                  <Camera className="w-6 h-6" />
                  {t.camera}
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full bg-white border-2 border-[#5A5A40] text-[#5A5A40] rounded-[32px] py-6 px-8 flex items-center justify-center gap-3 text-xl font-bold hover:bg-[#5A5A40]/5 transition-colors"
                >
                  <Upload className="w-6 h-6" />
                  {t.scanBtn}
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept="image/*"
                  className="hidden"
                />
                <div className="flex items-center justify-center gap-2 text-[#5A5A40]/40 text-sm font-sans">
                  <Info className="w-4 h-4" />
                  <span>{t.uploadInfo}</span>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <p className="text-sm font-medium">{error}</p>
                </div>
              )}
            </motion.div>
          )}

          {state === 'camera' && (
            <motion.div
              key="camera"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-black flex flex-col"
            >
              <div className="p-4 flex justify-between items-center bg-black/50 backdrop-blur-md text-white">
                <button onClick={reset} className="p-2 rounded-full hover:bg-white/10">
                  <X className="w-6 h-6" />
                </button>
                <h2 className="font-bold">{t.camera}</h2>
                <div className="w-10"></div>
              </div>

              <div className="flex-1 relative flex items-center justify-center overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-8 bg-black/50 backdrop-blur-md flex justify-center items-center">
                <button
                  onClick={capturePhoto}
                  className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center active:scale-90 transition-transform"
                >
                  <div className="w-16 h-16 rounded-full bg-white"></div>
                </button>
              </div>
              <canvas ref={canvasRef} className="hidden" />
            </motion.div>
          )}

          {state === 'scanning' && (
            <motion.div
              key="scanning"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-4">
                <button onClick={reset} className="p-2 rounded-full hover:bg-white transition-colors">
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <h2 className="text-2xl font-bold">{t.review}</h2>
              </div>

              <div className="relative aspect-square rounded-[40px] overflow-hidden border-4 border-white shadow-xl">
                <img src={image} alt="Crop" className="w-full h-full object-cover" />
                {isAnalyzing && (
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex flex-col items-center justify-center text-white gap-4">
                    <Loader2 className="w-12 h-12 animate-spin" />
                    <p className="font-bold text-lg">{t.analyzing}</p>
                  </div>
                )}
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-2xl flex items-start gap-3 border border-red-100">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <p className="text-sm font-medium">{error}</p>
                </div>
              )}

              {!isAnalyzing && (
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={reset} // <-- Just use your existing reset function!
                    className="bg-white text-[#5A5A40] border border-[#5A5A40]/10 rounded-[24px] py-4 font-bold"
                  >
                    {t.retake}
                  </button>
                  <button
                    onClick={analyzeImage}
                    className="bg-[#5A5A40] text-white rounded-[24px] py-4 font-bold shadow-lg shadow-[#5A5A40]/20"
                  >
                    {t.startAnalysis}
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {state === 'results' && result && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <button onClick={reset} className="p-2 rounded-full hover:bg-white transition-colors">
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <div className="bg-green-100 text-green-700 px-4 py-1 rounded-full text-sm font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  {result.confidence} {t.confidence}
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-4xl font-bold text-[#5A5A40]">{result.disease}</h2>
                <p className="text-[#5A5A40]/70 leading-relaxed">{result.description}</p>
              </div>

              <div className="grid gap-4">
                <ResultCard
                  title={t.treatment}
                  icon={<AlertCircle className="w-5 h-5 text-orange-500" />}
                  content={result.solution}
                  color="orange"
                />
                <ResultCard
                  title={t.fertilizer}
                  icon={<Sprout className="w-5 h-5 text-green-600" />}
                  content={result.fertilizer}
                  color="green"
                />
                <ResultCard
                  title={t.organic}
                  icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
                  content={result.organic_method}
                  color="emerald"
                />

                <a
                  href="https://www.google.com/maps/search/agriculture+fertilizer+shop+near+me"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs bg-blue-600 text-white px-4 py-2 rounded-full font-bold hover:scale-105 transition-transform text-center block"
                >
                  Find Local Shop
                </a>
              </div>

              <button
                onClick={reset}
                className="w-full bg-white border border-[#5A5A40]/10 text-[#5A5A40] rounded-[32px] py-5 font-bold mt-8"
              >
                {t.scanAnother}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function ResultCard({ title, icon, content, color }) {
  const colors = {
    orange: 'bg-orange-50 border-orange-100 text-orange-900',
    green: 'bg-green-50 border-green-100 text-green-900',
    emerald: 'bg-emerald-50 border-emerald-100 text-emerald-900'
  };

  return (
    <div className={cn("p-5 rounded-[24px] border space-y-3", colors[color])}>
      <div className="flex items-center gap-2 font-bold text-sm uppercase tracking-wider opacity-70">
        {icon}
        {title}
      </div>
      <p className="font-sans font-medium">{content}</p>
    </div>
  );
}

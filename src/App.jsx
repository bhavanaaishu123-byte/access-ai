import React from "react";
import { useState } from 'react';
import { createWorker } from 'tesseract.js';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity, AudioLines, Eye, Accessibility, Footprints, MapPin,
  Mic, Volume2, ArrowRight, Sparkles, ShieldCheck, Menu, X,
  Home, ScanEye, Route, ClipboardList, Settings, ChevronRight,
  Languages, Waves, Camera, CircleHelp, CheckCircle2
} from 'lucide-react';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import '@tensorflow/tfjs';
import { useRef, useEffect } from 'react';
import 'leaflet/dist/leaflet.css';
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  CircleMarker,
  Popup,
  useMap
} from 'react-leaflet';
const profiles = [
  { id: 'blind', title: 'Blind / Low Vision', description: 'Hear descriptions of people, objects and surroundings.', icon: Eye },
  { id: 'wheelchair', title: 'Wheelchair User', description: 'Check possible ramps, curbs, steps and pathway barriers.', icon: Accessibility },
  { id: 'general', title: 'General Accessibility', description: 'Explore accessibility information around you.', icon: Sparkles },
];

const modules = [
  { id: 'vision', title: 'Vision Assistant', description: 'Understand objects and surroundings with camera-based AI.', icon: ScanEye, tag: 'AI vision' },
  { id: 'wheelchair', title: 'Wheelchair Assistant', description: 'Inspect possible ramps, curbs, steps and accessible paths.', icon: Accessibility, tag: 'Access check' },
  { id: 'reports', title: 'Accessibility Reports', description: 'Record entrances, lifts, toilets and pathway issues.', icon: ClipboardList, tag: 'Community' },
];

const profileMessages = {
  blind: 'Vision assistance is ready. Use the camera to identify supported objects and hear descriptions.',
  wheelchair: 'Wheelchair assistance is ready. Check possible ramps, steps, curbs and pathway barriers.',
  general: 'Your accessibility dashboard is ready. Choose an assistant to get started.',
};


function speak(text) {
  if (!('speechSynthesis' in window)) {
    alert(
      'Speech output is not supported in this browser. Please use an updated version of Chrome.'
    );
    return;
  }

  if (!text || !text.trim()) {
    console.warn('No speech text provided.');
    return;
  }

  const speech = window.speechSynthesis;

  // Stop any previous announcement
  speech.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  // Speech settings
  utterance.lang = 'en-IN';
  utterance.rate = 0.9;
  utterance.pitch = 1;
  utterance.volume = 1;

  // Select an available English voice
  const voices = speech.getVoices();

  const selectedVoice =
    voices.find(voice => voice.lang === 'en-IN') ||
    voices.find(voice => voice.lang.startsWith('en-'));

  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  utterance.onstart = () => {
    console.log('Speech started:', text);
  };

  utterance.onend = () => {
    console.log('Speech completed.');
  };

  utterance.onerror = (event) => {
    console.error('Speech error:', event.error);
  };

  // Resume if speech synthesis is paused
  speech.resume();

  speech.speak(utterance);
}


function Brand() {
  return <div className="brand"><div className="brand-mark"><AudioLines size={25}/><span className="brand-dot"/></div><span>ACCESS <b>AI</b></span></div>;
}

function Landing({ onStart, language, setLanguage }) {
  const cards = [
    { title: 'Blind Assistant', text: 'Camera-based scene awareness, object detection and spoken guidance.', icon: Eye, tone: 'violet' },
    { title: 'Wheelchair Assistant', text: 'Explore route accessibility and identify possible ramps, steps and barriers.', icon: Accessibility, tone: 'blue' },
    { title: 'Accessibility Reports', text: 'Share blocked ramps, damaged footpaths and other access barriers.', icon: ClipboardList, tone: 'peach' },
  ];

  return (
    <main className="landing cinematic-landing kairos-layout" id="home">
      <header className="topbar cinematic-topbar kairos-topbar">
        <Brand />
        <nav className="landing-nav" aria-label="Main navigation">
          <a className="nav-active" href="#home">Home</a>
          <a href="#assistants">Assistants</a>
          <a href="#about-access">About</a>
        </nav>
        <button className="language" onClick={() => setLanguage(language === 'English' ? 'తెలుగు' : 'English')}>
          <Languages size={16}/>{language === 'English' ? 'EN' : 'తెలుగు'} <span>⌄</span>
        </button>
      </header>

      <section className="hero kairos-hero">
        <div className="kairos-hero-copy">
          <motion.div className="kairos-kicker" initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{duration:.55}}>
            ACCESSIBILITY, REIMAGINED
          </motion.div>
          <motion.h1 initial={{opacity:0,y:26}} animate={{opacity:1,y:0}} transition={{duration:.7,delay:.12}}>
            ACCESS <span>AI</span>
          </motion.h1>
          <motion.h2 initial={{opacity:0,y:22}} animate={{opacity:1,y:0}} transition={{duration:.65,delay:.25}}>
            Your Smart Accessibility Companion
          </motion.h2>
          <motion.p initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.65,delay:.36}}>
            AI-powered assistance for safer journeys<br className="desktop-break"/> and greater independence.
          </motion.p>
          <motion.div className="kairos-hero-actions" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.65,delay:.5}}>
            <button className="kairos-primary" onClick={onStart}>Get Started <span><ArrowRight size={21}/></span></button>
            <button className="kairos-secondary" onClick={() => document.getElementById('assistants')?.scrollIntoView({behavior:'smooth'})}>
              Explore Assistants <span><ArrowRight size={20}/></span>
            </button>
          </motion.div>
        </div>
        <motion.div className="kairos-hero-art" initial={{opacity:0,x:54,scale:.96}} animate={{opacity:1,x:0,scale:1}} transition={{duration:1,delay:.25}}>
          <img src="/access-ai-hero-art.webp" alt="Blind pedestrian and wheelchair user represented in an accessibility illustration"/>
        </motion.div>
      </section>

      <section className="feature-showcase kairos-features" id="assistants">
        <motion.div className="showcase-heading kairos-showcase-heading" initial={{opacity:0,y:25}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.35}} transition={{duration:.65}}>
          <span className="heading-rule"/>
          <h2>Three ways to make access easier</h2>
          <span className="heading-rule"/>
        </motion.div>
        <div className="feature-cards kairos-feature-cards">
          {cards.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.button key={card.title} className={`feature-card kairos-feature-card ${card.tone}`}
                onClick={onStart}
                initial={{opacity:0,y:48}}
                whileInView={{opacity:1,y:0}}
                viewport={{once:true,amount:.2}}
                transition={{duration:.65,delay:i*.16}}
                whileHover={{y:-8}}>
                <div className="kairos-card-icon"><Icon size={43}/></div>
                <span className="feature-card-link kairos-card-arrow" aria-hidden="true"><ArrowRight size={23}/></span>
                <div className="feature-card-copy kairos-card-copy">
                  <h3>{card.title}</h3>
                  <p>{card.text}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>
      <footer className="landing-footer cinematic-footer kairos-footer" id="about-access">
        ACCESS AI · Your Smart Accessibility Companion · Designed to support independence.
      </footer>
    </main>
  );
}

function ProfileScreen({ onSelect, onBack }) {
  return <main className="inner-page"><div className="inner-top"><Brand/><button className="text-btn" onClick={onBack}>← Back</button></div>
    <section className="section-heading"><span className="eyebrow">LET'S PERSONALIZE YOUR EXPERIENCE</span><h1>How can we <span>support you?</span></h1><p>Choose a profile. ACCESS AI will adapt its guidance to your needs.</p></section>
    <div className="profile-grid">{profiles.map((p,i) => {const Icon=p.icon;return <motion.button key={p.id} className="profile-card" onClick={()=>onSelect(p.id)} initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{delay:i*.08}}><div className="profile-icon"><Icon size={27}/></div><h3>{p.title}</h3><p>{p.description}</p><span className="card-arrow"><ChevronRight size={19}/></span></motion.button>})}</div>
    <p className="privacy-note"><ShieldCheck size={15}/> Your profile is used to personalize guidance on this device.</p>
  </main>;
}

function Dashboard({ profile, onProfile, active, setActive, textReaderActive, voiceNavigationCommand }) {
  const selected = profiles.find(p=>p.id===profile);
  const ActiveIcon = selected.icon;
  const current = modules.find(m=>m.id===active);
  return <main className="dashboard">
    <aside className="sidebar"><Brand/><div className="side-label">WORKSPACE</div>
      {[{id:'home',name:'Overview',icon:Home},...modules.map(m=>({id:m.id,name:m.title,icon:m.icon}))].map(item=>{const Icon=item.icon;return <button key={item.id} className={`nav-item ${active===item.id?'active':''}`} onClick={()=>setActive(item.id)}><Icon size={18}/>{item.name}</button>})}
      <div className="sidebar-bottom"><button className="nav-item" onClick={onProfile}><Settings size={18}/>Change profile</button><div className="profile-mini"><div className="mini-avatar"><ActiveIcon size={18}/></div><div><b>{selected.title}</b><small>Active profile</small></div></div></div>
    </aside>
    <section className="dash-main"><header className="dash-header"><div><span className="eyebrow">ACCESSIBILITY WORKSPACE</span><h1>{active==='home'?'Your dashboard':current?.title}</h1></div><div className="status-pill"><span/> Prototype ready</div></header>
      
      {active==='home' ? <>
        <div className="welcome-panel"><div><span className="eyebrow">PERSONALIZED FOR YOU</span><h2>Welcome to ACCESS AI.</h2><p>{profileMessages[profile]}</p><button className="primary-btn compact" onClick={()=>setActive(profile==='wheelchair'?'wheelchair':'vision')}>Start assistance <ArrowRight size={16}/></button></div><div className="welcome-art"><div className="welcome-ring"><AudioLines size={42}/></div><Waves className="welcome-wave" size={100}/></div></div>
        <div className="section-row"><div><h2>Assistive tools</h2><p>Choose a module to explore.</p></div><span className="small-muted">3 features</span></div>
        <div className="module-grid">{modules.map((m,i)=>{const Icon=m.icon;return <motion.button key={m.id} className="module-card" onClick={()=>setActive(m.id)} whileHover={{y:-4}}><div className="module-icon"><Icon size={23}/></div><span className="module-tag">{m.tag}</span><h3>{m.title}</h3><p>{m.description}</p><span className="module-link">Open module <ArrowRight size={15}/></span></motion.button>})}</div>
      </> : active === 'vision' ? (
        <VisionAssistant profile={profile} textReaderActive={textReaderActive}/>
      ) : active === 'wheelchair' ? (
        <WheelchairAssistant profile={profile}/>
        ) : active === 'wayfinding' ? (
  <AudioWayfinding profile={selected.title} voiceCommand={voiceNavigationCommand}/>
      ) : active === 'mobility' ? (
  <MobilityAssistant profile={selected.title}/>
      ) : active === 'reports' ? (
  <AccessibilityReports profile={selected.title}/>
) : (
  <ModulePlaceholder module={current} profile={selected.title}/>
)}
    </section>
  </main>;
}

function VisionAssistant({ profile, textReaderActive }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const modelRef = useRef(null);
  const lastSpokenRef = useRef('');
  const lastReadTextRef = useRef('');
  const [liveOcrStatus, setLiveOcrStatus] = useState('Text Reader is off.');
  const [cameraOn, setCameraOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [detections, setDetections] = useState([]);
  const [error, setError] = useState('');
const [ocrImage, setOcrImage] = useState(null);
const [ocrText, setOcrText] = useState('');
const [ocrLoading, setOcrLoading] = useState(false);

useEffect(() => {
  let active = true;

  const loadModel = async () => {
    try {
      setLoading(true);
      console.log('Loading COCO-SSD model...');

      const model = await cocoSsd.load();

      if (!active) return;

      modelRef.current = model;

      console.log('COCO-SSD model loaded successfully!');
    } catch (error) {
      console.error('COCO-SSD model loading failed:', error);
    } finally {
      if (active) {
        setLoading(false);
      }
    }
  };

  loadModel();

  return () => {
    active = false;
  };
}, []);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach(track => track.stop());
    };
  }, []);

  
const startCamera = async () => {
  try {
    setError('');
    setLoading(true);

    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Camera access is not supported by this browser.');
    }

    // Device labels can be hidden until the user grants camera permission.
    let devices = await navigator.mediaDevices.enumerateDevices();
    let videoDevices = devices.filter(device => device.kind === 'videoinput');

    let droidCam = videoDevices.find(device =>
      device.label.toLowerCase().includes('droidcam')
    );

    // Request permission once so Chrome can reveal camera device names.
    if (!droidCam) {
      const permissionStream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: true
      });
      permissionStream.getTracks().forEach(track => track.stop());

      devices = await navigator.mediaDevices.enumerateDevices();
      videoDevices = devices.filter(device => device.kind === 'videoinput');
      droidCam = videoDevices.find(device =>
        device.label.toLowerCase().includes('droidcam')
      );
    }

    if (!droidCam) {
      throw new Error(
        'DroidCam was not found. Please open the DroidCam app, connect it by USB, and allow camera permission in Chrome.'
      );
    }

    // Start the DroidCam virtual camera specifically.
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        deviceId: { exact: droidCam.deviceId },
        width: { ideal: 1280 },
        height: { ideal: 720 }
      }
    });

    streamRef.current = stream;

    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
    }

    setCameraOn(true);

  } catch (err) {
    console.error('DroidCam error:', err);
    setError(err.message || 'Unable to start DroidCam.');
    setCameraOn(false);
  } finally {
    setLoading(false);
  }
};

// Automatically request/start DroidCam when Vision Assistant opens.
// The existing Start Camera button remains available as a manual fallback.
useEffect(() => {
  startCamera();
  // Run only when this VisionAssistant instance mounts.
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, []);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(track => track.stop());
    streamRef.current = null;
    setCameraOn(false);
    setDetections([]);
  };

  
const detectObjects = async () => {
  const video = videoRef.current;
  const canvas = canvasRef.current;

  if (
    !video ||
    !canvas ||
    !modelRef.current ||
    video.readyState < 2 ||
    !video.videoWidth ||
    !video.videoHeight
  ) {
    return;
  }

  const results = await modelRef.current.detect(video);

  const filteredResults = results.filter(
    item => item.score >= 0.50
  );

  setDetections(filteredResults);

  // Draw detection boxes
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  filteredResults.forEach(item => {
    const [x, y, width, height] = item.bbox;

    ctx.strokeStyle = '#00ff66';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, width, height);

    const label = `${item.class} ${Math.round(item.score * 100)}%`;

    ctx.font = 'bold 18px Arial';

    const textWidth = ctx.measureText(label).width;

    ctx.fillStyle = '#00ff66';
    ctx.fillRect(x, Math.max(0, y - 28), textWidth + 12, 26);

    ctx.fillStyle = '#000000';
    ctx.fillText(label, x + 6, Math.max(18, y - 10));
  });

  // Voice announcements for Blind Assistant
  if (profile === 'blind' && !textReaderActive && filteredResults.length > 0) {
    const names = [...new Set(filteredResults.map(item => item.class))];
    const signature = names.join(',');

    if (signature !== lastSpokenRef.current) {
      lastSpokenRef.current = signature;

      speak(
        names.length === 1
          ? `I can identify a ${names[0]} nearby.`
          : `I can identify ${names.join(', ')} nearby.`
      );
    }
  }

  if (filteredResults.length === 0) {
    lastSpokenRef.current = '';
  }
};

  useEffect(() => {
  if (!cameraOn) return;

  let running = true;
  let timer;

  const scan = async () => {
    if (!running) return;

    try {
      await detectObjects();
    } catch (err) {
      console.error('Object detection error:', err);
    }

    if (running) {
      timer = setTimeout(scan, 1200);
    }
  };

  scan();

  return () => {
    running = false;
    clearTimeout(timer);
  };
}, [cameraOn]);

  // Live camera Text Reader: OCR scans a frame every few seconds while enabled.
  useEffect(() => {
    if (!cameraOn || !textReaderActive) {
      setLiveOcrStatus(textReaderActive ? 'Waiting for camera...' : 'Text Reader is off.');
      if (!textReaderActive) {
        lastReadTextRef.current = '';
      }
      return undefined;
    }

    let running = true;
    let timer = null;
    let worker = null;
    let processing = false;
    const frameCanvas = document.createElement('canvas');

    const scanText = async () => {
      if (!running || processing) return;
      const video = videoRef.current;
      if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
        timer = window.setTimeout(scanText, 1000);
        return;
      }

      processing = true;
      try {
        if (!worker) {
          setLiveOcrStatus('Preparing text recognition...');
          worker = await createWorker('eng');
        }
        if (!running) return;

        frameCanvas.width = video.videoWidth;
        frameCanvas.height = video.videoHeight;
        const context = frameCanvas.getContext('2d');
        if (!context) throw new Error('Unable to capture the camera frame.');
        context.drawImage(video, 0, 0, frameCanvas.width, frameCanvas.height);

        setLiveOcrStatus('Scanning camera for text...');
        const result = await worker.recognize(frameCanvas);
        if (!running) return;

        const extractedText = (result.data.text || '').replace(/\s+/g, ' ').trim();
        const normalizedText = extractedText.toLowerCase().replace(/[^a-z0-9]/g, '');

        if (extractedText.length >= 3 && normalizedText && normalizedText !== lastReadTextRef.current) {
          lastReadTextRef.current = normalizedText;
          setOcrText(extractedText);
          setLiveOcrStatus('Text detected. Reading aloud...');
          if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(extractedText);
            utterance.lang = 'en-IN';
            utterance.rate = 0.9;
            utterance.pitch = 1;
            window.speechSynthesis.speak(utterance);
          }
        } else {
          setLiveOcrStatus(extractedText.length >= 3 ? 'Same text is still in view. Waiting for new text...' : 'No clear text found. Point the camera at printed text.');
        }
      } catch (error) {
        console.error('Live Text Reader error:', error);
        setLiveOcrStatus('Text scanning failed. Please check the camera and try again.');
      } finally {
        processing = false;
        if (running) timer = window.setTimeout(scanText, 3500);
      }
    };

    setLiveOcrStatus('Text Reader is active. Point the camera at printed text.');
    scanText();

    return () => {
      running = false;
      if (timer) window.clearTimeout(timer);
      if (worker) worker.terminate().catch(error => console.warn('OCR worker cleanup:', error));
    };
  }, [cameraOn, textReaderActive]);

  const speakResults = () => {
    if (!detections.length) {
      speak('No supported objects detected. Please scan again.');
      return;
    }

    const names = [...new Set(detections.map(item => item.class))];
    const message = profile === 'blind'
      ? `I can identify ${names.join(', ')} in your surroundings.`
      : `Detected objects: ${names.join(', ')}. Please visually verify your surroundings.`;

    speak(message);
  };
const handleOcrImage = (event) => {
  const file = event.target.files?.[0];

  if (!file) return;

  if (!file.type.startsWith('image/')) {
    alert('Please select a valid image.');
    return;
  }

  setOcrImage(file);
  setOcrText('');
};

const readImageText = async () => {
  if (!ocrImage) return;

  setOcrLoading(true);
  setOcrText('');

  let worker;

  try {
    worker = await createWorker('eng');

    const result = await worker.recognize(ocrImage);

    setOcrText(
      result.data.text.trim() || 'No readable text found.'
    );
  } catch (error) {
    console.error('OCR error:', error);
    setOcrText(
      'Unable to read text from this image. Please try another image.'
    );
  } finally {
    if (worker) {
      await worker.terminate();
    }

    setOcrLoading(false);
  }
};
  return (
    <div className="module-detail vision-tool">
      <div className="detail-icon"><Camera size={30}/></div>
      <span className="eyebrow">LIVE AI OBJECT DETECTION</span>
      <h2>Vision Assistant</h2>
      <p>Use your camera to identify supported objects in your surroundings.</p>

      <div className="camera-frame">
        <video ref={videoRef} autoPlay muted playsInline />
        <canvas ref={canvasRef} />
        {!cameraOn && <div className="camera-message">
          <Camera size={38}/>
          <span>Your camera preview will appear here.</span>
        </div>}
      </div>

      <div className="hero-actions">
        {!cameraOn ? (
          <button className="primary-btn" onClick={startCamera} disabled={loading}>
            {loading ? 'Loading AI...' : 'Start camera'}
            <Camera size={17}/>
          </button>
        ) : (
          <button className="secondary-btn" onClick={stopCamera}>
            Stop camera
          </button>
        )}

        <button className="secondary-btn" onClick={speakResults}>
          <Volume2 size={17}/> Speak results
        </button>
      </div>

      {error && <p className="vision-error">{error}</p>}

      <div className="vision-results">
        <h3>Detected objects ({detections.length})</h3>
        {detections.length === 0
          ? <p>Start the camera and wait for AI detection.</p>
          : detections.map((item, index) => (
            <div className="vision-result" key={index}>
              <span>{item.class}</span>
              <span>{Math.round(item.score * 100)}%</span>
            </div>
          ))
        }
      </div>
{/* TEXT AND DOCUMENT READER */}
<div className="vision-results">
  <h3>Text & Document Reader</h3>

  <p>
    Live Text Reader scans the camera automatically when you say “Start Text Reader”. You can also upload an image below.
  </p>
  <div className="notice subtle" style={{ marginTop: '12px' }}>
    <Volume2 size={18}/>
    <div>
      <b>Live Text Reader</b>
      <span>{liveOcrStatus}</span>
    </div>
  </div>

  <input
    type="file"
    accept="image/*"
    onChange={handleOcrImage}
  />

  {ocrImage && (
    <p>
      Selected file: {ocrImage.name}
    </p>
  )}

  <button
    onClick={readImageText}
    disabled={!ocrImage || ocrLoading}
  >
    {ocrLoading ? 'Reading text...' : 'Read Text'}
  </button>

  {ocrText && (
    <div>
      <h4>Extracted Text</h4>

      <p style={{ whiteSpace: 'pre-wrap' }}>
        {ocrText}
      </p>

      <button onClick={() => speak(ocrText)}>
        Listen to Text
      </button>
    </div>
  )}
</div>
      <div className="notice subtle">
        <ShieldCheck size={18}/>
        <div>
          <b>Safety reminder</b>
          <span>Object detection is experimental. It cannot guarantee obstacle clearance or a safe route.</span>
        </div>
      </div>
    </div>
  );
}




function WheelchairAssistant({ profile }) {
  const [preview, setPreview] = useState('');
  const [fileName, setFileName] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleImageUpload = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }

    setPreview(URL.createObjectURL(file));
    setFileName(file.name);
    setSelectedFile(file);
    setResult(null);
    setError('');
  };

  const handleDetect = async () => {
    if (!selectedFile) {
      setError('Please upload an image first.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('image', selectedFile);

      const response = await fetch(
        'http://localhost:5000/api/detect',
        {
          method: 'POST',
          body: formData
        }
      );

      const responseText = await response.text();

let data;

try {
  data = JSON.parse(responseText);
} catch {
  throw new Error(
    `Server returned HTML or invalid JSON. First response: ${responseText.slice(0, 300)}`
  );
}

if (!response.ok) {
  throw new Error(
    data.error || 'Image detection failed.'
  );
}

      setResult(data);

      const announcement =
  data?.outputs?.[0]?.announcement_text ||
  'Image analysis completed. Please review the results.';

speak(announcement);

    } catch (err) {
      console.error('Detection error:', err);
      setError(err.message || 'Unable to connect to ACCESS AI backend.');
    } finally {
      setLoading(false);
    }
  };
  const output = result?.outputs?.[0];

  const detections =
    output?.predictions?.predictions || [];

  const announcement =
    output?.announcement_text || 'Analysis completed.';
  return (
    <div className="module-detail">
      <div className="detail-icon">
        <Accessibility size={34}/>
      </div>

      <span className="eyebrow">WHEELCHAIR ACCESS CHECK</span>
      <h2>Wheelchair Assistant</h2>

      <p>
        Upload a photo to inspect a possible accessible pathway.
      </p>

      <div className="notice">
        <CircleHelp size={19}/>
        <div>
          <b>Upload a ramp or pathway photo</b>
          <span>
            ACCESS AI will analyze your image using Roboflow.
          </span>
        </div>
      </div>

      <label className="primary-btn compact" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        cursor: 'pointer',
        marginTop: '20px'
      }}>
        <Camera size={18}/>
        Upload Photo

        <input
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          hidden
        />
      </label>

      {preview && (
        <div style={{ marginTop: '24px' }}>
          <h3>Uploaded Image</h3>
          <p>{fileName}</p>

          <img
            src={preview}
            alt="Uploaded wheelchair access example"
            style={{
              width: '100%',
              maxWidth: '600px',
              borderRadius: '12px',
              marginTop: '10px'
            }}
          />

          <div style={{ marginTop: '18px' }}>
            <button
              className="primary-btn"
              onClick={handleDetect}
              disabled={loading}
            >
              {loading ? 'Analyzing Image...' : 'Analyze Image'}
              <ScanEye size={18}/>
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="vision-error" style={{ marginTop: '20px' }}>
          {error}
        </p>
      )}

      {result && (
  <div style={{ marginTop: '24px' }}>
    <h3>Detection Results</h3>

    <div className="notice">
      <CheckCircle2 size={19}/>
      <div>
        <b>{announcement}</b>
        <span>{detections.length} object(s) detected.</span>
      </div>
    </div>

    {detections.map((item, index) => (
      <div key={item.detection_id || index}
        style={{
          padding: '12px',
          marginTop: '10px',
          borderRadius: '10px',
          background: '#f1f5f9',
          color: '#172033'
        }}>
        <b>{item.class}</b>
        <p>Confidence: {Math.round(item.confidence * 100)}%</p>
      </div>
    ))}

    {output?.output_image?.value && (
      <div style={{ marginTop: '20px' }}>
        <h3>Processed Image</h3>
        <img
          src={`data:image/jpeg;base64,${output.output_image.value}`}
          alt="Roboflow processed detection"
          style={{ width: '100%', maxWidth: '600px', borderRadius: '12px' }}
        />
      </div>
    )}

    <button
      className="secondary-btn"
      onClick={() => speak(announcement)}
    >
      <Volume2 size={17}/> Speak results
    </button>
  </div>
)}
      <div className="notice subtle" style={{ marginTop: '20px' }}>
        <CheckCircle2 size={18}/>
        <div>
          <b>Active profile: {profile}</b>
          <span>
            This is an experimental accessibility assistant.
            Always verify pathway safety independently.
          </span>
        </div>
      </div>
    </div>
  );
}


function AccessibilityReports({ profile }) {
  const [issueType, setIssueType] = useState('Blocked footpath');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [photo, setPhoto] = useState(null);
  const [reports, setReports] = useState(() => {
  const savedReports = localStorage.getItem('accessibilityReports');
  return savedReports ? JSON.parse(savedReports) : [];
});

  return (
    <div className="module-detail">
      <div className="detail-icon">
        <Accessibility size={34} />
      </div>

      <span className="eyebrow">ACCESSIBILITY REPORTS</span>
      <h2>Report an Accessibility Issue</h2>

      <p>
        Report barriers such as blocked footpaths, missing ramps,
        broken lifts, or inaccessible entrances.
      </p>

      <div className="notice">
        <CircleHelp size={19} />
        <div>
          <b>Help improve accessibility</b>
          <span>
            Submit a description and photo of an accessibility problem.
          </span>
        </div>
      </div>
<div style={{ marginTop: '24px' }}>
  <h3>Submit a Report</h3>

  <label>Issue type</label>
  <select
    value={issueType}
    onChange={(e) => setIssueType(e.target.value)}
    style={{ display: 'block', width: '100%', padding: '12px', margin: '8px 0 16px' }}
  >
    <option>Blocked footpath</option>
    <option>Missing ramp</option>
    <option>Broken lift</option>
    <option>Inaccessible entrance</option>
    <option>Uneven pathway</option>
    <option>Other</option>
  </select>

  <label>Location</label>
  <input
    type="text"
    value={location}
    onChange={(e) => setLocation(e.target.value)}
    placeholder="Enter the location"
    style={{ display: 'block', width: '100%', padding: '12px', margin: '8px 0 16px' }}
  />

  <label>Description</label>
  <textarea
    value={description}
    onChange={(e) => setDescription(e.target.value)}
    placeholder="Describe the accessibility problem..."
    rows={4}
    style={{ display: 'block', width: '100%', padding: '12px', margin: '8px 0 16px' }}
  />

  <label>Upload photo</label>
  <input
    type="file"
    accept="image/*"
    onChange={(e) => setPhoto(e.target.files?.[0] || null)}
    style={{ display: 'block', margin: '10px 0 20px' }}
  />
</div>
<button
  className="primary-btn"
  onClick={() => {
    if (!location.trim() || !description.trim()) {
      alert('Please enter the location and description.');
      return;
    }

    const newReport = {
  id: Date.now(),
  issueType,
  location,
  description,
  photoName: photo?.name || 'No photo',
  status: 'Pending'
};

const updatedReports = [...reports, newReport];

setReports(updatedReports);

localStorage.setItem(
  'accessibilityReports',
  JSON.stringify(updatedReports)
);

    setDescription('');
    setLocation('');
    setPhoto(null);

    alert('Accessibility report submitted successfully!');
  }}
>
  Submit Report
</button>
{reports.length > 0 && (
  <div style={{ marginTop: '28px' }}>
    <h3>Submitted Reports ({reports.length})</h3>

    {reports.map((report) => (
      <div
        key={report.id}
        className="notice"
        style={{ marginTop: '12px' }}
      >
        <div>
          <b>{report.issueType}</b>
          <p>Location: {report.location}</p>
          <p>Description: {report.description}</p>
          <p>Photo: {report.photoName}</p>
          <span>Status: {report.status}</span>
        </div>
      </div>
    ))}
  </div>
)}
      <div className="notice subtle" style={{ marginTop: '20px' }}>
        <CheckCircle2 size={18} />
        <div>
          <b>Active profile: {profile}</b>
          <span>
            Reports are for demonstration until report storage is connected.
          </span>
        </div>
      </div>
    </div>
  );
}
function decodeValhallaShape(encoded, precision = 6) {
  let index = 0;
  let lat = 0;
  let lon = 0;
  const coordinates = [];
  const factor = 10 ** precision;

  while (index < encoded.length) {
    let result = 0;
    let shift = 0;
    let byte;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20 && index < encoded.length);
    lat += (result & 1) ? ~(result >> 1) : (result >> 1);

    result = 0;
    shift = 0;
    do {
      byte = encoded.charCodeAt(index++) - 63;
      result |= (byte & 0x1f) << shift;
      shift += 5;
    } while (byte >= 0x20 && index < encoded.length);
    lon += (result & 1) ? ~(result >> 1) : (result >> 1);
    coordinates.push([lat / factor, lon / factor]);
  }
  return coordinates;
}

function AudioWayfinding({ profile, voiceCommand }) {
  const [destination, setDestination] = useState('');
  const [location, setLocation] = useState(null);
  const [liveLocation, setLiveLocation] = useState(null);
  const [status, setStatus] = useState('Waiting for voice destination.');
  const [loading, setLoading] = useState(false);
  const [route, setRoute] = useState(null);
  const [steps, setSteps] = useState([]);
  const [stepIndex, setStepIndex] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);
  const [offRoute, setOffRoute] = useState(false);
  const watchIdRef = useRef(null);
  const stepsRef = useRef([]);
  const stepIndexRef = useRef(0);
  const lastVoiceCommandIdRef = useRef(null);
  const offRouteAlertedRef = useRef(false);
  const arrivalAnnouncedRef = useRef(false);

  useEffect(() => {
    stepsRef.current = steps;
    stepIndexRef.current = stepIndex;
  }, [steps, stepIndex]);

  const stopVoiceNavigation = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setLiveLocation(null);
    setIsNavigating(false);
    setStatus('Navigation stopped.');
    window.speechSynthesis?.cancel();
  };

  useEffect(() => () => {
    if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
  }, []);

  const getLocation = () => new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Location services are not supported by this browser.'));
      return;
    }
    setStatus('Finding your current location...');
    navigator.geolocation.getCurrentPosition(
      position => {
        const coords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };
        setLocation(coords);
        setLiveLocation(coords);
        setStatus('Current location found.');
        resolve(coords);
      },
      error => {
        const message = error.code === 1
          ? 'Location permission was denied. Please allow location access in your browser.'
          : error.code === 2
          ? 'Your current location is unavailable. Please check GPS.'
          : 'Location request timed out. Please try again.';
        setStatus(message);
        reject(new Error(message));
      },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 }
    );
  });

  const calculateRoute = async (spokenDestination) => {
    const cleanDestination = spokenDestination.trim();
    if (!cleanDestination) return;
    setDestination(cleanDestination);
    setLoading(true);
    setStatus(`Searching for ${cleanDestination}...`);
    setRoute(null);
    setSteps([]);
    try {
      const startLocation = location || await getLocation();
      const searchUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(cleanDestination)}`;
      const searchResponse = await fetch(searchUrl, { headers: { Accept: 'application/json' } });
      if (!searchResponse.ok) throw new Error('Place search is temporarily unavailable. Please try again.');
      const places = await searchResponse.json();
      if (!places.length) throw new Error('I could not find that destination. Please say the place name and town again.');

      const destinationPoint = { lat: Number(places[0].lat), lon: Number(places[0].lon) };
      const routeResponse = await fetch('https://valhalla1.openstreetmap.de/route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          locations: [
            { lat: startLocation.latitude, lon: startLocation.longitude },
            destinationPoint
          ],
          costing: 'pedestrian',
          directions_options: { units: 'kilometers', language: 'en-US' }
        })
      });
      if (!routeResponse.ok) throw new Error('Walking route service is unavailable right now. Please try again later.');
      const routeData = await routeResponse.json();
      const trip = routeData.trip;
      if (!trip?.legs?.length || !trip.legs[0].shape) {
        throw new Error('No walking route was found for this destination.');
      }

      const coordinates = trip.legs.flatMap((leg, index) => {
        const decoded = decodeValhallaShape(leg.shape, 6);
        return index ? decoded.slice(1) : decoded;
      });
      const maneuvers = trip.legs.flatMap(leg => leg.maneuvers || []);
      const routeSteps = maneuvers.map(maneuver => ({
        instruction: maneuver.instruction || 'Continue along the walking route.',
        shapeIndex: Number(maneuver.begin_shape_index || 0)
      })).filter(item => item.instruction);
      if (!routeSteps.length) routeSteps.push({ instruction: 'Follow the walking route shown on the map.', shapeIndex: 0 });

      const summary = trip.summary || {};
      setRoute({
        coordinates,
        destination: [destinationPoint.lat, destinationPoint.lon],
        distance: (summary.length || 0) * 1000,
        duration: summary.time || 0,
        name: places[0].display_name || cleanDestination
      });
      setSteps(routeSteps);
      setStepIndex(0);
      setStatus('Walking route ready. Voice guidance is starting.');
      speak(`Walking route found to ${cleanDestination}. The distance is approximately ${(summary.length || 0).toFixed(1)} kilometres. ${routeSteps[0].instruction}`);
      startGpsTracking(coordinates, routeSteps, destinationPoint);
    } catch (error) {
      console.error('Pedestrian route error:', error);
      setStatus(error.message || 'Unable to calculate a walking route.');
      speak(error.message || 'Unable to calculate a walking route.');
    } finally {
      setLoading(false);
    }
  };

  const distanceMeters = (a, b) => {
    const rad = value => value * Math.PI / 180;
    const dLat = rad(b[0] - a[0]);
    const dLon = rad(b[1] - a[1]);
    const lat1 = rad(a[0]);
    const lat2 = rad(b[0]);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
    return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  };

  const startGpsTracking = (coordinates, routeSteps, destinationPoint) => {
    if (!navigator.geolocation) return;
    if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
    arrivalAnnouncedRef.current = false;
    offRouteAlertedRef.current = false;
    setIsNavigating(true);
    setStatus('Live GPS walking guidance is active.');
    watchIdRef.current = navigator.geolocation.watchPosition(position => {
      const current = [position.coords.latitude, position.coords.longitude];
      setLiveLocation({ latitude: current[0], longitude: current[1] });
      const destinationDistance = distanceMeters(current, [destinationPoint.lat, destinationPoint.lon]);
      if (destinationDistance < 25 && !arrivalAnnouncedRef.current) {
        arrivalAnnouncedRef.current = true;
        speak('You appear to have reached your destination. Please confirm your surroundings safely.');
        if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
        setLiveLocation({ latitude: current[0], longitude: current[1] });
        setIsNavigating(false);
        setStatus('Destination reached. Please verify your surroundings.');
        return;
      }

      let nearestDistance = Infinity;
      let nearestIndex = 0;
      coordinates.forEach((point, index) => {
        const distance = distanceMeters(current, point);
        if (distance < nearestDistance) { nearestDistance = distance; nearestIndex = index; }
      });
      const isAway = nearestDistance > 60;
      setOffRoute(isAway);
      if (isAway && !offRouteAlertedRef.current) {
        offRouteAlertedRef.current = true;
        speak('Warning. Your GPS position appears away from the planned route. Please stop in a safe place and check your surroundings.');
      } else if (!isAway) {
        offRouteAlertedRef.current = false;
      }

      const nextStepIndex = routeSteps.findIndex((step, index) => index > stepIndexRef.current && step.shapeIndex >= nearestIndex);
      if (nextStepIndex > stepIndexRef.current && nextStepIndex < routeSteps.length) {
        stepIndexRef.current = nextStepIndex;
        setStepIndex(nextStepIndex);
        speak(routeSteps[nextStepIndex].instruction);
      }
    }, error => {
      console.warn('GPS tracking error:', error.message);
      setStatus('Live GPS signal interrupted. Please check location permission and signal.');
    }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 });
  };

  const repeatDirections = () => {
    const currentStep = stepsRef.current[stepIndexRef.current];
    speak(currentStep?.instruction || 'Please say, take me to, followed by your destination.');
  };

  useEffect(() => {
    if (!voiceCommand || voiceCommand.id === lastVoiceCommandIdRef.current) return;
    lastVoiceCommandIdRef.current = voiceCommand.id;
    if (voiceCommand.type === 'open') {
      getLocation().then(() => speak('Your navigation page is open. Your current location is found. Please say, take me to, followed by your destination.'))
        .catch(error => speak(error.message));
    } else if (voiceCommand.type === 'destination') {
      calculateRoute(voiceCommand.value);
    } else if (voiceCommand.type === 'repeat') {
      repeatDirections();
    } else if (voiceCommand.type === 'stop') {
      stopVoiceNavigation();
      speak('Navigation stopped.');
    }
  }, [voiceCommand]);

  return (
    <div className="module-detail">
      <div className="detail-icon"><AudioLines size={34}/></div>
      <span className="eyebrow">VOICE-FIRST WALKING NAVIGATION</span>
      <h2>Audio Wayfinding</h2>
      <p>Speak your destination and receive walking directions. No destination form or navigation buttons are required.</p>
      <div className="notice subtle" role="status" aria-live="polite" style={{ marginTop: '18px' }}>
        <MapPin size={19}/><div><b>Navigation status</b><span>{status}</span>
          {location && <span>Current GPS: {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}</span>}
          {destination && <span>Destination: {destination}</span>}
        </div>
      </div>
      {loading && <p role="status">Finding your walking route...</p>}
      {route && location && (
        <>
          {offRoute && <div className="notice" style={{ marginTop: '14px' }}><CircleHelp size={18}/><div><b>GPS route warning</b><span>Your reported GPS position appears away from the planned route. Stop safely and verify your surroundings.</span></div></div>}
          <div style={{ height: '360px', width: '100%', borderRadius: '12px', overflow: 'hidden', marginTop: '16px' }}>
            <MapContainer bounds={route.coordinates} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
              <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <CircleMarker center={[location.latitude, location.longitude]} radius={8} pathOptions={{ color: 'green' }}><Popup>Starting location</Popup></CircleMarker>
              {liveLocation && <CircleMarker center={[liveLocation.latitude, liveLocation.longitude]} radius={9} pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.85 }}><Popup>Current GPS location</Popup></CircleMarker>}
              <CircleMarker center={route.destination} radius={8} pathOptions={{ color: 'red' }}><Popup>Destination</Popup></CircleMarker>
              <Polyline positions={route.coordinates} pathOptions={{ color: '#2563eb', weight: 5 }} />
            </MapContainer>
          </div>
          <div className="notice" style={{ marginTop: '16px' }}><Route size={19}/><div><b>Walking route</b><span>{route.name}</span><span>Distance: {(route.distance / 1000).toFixed(2)} km</span><span>Estimated walking time: {Math.round(route.duration / 60)} minutes</span><span>Instruction {Math.min(stepIndex + 1, steps.length)} of {steps.length}: {steps[stepIndex]?.instruction}</span></div></div>
        </>
      )}
      <div className="notice subtle" style={{ marginTop: '20px' }}><CircleHelp size={18}/><div><b>Accessibility and safety notice</b><span>This is an experimental walking route using public OpenStreetMap-based services. GPS can be inaccurate. It does not detect obstacles, potholes, stairs, traffic or safe crossings. Do not use it as a replacement for a white cane, guide dog or independent road-crossing checks.</span></div></div>
      <span className="sr-only" aria-live="polite">{isNavigating ? 'Voice navigation is active.' : 'Voice navigation is not active.'}</span>
    </div>
  );
}

function MobilityAssistant({ profile }) {
  const [preview, setPreview] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select an image.');
      return;
    }

    setPreview(URL.createObjectURL(file));
    setSelectedFile(file);
    setResult(null);
    setError('');
  };

  const analyzeImage = async () => {
    if (!selectedFile) {
      setError('Please upload an image first.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const formData = new FormData();
      formData.append('image', selectedFile);

      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const response = await fetch(
  `${API_BASE_URL}/api/detect`,
  {
    method: 'POST',
    body: formData
  }
);

      const text = await response.text();
      const data = JSON.parse(text);

      if (!response.ok) {
        throw new Error(data.error || 'Image analysis failed.');
      }

      setResult(data);

      const message =
        data?.outputs?.[0]?.announcement_text ||
        'Image analysis completed.';

      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(
          new SpeechSynthesisUtterance(message)
        );
      }

    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to analyze image.');
    } finally {
      setLoading(false);
    }
  };

  const output = result?.outputs?.[0];
  const detections =
    output?.predictions?.predictions || [];

  return (
    <div className="module-detail">
      <div className="detail-icon">
        <Accessibility size={34} />
      </div>

      <span className="eyebrow">MOBILITY ASSISTANT</span>
      <h2>Mobility Assistant</h2>

      <p>
        Upload a photo of a pathway or surrounding area
        to analyze objects and possible obstacles.
      </p>

      <div className="notice">
        <CircleHelp size={19} />
        <div>
          <b>Pathway Analysis</b>
          <span>
            Upload an image to identify objects detected
            by the AI model.
          </span>
        </div>
      </div>

      <div style={{ marginTop: '24px' }}>
        <h3>Upload Pathway Image</h3>

        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
        />

        {preview && (
          <img
            src={preview}
            alt="Uploaded pathway"
            style={{
              display: 'block',
              width: '100%',
              maxWidth: '450px',
              marginTop: '16px',
              borderRadius: '12px'
            }}
          />
        )}

        <button
          className="primary-btn"
          onClick={analyzeImage}
          disabled={loading || !selectedFile}
          style={{ marginTop: '16px' }}
        >
          {loading ? 'Analyzing...' : 'Analyze Image'}
        </button>

        {error && (
          <div className="notice" style={{ marginTop: '16px' }}>
            {error}
          </div>
        )}
      </div>

      {output && (
        <div style={{ marginTop: '24px' }}>
          <h3>Detection Results</h3>

          <div className="notice">
            <CheckCircle2 size={19} />
            <div>
              <b>{output.announcement_text || 'Analysis completed.'}</b>
              <span>
                {detections.length} object(s) detected.
              </span>
            </div>
          </div>

          {detections.map((item, index) => (
            <div
              className="notice"
              key={index}
              style={{ marginTop: '10px' }}
            >
              <b>{item.class}</b>
              <span>
                Confidence: {(item.confidence * 100).toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="notice subtle" style={{ marginTop: '20px' }}>
        <CheckCircle2 size={18} />
        <div>
          <b>Active profile: {profile}</b>
          <span>
            This is an AI prototype. Always verify pathway
            safety in person.
          </span>
        </div>
      </div>
    </div>
  );
}

function ModulePlaceholder({module, profile}) {
  const Icon=module.icon;
  return <div className="module-detail"><div className="detail-icon"><Icon size={34}/></div><span className="eyebrow">{module.tag}</span><h2>{module.title}</h2><p>{module.description}</p><div className="notice"><CircleHelp size={19}/><div><b>Next development step</b><span>This module's interface is ready. We will connect its real AI or data functionality in the next development sessions.</span></div></div><div className="notice subtle"><CheckCircle2 size={18}/><div><b>Active profile: {profile}</b><span>Guidance will be personalized for this profile.</span></div></div></div>;
}

export default function App() {
  const [screen, setScreen] = useState('landing');
  const [profile, setProfile] = useState('blind');
  const [active, setActive] = useState('home');
  const [language, setLanguage] = useState('English');
  const [textReaderActive, setTextReaderActive] = useState(false);
  const [voiceNavigationCommand, setVoiceNavigationCommand] = useState(null);

  const recognitionRef = useRef(null);
  const shouldListenRef = useRef(false);
  const isListeningRef = useRef(false);
  const isSpeakingRef = useRef(false);
  const isStartingRef = useRef(false);
  const welcomeSpokenRef = useRef(false);
  const commandBusyRef = useRef(false);
  const restartTimerRef = useRef(null);

  const start = () => {
    setProfile('blind');
    setActive('home');
    setScreen('dashboard');
  };

  const choose = (id) => {
    setProfile(id);
    setActive('home');
    setScreen('dashboard');
    speak(profileMessages[id]);
  };

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error('Speech recognition is not supported. Use the latest Google Chrome or Microsoft Edge.');
      return undefined;
    }

    const startListening = () => {
      const recognition = recognitionRef.current;
      if (!recognition || !shouldListenRef.current || isSpeakingRef.current || isStartingRef.current || isListeningRef.current) return;
      try {
        isStartingRef.current = true;
        recognition.start();
      } catch (error) {
        isStartingRef.current = false;
        // InvalidStateError means Chrome is already starting/listening.
        console.debug('Speech recognition start:', error.message);
      }
    };

    const scheduleListening = (delay = 350) => {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = window.setTimeout(startListening, delay);
    };

    const speakAndResume = (message) => {
      if (!('speechSynthesis' in window)) return;
      isSpeakingRef.current = true;
      try { recognitionRef.current?.stop(); } catch (_) {}
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = 'en-IN';
      utterance.rate = 0.92;
      utterance.pitch = 1;
      utterance.volume = 1;
      const voices = window.speechSynthesis.getVoices();
      utterance.voice = voices.find(v => v.lang === 'en-IN') || voices.find(v => v.lang.startsWith('en-')) || null;
      utterance.onend = () => {
        isSpeakingRef.current = false;
        if (shouldListenRef.current) scheduleListening(500);
      };
      utterance.onerror = (event) => {
        console.warn('Speech output error:', event.error);
        isSpeakingRef.current = false;
        if (shouldListenRef.current) scheduleListening(700);
      };
      window.speechSynthesis.speak(utterance);
    };

    const normalize = (value) => value.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

    const handleVoiceCommand = (spokenText) => {
      const command = normalize(spokenText);
      if (!command || commandBusyRef.current) return;
      console.log('ACCESS AI heard:', command);

      const respond = (message) => {
        commandBusyRef.current = true;
        speakAndResume(message);
        window.setTimeout(() => { commandBusyRef.current = false; }, 900);
      };

      if (/\b(open|start|show) (the )?(audio )?navigation\b/.test(command) || command === 'navigation' || command === 'open maps') {
        setProfile('blind');
        setActive('wayfinding');
        setScreen('dashboard');
        setVoiceNavigationCommand({ type: 'open', id: Date.now() });
        respond('Opening Navigation.');
        return;
      }

      const destinationMatch = command.match(/(?:take me to|navigate to|destination is|destination)\s+(.+)/);
      if (destinationMatch) {
        const spokenDestination = destinationMatch[1].trim();
        setProfile('blind');
        setActive('wayfinding');
        setScreen('dashboard');
        setVoiceNavigationCommand({ type: 'destination', value: spokenDestination, id: Date.now() });
        respond(`Finding a walking route to ${spokenDestination}.`);
        return;
      }

      if (/\b(repeat directions|repeat instruction|repeat route)\b/.test(command)) {
        setVoiceNavigationCommand({ type: 'repeat', id: Date.now() });
        respond('Repeating the current walking direction.');
        return;
      }

      if (/\b(stop navigation|cancel navigation)\b/.test(command)) {
        setVoiceNavigationCommand({ type: 'stop', id: Date.now() });
        respond('Stopping navigation.');
        return;
      }

      if (/\b(stop|close) (the )?text reader\b/.test(command)) {
        setTextReaderActive(false);
        respond('Text Reader stopped.');
        return;
      }

      if (/\b(start|open) (the )?text reader\b/.test(command) || command === 'text reader') {
        setProfile('blind');
        setActive('vision');
        setScreen('dashboard');
        setTextReaderActive(true);
        respond('Yes, Text Reader opened. Please point your camera towards the printed text. I will scan and read it aloud.');
        return;
      }

      if (command.includes('get started') || command === 'start' || command.includes('begin')) {
        setProfile('blind');
        setActive('home');
        setScreen('dashboard');
        respond('Get Started. Welcome to ACCESS AI. There are three options. Say Vision Assistant or Blind Assistant for vision and low vision support. Say Wheelchair Assistant for wheelchair support. Or say Accessibility Reports to report an accessibility issue. Which option would you like to open?');
        return;
      }

      if (command.includes('can you hear me') || command.includes('check microphone') || command.includes('test microphone') || command.includes('check voice') || command.includes('is my voice audible')) {
        respond('Yes. I can hear your voice clearly. Voice commands are working. Say Get Started to hear the three available options.');
        return;
      }

      if (command.includes('blind assistant') || command.includes('low vision') || command.includes('vision assistant') || command.includes('vision assistance') || command === 'vision') {
        setProfile('blind');
        setActive('vision');
        setScreen('dashboard');
        respond('Opening Vision Assistant. Starting the camera now. Please keep DroidCam connected and allow camera permission if Chrome asks.');
        return;
      }

      if (command.includes('wheelchair assistant') || command.includes('wheelchair assistance') || command === 'wheelchair') {
        setProfile('wheelchair');
        setActive('wheelchair');
        setScreen('dashboard');
        respond('Opening Wheelchair Assistant.');
        return;
      }

      if (command.includes('accessibility reports') || command.includes('accessibility report') || command.includes('report accessibility') || command.includes('report an issue') || command === 'reports') {
        setProfile('general');
        setActive('reports');
        setScreen('dashboard');
        respond('Opening Accessibility Reports.');
        return;
      }

      if (command === 'home' || command.includes('go back') || command.includes('go to home')) {
        setActive('home');
        setScreen('dashboard');
        respond('You are back at the ACCESS AI dashboard. Say Vision Assistant, Wheelchair Assistant, or Accessibility Reports.');
        return;
      }

      // Helpful feedback for speech that was heard but did not match a command.
      respond('I heard you, but I did not recognise that command. Please say Get Started, Vision Assistant, Wheelchair Assistant, or Accessibility Reports.');
    };

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    recognition.onstart = () => {
      isStartingRef.current = false;
      isListeningRef.current = true;
      console.log('ACCESS AI microphone listening.');
    };
    recognition.onresult = (event) => {
      const result = event.results[event.results.length - 1];
      if (result?.isFinal && result[0]?.transcript) handleVoiceCommand(result[0].transcript);
    };
    recognition.onerror = (event) => {
      isStartingRef.current = false;
      isListeningRef.current = false;
      console.warn('ACCESS AI microphone error:', event.error);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        shouldListenRef.current = false;
        console.error('Microphone permission denied. Allow microphone access for this site in Chrome.');
      } else if (shouldListenRef.current && event.error !== 'aborted') {
        scheduleListening(1000);
      }
    };
    recognition.onend = () => {
      isStartingRef.current = false;
      isListeningRef.current = false;
      if (shouldListenRef.current && !isSpeakingRef.current) scheduleListening(500);
    };
    recognitionRef.current = recognition;
    shouldListenRef.current = true;

    // Start listening after page load; Chrome may show a microphone permission prompt.
    scheduleListening(900);

    const unlockVoice = () => {
      if (!welcomeSpokenRef.current) {
        welcomeSpokenRef.current = true;
        speakAndResume('Welcome to ACCESS AI. Your smart accessibility companion. Say Get Started to hear the available options. You can also say, can you hear me, to test voice input.');
      } else if (!isSpeakingRef.current) {
        scheduleListening(150);
      }
    };
    const welcomeTimer = window.setTimeout(() => {
      if (!welcomeSpokenRef.current) {
        welcomeSpokenRef.current = true;
        speakAndResume('Welcome to ACCESS AI. Your smart accessibility companion. Say Get Started to hear the available options. You can also say, can you hear me, to test voice input.');
      }
    }, 700);
    window.addEventListener('pointerdown', unlockVoice);
    window.addEventListener('keydown', unlockVoice);
    window.addEventListener('touchstart', unlockVoice);

    return () => {
      shouldListenRef.current = false;
      window.clearTimeout(restartTimerRef.current);
      window.clearTimeout(welcomeTimer);
      window.removeEventListener('pointerdown', unlockVoice);
      window.removeEventListener('keydown', unlockVoice);
      window.removeEventListener('touchstart', unlockVoice);
      try { recognition.stop(); } catch (_) {}
      recognitionRef.current = null;
      window.speechSynthesis?.cancel();
    };
  }, []);

  return (
    <AnimatePresence mode="wait">
      {screen === 'landing' ? (
        <motion.div key="landing" exit={{ opacity: 0 }}>
          <Landing onStart={start} language={language} setLanguage={setLanguage} />
        </motion.div>
      ) : screen === 'profiles' ? (
        <motion.div key="profiles" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <ProfileScreen onSelect={choose} onBack={() => setScreen('landing')} />
        </motion.div>
      ) : (
        <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <Dashboard profile={profile} onProfile={() => setScreen('profiles')} active={active} setActive={setActive} textReaderActive={textReaderActive} voiceNavigationCommand={voiceNavigationCommand} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
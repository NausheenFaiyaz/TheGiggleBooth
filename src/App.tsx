import { useCallback, useEffect, useRef, useState } from "react";
import "./App.css";
import { PhotoFrame } from "./components/PhotoFrames";
import type { PhotoPosition } from "./components/PhotoFrames";
import { frameTemplates, getFrameSrc } from "./templates/frameCatalog";
import type { FrameTemplate } from "./templates/frameCatalog";

type Photo = { id: string; src: string; cropX: number; cropY: number };
const photoFilters = {
  Original: "none",
  Vintage: "sepia(0.45) contrast(0.92) saturate(0.82)",
  Grayscale: "grayscale(1)",
  Warm: "sepia(0.2) saturate(1.25) brightness(1.04)",
  Soft: "brightness(1.08) contrast(0.88) saturate(0.9)",
} as const;
type PhotoFilter = keyof typeof photoFilters;
const musicTracks = [
  { name: "All I Want for Christmas Is You", src: "/media/All%20i%20want%20for%20christmas%20is%20you%201.mp3" },
  { name: "Last Christmas", src: "/media/Last%20Christmas%202.mp3" },
  { name: "Jingle Bell Rock", src: "/media/Jingle%20Bell%20Rock%203.mp3" },
] as const;
const templates = frameTemplates;
type Route = "/" | "/booth" | "/frame";
const currentRoute = (): Route => {
  const path = window.location.pathname.replace(/\/$/, "") || "/";
  return path === "/booth" || path === "/frame" ? path : "/";
};
const playUiSound = (src: string) => {
  const sound = new Audio(src);
  sound.volume = 0.7;
  void sound.play().catch(() => {
    // Audio can be blocked by browser settings; photo capture should still work.
  });
};

function App() {
  const [route, setRoute] = useState<Route>(currentRoute);
  const routeRef = useRef<Route>(currentRoute());
  const [curtains, setCurtains] = useState<"closed" | "opening" | null>(null);
  const [mode, setMode] = useState<"camera" | "upload">("camera");
  const [shotCount, setShotCount] = useState(3);
  const [mirrorCamera, setMirrorCamera] = useState(true);
  const [photoFilter, setPhotoFilter] = useState<PhotoFilter>("Original");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [replacementIndex, setReplacementIndex] = useState<number | null>(null);
  const [template, setTemplate] = useState<FrameTemplate>(templates[0]);
  const [printFrameIndex, setPrintFrameIndex] = useState(0);
  const [cameraError, setCameraError] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [cameraId, setCameraId] = useState("");
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flash, setFlash] = useState(false);
  const [arrivingPhoto, setArrivingPhoto] = useState("");
  const [busy, setBusy] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicButtonStep, setMusicButtonStep] = useState<number | null>(null);
  const [snow, setSnow] = useState(
    () => localStorage.getItem("holiday-mode-v2") !== "off",
  );
  const videoRef = useRef<HTMLVideoElement>(null);
  const backgroundAudioRef = useRef<HTMLAudioElement>(null);
  const currentMusicTrackRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const slotTarget = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (route !== "/") return;
    const timer = window.setInterval(() => {
      setPrintFrameIndex((current) => {
        if (templates.length < 2) return current;
        let next = current;
        while (next === current) next = Math.floor(Math.random() * templates.length);
        return next;
      });
    }, 5200);
    return () => window.clearInterval(timer);
  }, [route]);

  const chooseTemplate = (next: FrameTemplate) => {
    setTemplate(next);
  };

  const commitNavigation = useCallback((next: Route) => {
    if (window.location.pathname !== next) window.history.pushState({}, "", next);
    routeRef.current = next;
    setRoute(next);
    if (next !== "/booth") {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setStreaming(false);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const navigate = useCallback((next: Route) => {
    if (
      next !== "/booth" ||
      routeRef.current === "/booth" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      commitNavigation(next);
      return;
    }

    setCurtains("closed");
    window.requestAnimationFrame(() => setCurtains("opening"));
    window.setTimeout(() => {
      commitNavigation("/booth");
      setCurtains(null);
    }, 920);
  }, [commitNavigation]);

  useEffect(() => {
    const syncRoute = () => {
      const next = currentRoute();
      if (next === "/booth" && routeRef.current !== "/booth") {
        navigate("/booth");
        return;
      }
      routeRef.current = next;
      setRoute(next);
      if (next !== "/booth") {
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setStreaming(false);
      }
    };
    window.addEventListener("popstate", syncRoute);
    return () => window.removeEventListener("popstate", syncRoute);
  }, [navigate]);

  const enterBooth = () => navigate("/booth");

  useEffect(
    () => () => streamRef.current?.getTracks().forEach((track) => track.stop()),
    [],
  );
  useEffect(() => {
    if (videoRef.current && streamRef.current)
      videoRef.current.srcObject = streamRef.current;
  }, [streaming, mode, route]);

  const addFiles = (files: FileList | null, replaceAt?: number) => {
    if (!files) return;
    const target = replaceAt ?? slotTarget.current ?? undefined;
    const valid = Array.from(files).filter((file) =>
      /image\/(jpeg|png|webp)/.test(file.type),
    );
    if (valid.length !== files.length)
      setCameraError("Please choose JPG, PNG or WebP images.");
    const incoming = valid
      .slice(0, target !== undefined ? 1 : Math.max(0, Math.min(4 - photos.length, shotCount - photos.length)))
      .map((file) => ({
        id: crypto.randomUUID(),
        src: URL.createObjectURL(file),
        cropX: 50,
        cropY: 50,
      }));
    setPhotos((current) => {
      if (target !== undefined) {
        const copy = [...current];
        if (incoming[0]) {
          copy[target] = incoming[0];
        }
        return copy;
      }
      return [...current, ...incoming].slice(0, 4);
    });
    if (incoming.length) {
      setArrivingPhoto(incoming[0].id);
      incoming.forEach(() => playUiSound("/media/shutter.wav"));
      if (target !== undefined) {
        slotTarget.current = null;
        setReplacementIndex(null);
      }
    }
  };

  const startCamera = async () => {
    try {
      setCameraError("");
      streamRef.current?.getTracks().forEach((track) => track.stop());
      const stream = await navigator.mediaDevices.getUserMedia({
        video: cameraId
          ? { deviceId: { exact: cameraId } }
          : { facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      setStreaming(true);
      const videoDevices = (
        await navigator.mediaDevices.enumerateDevices()
      ).filter((device) => device.kind === "videoinput");
      setCameras(videoDevices);
      if (!cameraId && videoDevices[0]) setCameraId(videoDevices[0].deviceId);
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch {
      setCameraError(
        "We couldn't open your camera. Check your browser permission, or upload a few favorites instead.",
      );
      setStreaming(false);
    }
  };

  const capture = () => {
    const video = videoRef.current;
    const replaceAt = slotTarget.current;
    if (!video || !video.videoWidth || (replaceAt === null && photos.length >= 4)) return false;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    if (mirrorCamera) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0);
    const photo: Photo = {
      id: crypto.randomUUID(),
      src: canvas.toDataURL("image/jpeg", 0.94),
      cropX: 50,
      cropY: 50,
    };
    setPhotos((current) => {
      if (replaceAt !== null && replaceAt < current.length) {
        const copy = [...current];
        copy[replaceAt] = photo;
        return copy;
      }
      return [...current, photo].slice(0, 4);
    });
    if (replaceAt !== null) {
      slotTarget.current = null;
      setReplacementIndex(null);
    }
    setArrivingPhoto(photo.id);
    playUiSound("/media/shutter.wav");
    setFlash(true);
    window.setTimeout(() => setFlash(false), 250);
    return true;
  };

  const startCountdown = (shots = shotCount) => {
    const replacing = slotTarget.current !== null;
    if (busy || !streaming || (!replacing && photos.length >= shotCount)) return;
    setBusy(true);
    let captured = 0;
    const total = replacing ? 1 : Math.min(shots, shotCount - photos.length, 4 - photos.length);
    const tick = () => {
      let n = 3;
      setCountdown(3);
      playUiSound("/media/Camera%20Countdown.mp3");
      const timer = window.setInterval(() => {
        n -= 1;
        if (n > 0) {
          setCountdown(n);
        }
        else {
          window.clearInterval(timer);
          if (capture()) captured += 1;
          if (captured < total)
            window.setTimeout(tick, 550);
          else {
            setCountdown(null);
            setBusy(false);
          }
        }
      }, 1000);
    };
    tick();
  };

  const removePhoto = (index: number) =>
    setPhotos((current) => current.filter((_, i) => i !== index));
  const pickSlot = (index: number) => {
    if (!photos[index]) {
      setShotCount(Math.max(shotCount, index + 1));
      navigate("/booth");
      return;
    }
    slotTarget.current = index;
    setReplacementIndex(index);
    setMode("camera");
    navigate("/booth");
  };
  const changePhotoPosition = (index: number, position: PhotoPosition) => {
    setPhotos((current) => current.map((photo, i) =>
      i === index ? { ...photo, cropX: position.x, cropY: position.y } : photo,
    ));
  };

  const drawStrip = useCallback(async () => {
    await document.fonts.ready;
    const canvas = canvasRef.current;
    const frameElement = document.getElementById("active-photo-frame");
    if (!canvas || !frameElement) return;
    const bounds = frameElement.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const exportScale = Math.min(4, Math.max(2, 2400 / template.height));
    canvas.width = Math.round(template.width * exportScale);
    canvas.height = Math.round(template.height * exportScale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const cssToFrame = template.width / bounds.width;
    ctx.scale(exportScale * cssToFrame, exportScale * cssToFrame);
    // Give transparent parts of the frame a matching, printable paper color.
    ctx.fillStyle = template.accent;
    ctx.fillRect(0, 0, bounds.width, bounds.height);

    const loadImage = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("A photo or frame image could not be loaded."));
      image.src = src;
      if (image.complete && image.naturalWidth) resolve(image);
    });
    const localRect = (element: Element) => {
      const rect = element.getBoundingClientRect();
      return { x: rect.left - bounds.left, y: rect.top - bounds.top, width: rect.width, height: rect.height };
    };
    const loadedPhotos = await Promise.all(
      photos.slice(0, template.slots.length).map((photo) => loadImage(photo.src).catch(() => null)),
    );

    template.slots.forEach((_, index) => {
      const image = loadedPhotos[index];
      if (!image?.naturalWidth || !image.naturalHeight) return;
      const slotElement = frameElement.querySelector<HTMLElement>(`[data-photo-index="${index}"]`);
      if (!slotElement) return;
      const rect = localRect(slotElement);
      const cover = Math.max(rect.width / image.naturalWidth, rect.height / image.naturalHeight);
      const drawWidth = image.naturalWidth * cover;
      const drawHeight = image.naturalHeight * cover;
      const position = photos[index] ?? { cropX: 50, cropY: 50 };
      ctx.save();
      ctx.beginPath();
      ctx.rect(rect.x, rect.y, rect.width, rect.height);
      ctx.clip();
      ctx.filter = photoFilters[photoFilter];
      ctx.drawImage(
        image,
        rect.x + (rect.width - drawWidth) * (position.cropX / 100),
        rect.y + (rect.height - drawHeight) * (position.cropY / 100),
        drawWidth,
        drawHeight,
      );
      ctx.restore();
    });

    const frameImage = await loadImage(getFrameSrc(template));
    ctx.drawImage(frameImage, 0, 0, bounds.width, bounds.height);

  }, [template, photos, photoFilter]);

  const download = () => {
    void (async () => {
      try {
        setDownloadError("");
        await drawStrip();
        const canvas = canvasRef.current;
        if (!canvas) throw new Error("The photo strip is not ready yet.");
        const link = document.createElement("a");
        link.download = `holiday-memories-${template.id}.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
      } catch (error) {
        console.error("Photo strip export failed:", error);
        setDownloadError("We couldn't make the PNG this time. Please try replacing the photos and download again.");
      }
    })();
  };
  const toggleSnow = () =>
    setSnow((value) => {
      localStorage.setItem("holiday-mode-v2", value ? "off" : "on");
      return !value;
    });
  const playMusicTrack = (index: number) => {
    const audio = backgroundAudioRef.current;
    if (!audio) return;
    currentMusicTrackRef.current = index;
    audio.src = musicTracks[index].src;
    audio.volume = 0.15;
    void audio.play().then(() => setMusicPlaying(true)).catch(() => {
      setMusicPlaying(false);
      setMusicButtonStep(null);
    });
  };
  const toggleMusic = () => {
    if (musicButtonStep === null) {
      setMusicButtonStep(0);
      playMusicTrack(0);
      return;
    }
    if (musicButtonStep < musicTracks.length - 1) {
      const next = musicButtonStep + 1;
      setMusicButtonStep(next);
      playMusicTrack(next);
      return;
    }
    const audio = backgroundAudioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setMusicPlaying(false);
    setMusicButtonStep(null);
  };
  const musicButtonIcon = musicButtonStep === null
    ? "▶"
    : musicButtonStep === 0
      ? "✿"
      : musicButtonStep === 1
        ? "❄"
        : "♫";
  const selectedTemplateIndex = Math.max(0, templates.findIndex((item) => item.id === template.id));
  const visibleFrameCards = [-1, 0, 1].map((offset) => ({
    offset,
    template: templates[(selectedTemplateIndex + offset + templates.length) % templates.length],
  }));
  const moveFrame = (amount: number) => {
    const nextIndex = (selectedTemplateIndex + amount + templates.length) % templates.length;
    chooseTemplate(templates[nextIndex]);
  };

  return (
    <main className={`app ${snow ? "snow-on" : ""} ${route === "/" ? "home-app" : ""} ${route === "/booth" ? "booth-app" : ""} ${route === "/frame" ? "frame-app" : ""}`}>
      {curtains && (
        <div className={`curtain-transition ${curtains}`} aria-hidden="true">
          <div className="curtain-panel curtain-left"><span>✿</span><i>✦</i><b>♥</b></div>
          <div className="curtain-panel curtain-right"><span>✿</span><i>✦</i><b>♥</b></div>
          <div className="curtain-valance">✦ · ✿ · ✦ · ✿ · ✦ · ✿ · ✦</div>
        </div>
      )}
      {snow && (
        <div className="snowfall" aria-hidden="true">
          {Array.from({ length: 26 }, (_, i) => (
            <i
              key={i}
              style={{
                left: `${(i * 37) % 100}%`,
                animationDelay: `${(i % 11) * -1.4}s`,
                animationDuration: `${8 + (i % 8)}s`,
              }}
            >
              ❄
            </i>
          ))}
        </div>
      )}
      <audio
        ref={backgroundAudioRef}
        preload="none"
        onEnded={() => playMusicTrack((currentMusicTrackRef.current + 1) % musicTracks.length)}
      />
      <header className="topbar">
        <a
          className="brand"
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate("/");
          }}
        >
          <span className="brand-icon">✿</span>
          <span>
            The <em>Giggle Booth</em>
          </span>
        </a>
        <nav className="home-nav-links" aria-label="Home page sections">
          <a href="#how-it-works" onClick={(event) => {
            event.preventDefault();
            document.getElementById("how-it-works")?.scrollIntoView({
              behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
              block: "start",
            });
          }}>How it works</a>
        </nav>
        <div className="top-actions">
          <button
            className="mode-toggle"
            onClick={toggleSnow}
            aria-label="Toggle Christmas mode"
          >
            <span className={snow ? "toggle-dot active" : "toggle-dot"} />{" "}
            Snowfall
          </button>
          <button
            className={`mode-toggle music-toggle${musicPlaying ? " is-playing" : ""}`}
            type="button"
            onClick={toggleMusic}
            aria-label={musicButtonStep === null ? "Play background music" : musicButtonStep === musicTracks.length - 1 ? "Stop background music" : `Play ${musicTracks[musicButtonStep + 1].name} next`}
            aria-pressed={musicPlaying}
            title={musicButtonStep === null ? "Start holiday music" : musicButtonStep === musicTracks.length - 1 ? "Stop holiday music" : `Next: ${musicTracks[musicButtonStep + 1].name}`}
          >
            <span className="music-note" aria-hidden="true">
              {musicButtonIcon}
              {musicButtonStep === musicTracks.length - 1 && <i className="music-stop-mark" />}
            </span>
            <span className="music-label">Music</span>
          </button>
        </div>
      </header>
      {route === "/" ? (
        <>
          <section className="hero" id="home">
            <div className="string-lights" aria-hidden="true">✦ · ✿ · ★ · ✿ · ✦</div>
            <div className="hero-copy">
              <span className="eyebrow">
                <span>✧</span> STEP RIGHT UP, FRIEND <span>✧</span>
              </span>
              <h1>
                Your cutest
                <br />
                <i>little photo moment.</i>
              </h1>
              <p>
                Pick a pose, choose a frame, and leave with a tiny keepsake made from your favorite moments.
              </p>
            </div>
            <div className="hero-art">
              {/* <div className="booth-scribble booth-scribble-one">✦</div>
              <div className="booth-scribble booth-scribble-two">♡</div> */}
              <button className="booth-art-button" onClick={enterBooth} aria-label="Enter the photo booth">
                <img src="/assets/booth/Photo%20Booth%20Pink.png" alt="A hand-drawn pink photo booth with open curtains" />
                <span className="booth-art-sticker">✿ SNAP! ✿</span>
              </button>
              <img className="booth-enter-arrow" src="/assets/booth/arrow.webp" alt="" aria-hidden="true" />
              <img className="home-float home-float-star" src="/assets/elements/cute-colorful-stars-element-png.webp" alt="" />
              <img className="home-float home-float-bubble" src="/assets/elements/BubbleStickerpink.png" alt="" />
              <img className="home-float home-float-sparkle" src="/assets/elements/Starwithdropshadow.png" alt="" />
              <img className="home-float home-float-silver" src="/assets/elements/Sillverstar.png" alt="" />
            </div>
          </section>
          <section className="home-print-section" id="how-it-works" aria-labelledby="how-it-works-title">
            <div className="printer-scene" aria-hidden="true">
              <div className="printer-paper" key={printFrameIndex}>
                <img src={getFrameSrc(templates[printFrameIndex])} alt="" />
              </div>
              <img className="printer-camera" src="/assets/elements/polaroid%20camera.png" alt="" />
              <span className="printer-sparkle printer-sparkle-one">✦</span>
              <span className="printer-sparkle printer-sparkle-two">✿</span>
            </div>
            <div className="home-steps">
              <h2 className="steps-kicker" id="how-it-works-title">How it works</h2>
              <div className="home-step"><span>01</span><div><b>Pick your pictures</b><small>Snap a set or upload your favorites</small></div><i>✿</i></div>
              <div className="home-step"><span>02</span><div><b>Choose your frame</b><small>Find the one that feels like you</small></div><i>✦</i></div>
              <div className="home-step"><span>03</span><div><b>Keep the memory</b><small>Download your finished strip</small></div><i>♡</i></div>
            </div>
          </section>
          <footer className="home-footer">
            <div className="home-footer-note">
              <span className="footer-flower" aria-hidden="true">✿</span>
              <p><b>The Giggle Booth</b><small>Little moments, big giggles.</small></p>
            </div>
            <div className="home-socials" aria-label="Social profiles">
              <a className="social-chip" href="https://x.com/codeXninjaDev" target="_blank" rel="noreferrer" aria-label="X profile" title="X">
                <span className="social-x" aria-hidden="true">𝕏</span><small>X</small>
              </a>
              <a className="social-chip" href="https://nausheenportfolio.vercel.app/" target="_blank" rel="noreferrer" aria-label="Portfolio website" title="Portfolio">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="15" rx="2"/><path d="M8 21h8M12 19v2M7 8h10M7 12h4"/></svg><small>Portfolio</small>
              </a>
              <a className="social-chip" href="https://www.linkedin.com/in/nausheen-faiyaz-547713300/" target="_blank" rel="noreferrer" aria-label="LinkedIn profile" title="LinkedIn">
                <span className="social-in" aria-hidden="true">in</span><small>LinkedIn</small>
              </a>
              <a className="social-chip" href="https://github.com/NausheenFaiyaz/" target="_blank" rel="noreferrer" aria-label="GitHub profile" title="GitHub">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.7c3-.3 6.1-1.5 6.1-6.7a5.2 5.2 0 0 0-1.4-3.6 4.8 4.8 0 0 0-.1-3.6S17.5 1.2 15 3a13 13 0 0 0-6 0C6.5 1.2 5.3 1.5 5.3 1.5a4.8 4.8 0 0 0-.1 3.6 5.2 5.2 0 0 0-1.4 3.6c0 5.2 3.1 6.4 6.1 6.7A3.4 3.4 0 0 0 9 18.1V22"/></svg><small>GitHub</small>
              </a>
            </div>
            <span className="footer-credit">Made with a little doodle magic by <b>codeXninjaDev</b> <i aria-hidden="true">♡</i></span>
          </footer>
        </>
      ) : route === "/booth" ? (
        <section className="booth-page">
          <button className="booth-back" aria-label="Back home" onClick={() => navigate("/")}><img src="/assets/elements/Arrowleft.png" alt="" /></button>
          <div className="booth-stage-row">
            <div className="booth-camera-shell">
              <div className={`booth-camera-screen ${mode === "upload" ? "upload-screen" : ""}`}>
                {mode === "camera" ? (
                  streaming ? <video ref={videoRef} autoPlay playsInline muted style={{ transform: mirrorCamera ? "scaleX(-1)" : "none", filter: photoFilters[photoFilter] }} /> :
                    <button className="camera-enable" onClick={startCamera} aria-label="Enable camera">
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5h3l1.5-2h7l1.5 2h3A1.5 1.5 0 0 1 21.5 9v9a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5Z"/><circle cx="12" cy="13.5" r="3.5"/></svg>
                    </button>
                ) : (
                  <div className="gallery-placeholder" aria-hidden="true"><span>▧</span><i>✿</i><b>✦</b></div>
                )}
                {countdown !== null && <div className="countdown">{countdown}</div>}
                {flash && <div className="flash" />}
                {cameraError && <button className="camera-error-dot" aria-label={cameraError} title={cameraError} onClick={() => setCameraError("")}>!</button>}
                {streaming && cameras.length > 1 && (
                  <select className="booth-camera-select" aria-label="Select camera" value={cameraId} onChange={(event) => {
                    setCameraId(event.target.value);
                    streamRef.current?.getTracks().forEach((track) => track.stop());
                    setStreaming(false);
                    window.setTimeout(() => void startCamera(), 0);
                  }}>
                    {cameras.map((camera, index) => <option key={camera.deviceId} value={camera.deviceId}>{camera.label || `Camera ${index + 1}`}</option>)}
                  </select>
                )}
                <div className="shot-count-picker" aria-label="Number of photos">
                  {[2, 3, 4].map((count) => (
                    <button key={count} className={shotCount === count ? "selected" : ""} onClick={() => {
                      setShotCount(count);
                      const matchingFrame = templates.find((item) => item.slots.length === count);
                      if (matchingFrame) chooseTemplate(matchingFrame);
                    }} aria-label={`${count} photos`}>{count}</button>
                  ))}
                </div>
              </div>
              <div className="booth-filter-picker" role="group" aria-label="Photo filter">
                {(Object.keys(photoFilters) as PhotoFilter[]).map((name) => (
                  <button
                    key={name}
                    type="button"
                    className={photoFilter === name ? "selected" : ""}
                    aria-pressed={photoFilter === name}
                    onClick={() => setPhotoFilter(name)}
                  >{name}</button>
                ))}
              </div>
              <div className="booth-controls">
                <button className="booth-icon-button gallery-button" aria-label="Choose photos from your device" onClick={() => {
                  setMode("upload");
                  streamRef.current?.getTracks().forEach((track) => track.stop());
                  streamRef.current = null;
                  setStreaming(false);
                  inputRef.current?.click();
                }}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H14M4 8v10.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V10"/><path d="M8 16l3.2-3.3a1 1 0 0 1 1.4 0L16 16m-1-10 2.5-2.5L20 6m-2.5-2.5V11M8 9h.01"/></svg>
                </button>
                <button className="booth-shutter" aria-label={replacementIndex === null ? "Capture photo session" : `Retake photo ${replacementIndex + 1}`} disabled={!streaming || busy || (replacementIndex === null && photos.length >= shotCount)} onClick={() => startCountdown()}>
                  <span className="shutter-inner" />
                </button>
                <button className={`booth-icon-button flip-button ${mode === "upload" ? "active" : ""}`} aria-label={mode === "upload" ? "Return to camera" : "Mirror camera"} onClick={() => {
                  if (mode === "upload") {
                    setMode("camera");
                    if (!streaming) void startCamera();
                  } else setMirrorCamera((current) => !current);
                }}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">{mode === "upload" ? <><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="m5 17 5-5 3 3 2-2 4 4"/></> : <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9A7 7 0 0 1 18 6l2 2M4 16l2 2a7 7 0 0 0 12.4-3"/></>}</svg>
                </button>
                <input ref={inputRef} hidden type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => {
                  addFiles(event.target.files, slotTarget.current ?? undefined);
                  event.target.value = "";
                }} />
              </div>
            </div>
            <div className="booth-photo-rail" aria-label="Photo slots">
              {Array.from({ length: shotCount }, (_, index) => {
                const photo = photos[index];
                return (
                  <div key={photo?.id ?? `empty-${index}`} className={`booth-shot-slot ${photo ? "filled" : "empty"} ${photo?.id === arrivingPhoto ? "arriving" : ""}`}>
                  {photo ? <><img src={photo.src} alt={`Photo ${index + 1}`} style={{ filter: photoFilters[photoFilter] }} /><button aria-label={`Remove photo ${index + 1}`} onClick={() => removePhoto(index)}>×</button></> : <span>{index + 1}</span>}
                  </div>
                );
              })}
            </div>
          </div>
          <button className="booth-continue" aria-label="Continue to frames" title="Continue to frames" disabled={photos.length < shotCount} onClick={() => navigate("/frame")}><img src="/assets/elements/Arrowright.png" alt="" /></button>
        </section>
      ) : (
        <section className="studio-wrap frame-page">
          <button className="frame-back" aria-label="Back to booth" onClick={() => navigate("/booth")}><img src="/assets/elements/Arrowleft.png" alt="" /></button>
          <div className="frame-studio-layout">
            <section className="frame-browser" aria-label="Select a photo frame">
              <div className="frame-carousel">
                <button className="carousel-arrow carousel-prev" aria-label="Previous frame" onClick={() => moveFrame(-1)}><img src="/assets/elements/Arrowleft.png" alt="" /></button>
                <div className="frame-carousel-track">
                  {visibleFrameCards.map(({ template: cardTemplate, offset }) => (
                    <button
                      key={cardTemplate.id}
                      className={`carousel-frame-card ${offset === 0 ? "selected" : "side-card"} ${offset < 0 ? "previous-card" : offset > 0 ? "next-card" : "center-card"}`}
                      style={{
                        "--carousel-scale": offset === 0 ? 1 : 0.78,
                        "--carousel-depth": offset === 0 ? 3 : 1,
                      } as React.CSSProperties}
                      onClick={() => offset === 0 ? undefined : chooseTemplate(cardTemplate)}
                      aria-label={`${cardTemplate.name}${offset === 0 ? ", selected" : ", select frame"}`}
                      aria-pressed={offset === 0}
                    >
                      <span className="carousel-frame-art"><img src={getFrameSrc(cardTemplate)} alt="" /></span>
                      <span className="carousel-frame-name">{cardTemplate.name}</span>
                    </button>
                  ))}
                </div>
                <button className="carousel-arrow carousel-next" aria-label="Next frame" onClick={() => moveFrame(1)}><img src="/assets/elements/Arrowright.png" alt="" /></button>
              </div>
              <div className="carousel-position">
                <div className="carousel-dots" aria-label="Choose frame">
                  {templates.map((item, index) => <button key={item.id} className={index === selectedTemplateIndex ? "active" : ""} aria-label={`Frame ${index + 1}: ${item.name}`} onClick={() => chooseTemplate(item)} />)}
                </div>
                <span>{String(selectedTemplateIndex + 1).padStart(2, "0")} / {String(templates.length).padStart(2, "0")}</span>
              </div>
            </section>
            <section className="preview-panel frame-preview-panel" aria-label="Photo strip preview">
              <div className="strip-stage">
                <PhotoFrame
                  template={template}
                  photos={Array.from({ length: template.slots.length }, (_, i) => photos[i]?.src ?? "")}
                  positions={Array.from({ length: template.slots.length }, (_, i) => ({ x: photos[i]?.cropX ?? 50, y: photos[i]?.cropY ?? 50 }))}
                  filterCss={photoFilters[photoFilter]}
                  onPositionChange={changePhotoPosition}
                  onReplace={pickSlot}
                />
              </div>
              <div className="preview-actions">
                  <button className="btn-primary download-btn" title={downloadError || "Download this photo strip as a PNG"} disabled={photos.length < template.slots.length} onClick={download}>↓ Download photo strip</button>
              </div>
            </section>
          </div>
        </section>      )}
      <canvas ref={canvasRef} className="canvas-hidden" />
    </main>
  );
}

export default App;

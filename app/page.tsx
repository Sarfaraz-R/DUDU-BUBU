"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  AudioLines,
  ChevronLeft,
  ChevronRight,
  Heart,
  Menu,
  Music2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { anniversary } from "@/config/anniversary";

function getDuration(start: string, now: number) {
  const elapsed = Math.max(0, now - new Date(start).getTime());
  const totalSeconds = Math.floor(elapsed / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

function shuffleItems<T>(items: readonly T[]) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled;
}

type CakeStage = "whole" | "countdown" | "blow" | "cut" | "shared";

export default function AnniversaryPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [now, setNow] = useState<number | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<number | null>(null);
  const [galleryPhotos, setGalleryPhotos] = useState<Array<(typeof anniversary.gallery)[number]>>([]);
  const [reels, setReels] = useState<Array<(typeof anniversary.reels)[number]>>([]);
  const [activeReel, setActiveReel] = useState<number | null>(null);
  const [reelsMuted, setReelsMuted] = useState(true);
  const [reelsVolume, setReelsVolume] = useState(0.7);
  const [reelError, setReelError] = useState<number | null>(null);
  const [cakeStage, setCakeStage] = useState<CakeStage>("whole");
  const [cakeCountdown, setCakeCountdown] = useState<number | null>(null);
  const [letterOpen, setLetterOpen] = useState(false);
  const [wishMessage, setWishMessage] = useState("");
  const [wishError, setWishError] = useState("");
  const [wishSuccess, setWishSuccess] = useState("");
  const [wishEmailNotice, setWishEmailNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [volume, setVolume] = useState(0.55);
  const [playing, setPlaying] = useState(false);
  const [musicError, setMusicError] = useState("");
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const reelVideosRef = useRef<Array<HTMLVideoElement | null>>([]);
  const letterTriggerRef = useRef<HTMLButtonElement>(null);
  const letterCloseRef = useRef<HTMLButtonElement>(null);

  const duration = now === null ? null : getDuration(anniversary.relationshipStart, now);
  const [duduName, bubuName] = anniversary.coupleNames;
  const cakeHeading = {
    whole: `Come on, ${bubuName}, let's cut our cake!`,
    countdown: `Make a wish, ${bubuName}.`,
    blow: `Blow the candle, ${bubuName}!`,
    cut: `Your first slice is ready, ${bubuName}.`,
    shared: `One sweet bite for my ${bubuName}.`,
  }[cakeStage];
  const cakeMessage = {
    whole: "One little cake for one beautiful year of us.",
    countdown: `Get ready to blow when the count reaches one, ${bubuName}.`,
    blow: `One! Blow the candle and make a wish, ${bubuName}.`,
    cut: `Your first slice is ready. Have it, my love, ${bubuName}.`,
    shared: `The first bite is yours, my ${bubuName}. ♡`,
  }[cakeStage];
  const cakeButtonLabel = {
    whole: "Cut our cake",
    countdown: "Blow at one…",
    blow: "Blow the candle",
    cut: "Have your first slice",
    shared: "Celebrate again",
  }[cakeStage];

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setGalleryPhotos(shuffleItems(anniversary.gallery));
    setReels(shuffleItems(anniversary.reels));
  }, []);

  useEffect(() => {
    if (cakeStage !== "countdown" || cakeCountdown === null) return;
    const timer = window.setTimeout(() => {
      if (cakeCountdown === 1) {
        setCakeStage("blow");
      } else {
        setCakeCountdown(cakeCountdown - 1);
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [cakeStage, cakeCountdown]);

  useEffect(() => {
    if (selectedPhoto === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedPhoto(null);
      if (event.key === "ArrowRight") {
        setSelectedPhoto((current) => current === null ? null : (current + 1) % galleryPhotos.length);
      }
      if (event.key === "ArrowLeft") {
        setSelectedPhoto((current) => current === null ? null : (current - 1 + galleryPhotos.length) % galleryPhotos.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedPhoto, galleryPhotos.length]);

  useEffect(() => {
    if (!letterOpen) return;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLetterOpen(false);
      if (event.key === "Tab") {
        event.preventDefault();
        letterCloseRef.current?.focus();
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    letterCloseRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      letterTriggerRef.current?.focus();
    };
  }, [letterOpen]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !anniversary.backgroundMusic) return;
    void audio.play().catch(() => {
      setMusicError("Automatic playback was blocked by your browser. Tap play to start the song.");
    });
  }, []);

  useEffect(() => {
    reelVideosRef.current.forEach((video) => {
      if (video) video.volume = reelsVolume;
    });
  }, [reelsVolume]);

  async function submitWish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setWishError("");
    setWishSuccess("");
    setWishEmailNotice("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: bubuName, message: wishMessage }),
      });
      const result = await response.json() as { error?: string; emailSent?: boolean; emailError?: string };
      if (!response.ok) {
        setWishError(result.error ?? "Your wish could not be saved. Please try again.");
        return;
      }
      setWishSuccess(`Your little message is now a part of our story. I love you, ${bubuName}!`);
      if (!result.emailSent) {
        setWishEmailNotice(result.emailError ?? "Your message was saved, but the notification email could not be sent.");
      }
      setWishMessage("");
    } catch {
      setWishError("We couldn’t reach the wish book. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleMusic() {
    const audio = audioRef.current;
    if (!audio || !anniversary.backgroundMusic) return;
    setMusicError("");
    if (audio.paused) {
      try {
        await audio.play();
        setPlaying(true);
      } catch {
        setMusicError("Music could not be played. Check the audio file path and try again.");
      }
    } else {
      audio.pause();
      setPlaying(false);
    }
  }

  async function toggleReelPlayback(index: number) {
    const video = reelVideosRef.current[index];
    if (!video) return;
    if (!video.paused) {
      video.pause();
      return;
    }
    setReelError(null);
    try {
      await video.play();
    } catch {
      setReelError(index);
    }
  }

  function handleCakeAction() {
    if (cakeStage === "whole") {
      setCakeCountdown(3);
      setCakeStage("countdown");
    } else if (cakeStage === "blow") {
      setCakeCountdown(null);
      setCakeStage("cut");
    } else if (cakeStage === "cut") {
      setCakeStage("shared");
    } else if (cakeStage === "shared") {
      setCakeStage("whole");
    }
  }

  const activePhoto = selectedPhoto === null ? null : galleryPhotos[selectedPhoto];

  return (
    <main className="anniversary-site">
      <section className="story-hero" id="home">
        <Image
          className="hero-painting"
          src={anniversary.heroIllustration}
          alt=""
          fill
          priority
          sizes="100vw"
        />
        <div className="hero-shade" aria-hidden="true" />
        <span className="hero-cloud cloud-one" aria-hidden="true" />
        <span className="hero-cloud cloud-two" aria-hidden="true" />
        <header className="story-header">
          <a className="story-mark" href="#home" aria-label="Our anniversary story home">
            <Heart size={20} fill="currentColor" strokeWidth={1.2} />
            <span>our little story</span>
          </a>
          <button
            className="story-menu-button"
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <nav className={menuOpen ? "story-nav is-open" : "story-nav"} aria-label="Main navigation">
            <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
            <a href="#gallery" onClick={() => setMenuOpen(false)}>Gallery</a>
            <a href="#reels" onClick={() => setMenuOpen(false)}>Reels</a>
            <a href="#wish" onClick={() => setMenuOpen(false)}>For {duduName}</a>
          </nav>
        </header>
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <span className="hero-kicker">A little surprise from {duduName} to his {bubuName}</span>
          <h1>Happy 1st<br /><em>Anniversary, {bubuName}! ♡</em></h1>
          <p>One whole year of loving you, annoying you, laughing with you, and making memories together. If I could do it all over again, I&apos;d still choose you.</p>
          <a className="wish-link" href="#journey">Explore our little story <Heart size={15} /></a>
        </motion.div>
        <a className="hero-down" href="#journey" aria-label="Explore our journey"><ArrowDown size={17} /></a>
        <button className="hero-secret" type="button" aria-label="Reveal a hidden message" onClick={() => setSurpriseOpen((open) => !open)}>
          <span aria-hidden="true">🤫</span>
        </button>
        <AnimatePresence>
          {surpriseOpen && (
            <motion.div
              className="surprise-note"
              role="status"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
            >
              <button type="button" aria-label="Close surprise message" onClick={() => setSurpriseOpen(false)}><X size={15} /></button>
              <span>a little secret</span>
              <p>{anniversary.surpriseMessage}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <section className={`duration-section ${cakeStage === "whole" ? "" : "is-cake-focus"}`} aria-label="Our anniversary celebration">
        <div className="duration-copy">
          <div className="section-label"><span /> ONE YEAR, A MILLION LITTLE MOMENTS <span /></div>
          <h2>Every second,<br /><em>still my favorite.</em></h2>
          <div className="duration-grid" aria-live="off">
            {[
              ["Days", duration?.days ?? "—"],
              ["Hours", duration?.hours ?? "—"],
              ["Minutes", duration?.minutes ?? "—"],
              ["Seconds", duration?.seconds ?? "—"],
            ].map(([label, value]) => (
              <div className="duration-unit" key={label}>
                <strong>{String(value).padStart(2, "0")}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
          <p className="duration-caption">one year down, all our tomorrows to go ♡</p>
        </div>
        <div className="cake-panel">
          <span className="cake-kicker">A little celebration for us</span>
          <h3>{cakeHeading}</h3>
          <AnimatePresence mode="wait">
            {(cakeStage === "countdown" || cakeStage === "blow") && cakeCountdown !== null && (
              <motion.span
                className="cake-countdown"
                key={cakeCountdown}
                aria-live="polite"
                initial={{ opacity: 0, y: 8, scale: 0.7 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 1.2 }}
                transition={{ duration: 0.3 }}
              >
                {cakeCountdown}
              </motion.span>
            )}
          </AnimatePresence>
          <div className={`cake-art ${cakeStage === "countdown" || cakeStage === "blow" ? "is-burning" : ""} ${cakeStage === "cut" || cakeStage === "shared" ? "is-extinguished" : ""}`} aria-hidden="true">
            <svg viewBox="0 0 480 330" role="presentation">
              <ellipse cx="240" cy="281" rx="181" ry="28" fill="#e9d8c8" />
              <ellipse cx="240" cy="273" rx="181" ry="28" fill="#fffaf2" stroke="#e4d3c3" strokeWidth="2" />
              <path d="M82 204c0-20 71-36 158-36s158 16 158 36v43c0 21-71 38-158 38S82 268 82 247z" fill="#d99091" />
              <ellipse cx="240" cy="204" rx="158" ry="36" fill="#f8e6d9" />
              <path d="M84 205c12 7 11 22 22 22 10 0 9-17 19-17 11 0 8 20 20 20 11 0 10-17 22-17 11 0 9 19 21 19 12 0 9-18 20-18 12 0 10 20 23 20 11 0 10-18 21-18 12 0 10 19 22 19 11 0 10-18 22-18 11 0 10 19 22 19 11 0 10-17 20-17 11 0 10 18 20 18 11 0 12-13 22-18v28c0 21-71 38-158 38S82 268 82 247z" fill="#f8e6d9" />
              <path d="M136 137c0-16 46-29 104-29s104 13 104 29v48c0 17-46 31-104 31s-104-14-104-31z" fill="#e8aaa5" />
              <ellipse cx="240" cy="137" rx="104" ry="29" fill="#fff3e7" />
              <path d="M137 138c9 5 8 16 17 16 8 0 8-12 16-12 9 0 7 14 16 14s8-13 17-13 8 14 17 14 8-13 17-13 8 14 17 14 8-13 17-13 8 14 17 14 8-13 17-13 8 13 17 13 9-10 17-14v28c0 17-46 31-104 31s-104-14-104-31z" fill="#fff3e7" />
              <path d="M322 207l67 13-15 45-57-14z" className={cakeStage === "cut" || cakeStage === "shared" ? "cake-cut-gap is-visible" : "cake-cut-gap"} />
              <motion.g
                className="cake-slice"
                initial={false}
                animate={{
                  x: cakeStage === "cut" ? 38 : cakeStage === "shared" ? 82 : 0,
                  y: cakeStage === "cut" ? -8 : cakeStage === "shared" ? 31 : 0,
                  scale: cakeStage === "cut" ? 1.55 : cakeStage === "shared" ? 0.7 : 1,
                  opacity: cakeStage === "cut" ? 1 : cakeStage === "shared" ? 0.25 : 0,
                }}
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
                transition={{ duration: 0.65, ease: [0.2, 0.7, 0.2, 1] }}
              >
                <path d="M322 207l67 13-15 45-57-14z" fill="#d99091" />
                <path d="M322 207l67 13-6 10-65-13z" fill="#fff3e7" />
                <path d="M322 228l60 12-4 9-59-13z" fill="#fff3e7" />
                <path d="M365 195c-8-10 4-21 12-12 8-9 20 2 12 12l-12 12z" fill="#c7777d" />
                <path d="M377 190c-2-9-10-10-14-5" fill="none" stroke="#7b9b75" strokeWidth="3" strokeLinecap="round" />
              </motion.g>
              <rect x="234" y="61" width="12" height="58" rx="5" fill="#fff7ec" />
              <path d="M235 76h10m-10 13h10m-10 13h10" stroke="#d88f91" strokeWidth="3" strokeLinecap="round" />
              <path className="cake-wick" d="M240 58v7" stroke="#80665a" strokeWidth="2" strokeLinecap="round" />
              <path className="cake-flame" d="M240 57c-14-13-1-26 0-35 2 9 15 21 0 35z" fill="#f4bd6f" />
              <path className="cake-inner-flame" d="M240 54c-6-7-1-12 0-17 2 6 6 11 0 17z" fill="#fff1bc" />
              <path className="cake-smoke" d="M241 56c-8-7 7-10 0-17 8-7-5-10 1-17" fill="none" stroke="#b9a59a" strokeWidth="3" strokeLinecap="round" />
              <circle cx="185" cy="183" r="4" fill="#d58d91" />
              <circle cx="208" cy="190" r="4" fill="#d58d91" />
              <circle cx="232" cy="184" r="4" fill="#d58d91" />
              <circle cx="257" cy="191" r="4" fill="#d58d91" />
              <circle cx="281" cy="183" r="4" fill="#d58d91" />
              <path d="M154 247c11-10 22-10 33 0m102 0c11-10 22-10 33 0" fill="none" stroke="#fff0e4" strokeWidth="4" strokeLinecap="round" />
            </svg>
            <AnimatePresence>
              {cakeStage === "shared" && (
                <motion.div className="cake-hearts" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {Array.from({ length: 6 }, (_, index) => (
                    <motion.span
                      key={index}
                      initial={{ opacity: 0, y: 8, scale: 0.6 }}
                      animate={{ opacity: [0, 1, 0], y: -76 - (index % 3) * 18, x: (index - 2.5) * 17, scale: 1 }}
                      transition={{ duration: 1.5, delay: index * 0.08 }}
                    >
                      <Heart size={14} fill="currentColor" />
                    </motion.span>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button
            className="cake-action"
            type="button"
            onClick={handleCakeAction}
            disabled={cakeStage === "countdown"}
            aria-label={cakeButtonLabel}
            aria-describedby="cake-message"
          >
            {cakeStage === "shared" && <Heart size={15} fill="currentColor" />}
            {cakeButtonLabel}
          </button>
          <p className="cake-message" id="cake-message" role="status" aria-live="polite">{cakeMessage}</p>
        </div>
      </section>

      <section className="journey-section" id="journey">
        <div className="section-intro">
          <span className="section-label"><span /> OUR LITTLE TIMELINE</span>
          <h2>From the first hello<br />to <em>all the tomorrows.</em></h2>
          <p>Six little chapters that made one very lovely first year.</p>
        </div>
        <div className="timeline">
          {anniversary.milestones.map((milestone, index) => (
            <motion.article
              className={`timeline-item ${index % 2 ? "timeline-reverse" : ""}`}
              key={`${milestone.title}-${milestone.date}`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{ duration: 0.55 }}
            >
              <div className="timeline-art">
                <Image
                  src={milestone.image}
                  alt=""
                  width={milestone.width}
                  height={milestone.height}
                  sizes="(max-width: 700px) 82vw, 27vw"
                />
                <span className="timeline-number">0{index + 1}</span>
              </div>
              <div className="timeline-copy">
                <span className="timeline-date">{milestone.date}</span>
                <h3>{milestone.title}</h3>
                <p>{milestone.note}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="gallery-section" id="gallery">
        <div className="section-intro gallery-intro">
          <span className="section-label"><span /> LITTLE MOMENTS, KEPT CLOSE</span>
          <h2>A pocketful of<br /><em>favorite days.</em></h2>
          <p>Little moments, gathered close like keepsakes.</p>
        </div>
        <div className="scrapbook-grid" aria-busy={galleryPhotos.length === 0}>
          {galleryPhotos.map((photo, index) => (
            <motion.button
              className="polaroid"
              key={photo.image}
              type="button"
              style={{ "--photo-rotation": `${[-1.4, 1.2, -0.8, 1.6][index % 4]}deg` } as React.CSSProperties}
              onClick={() => setSelectedPhoto(index)}
              aria-label={`Open anniversary photo ${index + 1}`}
              whileHover={{ y: -7, rotate: 0 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="photo-tape" aria-hidden="true" />
              <span className="photo-frame">
                <Image
                  src={photo.image}
                  alt={`Anniversary memory ${index + 1}`}
                  width={photo.width}
                  height={photo.height}
                  sizes="(max-width: 600px) 44vw, (max-width: 900px) 29vw, 18vw"
                />
              </span>
            </motion.button>
          ))}
        </div>
      </section>

      <section className="reels-section" id="reels">
        <div className="section-intro reels-intro">
          <span className="section-label"><span /> LITTLE MOMENTS, IN MOTION</span>
          <h2>Our story,<br /><em>on replay.</em></h2>
          <p>A few favorite moments we can come back to whenever we miss them.</p>
        </div>
        <div className="reels-audio-controls" aria-label="Reel sound controls">
          <button
            className="reels-mute-button"
            type="button"
            aria-pressed={!reelsMuted}
            onClick={() => setReelsMuted((muted) => !muted)}
          >
            {reelsMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
            {reelsMuted ? "Turn sound on" : "Mute videos"}
          </button>
          <label className="reels-volume-control">
            <Volume2 size={16} aria-hidden="true" />
            <span>Volume</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={reelsVolume}
              aria-label="Video volume"
              aria-valuetext={`${Math.round(reelsVolume * 100)} percent`}
              onChange={(event) => setReelsVolume(Number(event.target.value))}
            />
          </label>
        </div>
        <div className="reels-track" role="list" aria-label="Anniversary video reels">
          {reels.map((reel, index) => (
            <motion.article
              className="reel-card"
              key={reel.src}
              role="listitem"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: (index % 4) * 0.06 }}
            >
              <div className="reel-video-frame">
                <video
                  ref={(video) => { reelVideosRef.current[index] = video; }}
                  className="reel-video"
                  src={reel.src}
                  poster={reel.poster}
                  aria-label={`Anniversary video ${index + 1}`}
                  muted={reelsMuted}
                  loop
                  playsInline
                  controls
                  preload="none"
                  onPlay={() => {
                    setReelError(null);
                    reelVideosRef.current.forEach((otherVideo, otherIndex) => {
                      if (otherIndex !== index) otherVideo?.pause();
                    });
                    setActiveReel(index);
                  }}
                  onPause={() => setActiveReel((active) => active === index ? null : active)}
                  onError={() => setReelError(index)}
                />
                {activeReel !== index && (
                  <button
                    className="reel-play-button"
                    type="button"
                    aria-label={`Play reel ${index + 1}`}
                    onClick={() => void toggleReelPlayback(index)}
                  >
                    <Play size={21} fill="currentColor" />
                  </button>
                )}
                <span className="reel-index">MEMORY {String(index + 1).padStart(2, "0")}</span>
                {reelError === index && <span className="reel-error" role="alert">This video couldn’t play. Tap to try again.</span>}
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="letter-section" id="letter">
        <div className="letter-intro">
          <span className="section-label"><span /> SOMETHING FROM THE HEART</span>
          <h2>To my favorite human,<br /><em>{bubuName}.</em></h2>
          <p>A little letter from your {duduName}, with all the love in the world.</p>
        </div>
        <div className={`envelope-wrap ${letterOpen ? "is-open" : ""}`}>
          <button
            ref={letterTriggerRef}
            className="envelope"
            type="button"
            aria-expanded={letterOpen}
            aria-controls="love-letter-dialog"
            onClick={() => setLetterOpen(true)}
            aria-label="Open the love letter"
          >
            <span className="envelope-paper"><Heart size={19} fill="currentColor" /></span>
            <span className="envelope-flap" />
            <span className="envelope-front" />
            <span className="envelope-seal"><Heart size={16} fill="currentColor" /></span>
          </button>
          <span className="envelope-caption">{letterOpen ? "with all my love" : "tap to open"}</span>
          <AnimatePresence>
            {letterOpen && (
              <motion.div
                className="letter-modal-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                onClick={(event) => {
                  if (event.target === event.currentTarget) setLetterOpen(false);
                }}
              >
                <motion.article
                  id="love-letter-dialog"
                  className="love-letter"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="love-letter-title"
                  initial={{ opacity: 0, y: 24, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.98 }}
                  transition={{ duration: 0.35 }}
                >
                  <button ref={letterCloseRef} type="button" aria-label="Close letter" onClick={() => setLetterOpen(false)}><X size={17} /></button>
                  <span id="love-letter-title">To my favorite human, {bubuName}.</span>
                  {anniversary.loveLetter.split("\n\n").map((paragraph, index) => (
                    <p key={`${index}-${paragraph.slice(0, 12)}`}>{paragraph}</p>
                  ))}
                </motion.article>
                <motion.div className="letter-hearts" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Heart /><Heart /><Heart />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <section className="wish-section" id="wish">
        <div className="wish-inner">
          <div className="wish-intro">
            <span className="section-label"><span /> JUST BETWEEN {bubuName.toUpperCase()} &amp; {duduName.toUpperCase()}</span>
            <h2>One thing you want<br /><em>to say to me…</em></h2>
            <p>{bubuName}, if you could tell your {duduName} just one thing right now, what would it be? I promise to keep it close to my heart. ♡</p>
          </div>
          <div className="wish-form-wrap">
            <form className="wish-form" onSubmit={submitWish}>
              <label htmlFor="wish-message">Your message to {duduName}</label>
              <textarea id="wish-message" name="message" rows={5} maxLength={500} required value={wishMessage} onChange={(event) => setWishMessage(event.target.value)} placeholder={`Dear ${duduName}…`} />
              <div className="wish-form-bottom">
                <span>{wishMessage.length}/500</span>
                <button type="submit" disabled={submitting}>{submitting ? "Sending…" : `Send to ${duduName} ♡`} <ArrowRight size={16} /></button>
              </div>
              {wishError && <p className="form-message form-error" role="alert">{wishError}</p>}
              {wishEmailNotice && <p className="form-message form-error" role="alert">{wishEmailNotice}</p>}
              <AnimatePresence>
                {wishSuccess && (
                  <motion.div className="wish-success-wrap" role="status" aria-live="polite" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 5 }}>
                    <p className="form-message form-success"><Heart size={17} fill="currentColor" /> {wishSuccess}</p>
                    <div className="wish-success-hearts" aria-hidden="true">
                      {Array.from({ length: 5 }, (_, index) => (
                        <motion.span
                          key={index}
                          initial={{ opacity: 0, y: 10, scale: 0.6 }}
                          animate={{ opacity: [0, 1, 0], y: -34 - (index % 2) * 13, scale: [0.6, 1, 0.85] }}
                          transition={{ duration: 1.35, delay: index * 0.1, ease: "easeOut" }}
                          style={{ left: `${8 + index * 19}%` }}
                        >
                          <Heart size={13 + (index % 2) * 4} fill="currentColor" />
                        </motion.span>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>
        </div>
      </section>

      <footer className="story-footer">
        <a className="story-mark footer-brand" href="#home"><Heart size={18} fill="currentColor" /> <span>our little story ♡</span></a>
        <span className="footer-message">Made with all my love, exclusively for my {bubuName}.</span>
        <span className="footer-signoff">Forever yours,<br />{duduName}.</span>
      </footer>

      <div className={playing ? "music-player is-playing" : "music-player"}>
        {anniversary.backgroundMusic && (
          <audio
            ref={audioRef}
            src={anniversary.backgroundMusic}
            loop
            preload="none"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
        )}
        <span className="music-disc"><AudioLines size={17} /></span>
        <div className="music-track" aria-hidden="true">
          <span className="music-track-title">{anniversary.musicTitle}</span>
          <span className="music-track-artist">{anniversary.musicArtist}</span>
        </div>
        <button
          type="button"
          onClick={toggleMusic}
          disabled={!anniversary.backgroundMusic}
          aria-label={`${playing ? "Pause" : "Play"} ${anniversary.musicTitle} by ${anniversary.musicArtist}`}
          title={`${anniversary.musicTitle} by ${anniversary.musicArtist}`}
        >
          {playing ? <Pause size={15} /> : <Play size={15} />}
        </button>
        <Music2 size={14} className="music-note" />
        <label className="volume-control" aria-label="Music volume">
          <Volume2 size={15} />
          <input type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => setVolume(Number(event.target.value))} disabled={!anniversary.backgroundMusic} />
        </label>
        {musicError && <span className="music-error" role="status">{musicError}</span>}
      </div>

      <AnimatePresence>
        {activePhoto && selectedPhoto !== null && (
          <motion.div
            className="photo-viewer"
            role="dialog"
            aria-modal="true"
            aria-label={`Anniversary photo ${selectedPhoto + 1}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPhoto(null)}
          >
            <button className="viewer-close" type="button" onClick={() => setSelectedPhoto(null)} aria-label="Close photograph viewer"><X size={22} /></button>
            <button className="viewer-arrow viewer-prev" type="button" onClick={(event) => { event.stopPropagation(); setSelectedPhoto((selectedPhoto - 1 + galleryPhotos.length) % galleryPhotos.length); }} aria-label="Previous photograph"><ChevronLeft size={25} /></button>
            <figure onClick={(event) => event.stopPropagation()}>
              <Image src={activePhoto.image} alt={`Anniversary memory ${selectedPhoto + 1}`} width={activePhoto.width} height={activePhoto.height} sizes="(max-width: 700px) 78vw, 70vw" />
            </figure>
            <button className="viewer-arrow viewer-next" type="button" onClick={(event) => { event.stopPropagation(); setSelectedPhoto((selectedPhoto + 1) % galleryPhotos.length); }} aria-label="Next photograph"><ChevronRight size={25} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      <a className="back-top" href="#home" aria-label="Back to top"><ArrowLeft size={16} /></a>
    </main>
  );
}

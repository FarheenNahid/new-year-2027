import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Volume2,
  VolumeX,
  Sparkles,
  Heart,
  MailOpen,
  RotateCcw,
} from "lucide-react";
import "./style.css";

const TARGET = new Date('2027-01-01T00:00:00+05:30').getTime(); //Date.now() + 10000; //
const pad = (n) => String(n).padStart(2, "0");
function getTimeLeft() {
  const diff = Math.max(0, TARGET - Date.now());
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor(diff / 3600000) % 24,
    minutes: Math.floor(diff / 60000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
    done: diff === 0,
  };
}

function Fireworks({ active }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let w,
      h,
      raf,
      last = 0,
      bursts = [],
      stars = [];
    const resize = () => {
      w = canvas.width = window.innerWidth * devicePixelRatio;
      h = canvas.height = window.innerHeight * devicePixelRatio;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      w = window.innerWidth;
      h = window.innerHeight;
      stars = Array.from({ length: 90 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.5 + 0.3,
        a: Math.random(),
        s: Math.random() * 0.012 + 0.003,
      }));
    };
    const burst = () => {
      const x = w * (0.12 + Math.random() * 0.76),
        y = h * (0.12 + Math.random() * 0.48),
        hue = [42, 190, 270, 330][Math.floor(Math.random() * 4)];
      const count = 48 + Math.random() * 35;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count,
          speed = 1.1 + Math.random() * 3.2;
        bursts.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.008 + Math.random() * 0.009,
          hue,
          r: 1 + Math.random() * 2,
        });
      }
    };
    resize();
    window.addEventListener("resize", resize);
    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      stars.forEach((s) => {
        s.a += s.s;
        ctx.globalAlpha = 0.25 + (0.55 * (Math.sin(s.a) + 1)) / 2;
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      if (active && t - last > (getTimeLeft().done ? 430 : 1500)) {
        burst();
        last = t;
      }
      bursts = bursts.filter((p) => p.life > 0);
      bursts.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.012;
        p.vx *= 0.992;
        p.life -= p.decay;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = `hsl(${p.hue} 100% 70%)`;
        ctx.shadowBlur = 12;
        ctx.shadowColor = ctx.fillStyle;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [active]);
  return <canvas className="fireworks" ref={canvasRef} aria-hidden="true" />;
}

function useCelebrationMusic() {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const toggle = () => {
    if (playing) {
      audioRef.current?.close();
      audioRef.current = null;
      setPlaying(false);
      return;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ac = new AudioContext();
    audioRef.current = ac;
    setPlaying(true);
    const master = ac.createGain();
    master.gain.value = 0.055;
    master.connect(ac.destination);
    // Original, gentle bell-like arpeggio generated in the browser; no music file required.
    const notes = [
      523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 523.25,
      659.25, 783.99, 1046.5,
    ];
    let step = 0;
    const play = () => {
      if (ac.state === "closed") return;
      const now = ac.currentTime;
      const osc = ac.createOscillator(),
        gain = ac.createGain();
      osc.type = "sine";
      osc.frequency.value = notes[step % notes.length];
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.7, now + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 0.9);
      step++;
    };
    play();
    const id = window.setInterval(play, 520);
    ac.onstatechange = () => {
      if (ac.state === "closed") {
        clearInterval(id);
        setPlaying(false);
      }
    };
  };
  useEffect(() => () => audioRef.current?.close(), []);
  return { playing, toggle };
}

function App() {
  const [time, setTime] = useState(getTimeLeft);
  const [opened, setOpened] = useState(false);
  const [burstNow, setBurstNow] = useState(false);
  const { playing, toggle } = useCelebrationMusic();
  useEffect(() => {
    const id = setInterval(() => setTime(getTimeLeft()), 250);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (time.done) {
      setBurstNow(true);
    }
  }, [time.done]);
  const surprise = () => {
    setOpened(true);
    setBurstNow(true);
    window.setTimeout(
      () =>
        document
          .querySelector(".letter-section")
          ?.scrollIntoView({ behavior: "smooth", block: "start" }),
      120,
    );
  };
  return (
    <main className="page">
      <div className="aurora" />
      <Fireworks active={burstNow} />
      <nav className="topbar">
        <a className="brand" href="#top">
          <span className="brand-mark">✳</span> A LITTLE MAGIC
        </a>
        <button
          className="sound"
          onClick={toggle}
          aria-label={playing ? "Turn music off" : "Turn music on"}
        >
          {playing ? <Volume2 size={17} /> : <VolumeX size={17} />}
          <span>{playing ? "Music on" : "Sound off"}</span>
        </button>
      </nav>
      <section
        className={`hero ${time.done ? "is-midnight" : "is-counting"}`}
        id="top"
      >
        {!time.done ? (
          <>
            <div className="eyebrow">
              <span className="eyebrow-line" /> A NEW CHAPTER IS WAITING{" "}
              <span className="eyebrow-line" />
            </div>
            <div className="year-wrap">
              <div className="year-glow" />
              <h1>
                20<span>27</span>
              </h1>
              <div className="year-caption">
                A FRESH BEGINNING. <b>ENDLESS POSSIBILITIES.</b>
              </div>
            </div>
            <p className="intro">
              The final moments of one year,
              <br />
              the first heartbeat of something wonderful.
            </p>
            <div className="countdown-heading">
              <span className="live-dot" />
              COUNTING DOWN TO THE MAGIC
            </div>
            <div className="countdown" aria-label="Countdown to New Year">
              {[
                ["days", "DAYS"],
                ["hours", "HOURS"],
                ["minutes", "MINUTES"],
                ["seconds", "SECONDS"],
              ].map(([key, label]) => (
                <div className="time-unit" key={key}>
                  <div className="time-number">{pad(time[key])}</div>
                  <div className="time-label">{label}</div>
                </div>
              ))}
            </div>
            <div className="date-line">
              31 DECEMBER 2026 <span>✦</span> INDIA STANDARD TIME
            </div>
            <button className="surprise-button" onClick={surprise}>
              <Sparkles size={17} />
              {opened ? "REVISIT YOUR LETTER" : "OPEN YOUR NEW YEAR SURPRISE"}
              <span className="button-arrow">↗</span>
            </button>
          </>
        ) : (
          <div
            className="midnight-celebration"
            role="status"
            aria-live="polite"
          >
            <div className="celebration-kicker">
              <span /> THE WAIT IS OVER <span />
            </div>
            <div className="celebration-title">HAPPY NEW YEAR</div>
            <div className="celebration-year">2027</div>
            <p className="celebration-message">
              Dear Farheen, may this year bring you
              <br />
              <em>more reasons to smile than you can count.</em>
            </p>
            <p className="celebration-submessage">
              May new opportunities find you, may the people around you bring
              warmth to your days, and may every little dream you carry find its
              way closer to reality.
            </p>
            <button
              className="surprise-button celebration-cta"
              onClick={surprise}
            >
              <Heart size={16} />
              OPEN A LITTLE NOTE FOR YOU<span className="button-arrow">↗</span>
            </button>
          </div>
        )}
        <div className="scroll-hint">
          <span />{" "}
          {time.done
            ? opened
              ? "YOUR LETTER IS JUST BELOW"
              : "A PERSONAL WISH AWAITS"
            : "A LITTLE SOMETHING IS WAITING BELOW"}
        </div>
      </section>
      <section className={`letter-section ${opened ? "is-open" : ""}`}>
        <div className="section-kicker">A NOTE FROM THE HEART</div>
        <div className="letter-card">
          <div className="letter-top">
            <span>✦ &nbsp; JUST FOR YOU</span>
            <Heart size={17} />
          </div>
          <div className="letter-content">
            <div className="envelope-icon">
              <MailOpen size={27} />
            </div>
            <p className="dear">Dear Farheen Nahid,</p>
            <h2>
              May this year
              <br />
              be <em>beautifully yours.</em>
            </h2>
            <p className="letter-copy">
              I hope 2027 gives you the kind of happiness that feels effortless,
              the kind of peace that settles softly in your heart, and the
              courage to follow every dream that matters to you.
            </p>
            <p className="letter-copy">
              When life feels busy, may you still find time for the little
              things that make you smile. When a day feels difficult, may you
              remember how much strength you carry. And when something wonderful
              happens, may you have someone beside you to celebrate it.
            </p>
            <p className="wish">
              You deserve a year full of beautiful surprises, sincere
              connections, and memories that make your heart feel at home.
            </p>
            <div className="signature">
              With warmest wishes <span>♡</span>
            </div>
            <div className="letter-year">
              HAPPY NEW YEAR <b>2027</b>
            </div>
          </div>
        </div>
        <div className="bottom-note">
          HERE'S TO EVERYTHING WONDERFUL THAT'S YET TO COME <span>✧</span>
        </div>
      </section>
      <footer>
        <span>
          MADE WITH <Heart size={12} fill="currentColor" /> AND A LITTLE MAGIC
        </span>
        <span>WELCOME, 2027 ✦</span>
      </footer>
      <button
        className="replay"
        onClick={() => {
          setOpened(false);
          setBurstNow(false);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        title="Replay the surprise"
      >
        <RotateCcw size={15} />
      </button>
    </main>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

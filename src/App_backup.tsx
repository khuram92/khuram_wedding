import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Calendar,
  Clock,
  Volume2,
  VolumeX,
  Sparkles,
  Navigation,
  ChevronDown,
  RotateCcw,
  Eye,
  Disc
} from 'lucide-react';

// ============================================================================
// 1. GOOGLE FONTS & EDITORIAL PALETTE STYLES
// ============================================================================
const EditorialRoyalStyles = () => (
    <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700;900&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=Great+Vibes&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap');

    :root {
      --bg-obsidian: #08070a;
      --bg-ruby-deep: #24070e;
      --bg-ruby-rich: #3b0b16;
      --rosegold-light: #f6d5c8;
      --rosegold-mid: #dfa290;
      --rosegold-deep: #9e5b48;
      --parchment-ivory: #faf5eb;
      --parchment-warm: #f2e7d5;
      --ink-obsidian: #140c0f;
    }

    body {
      background-color: #08070a;
      color: #faf5eb;
      font-family: 'Plus Jakarta Sans', sans-serif;
      overflow-x: hidden;
      margin: 0;
      padding: 0;
      -webkit-tap-highlight-color: transparent;
    }

    .font-cinzel {
      font-family: 'Cinzel Decorative', serif;
    }

    .font-cormorant {
      font-family: 'Cormorant Garamond', serif;
    }

    .font-calligraphy {
      font-family: 'Great Vibes', cursive;
    }

    .rosegold-foil-text {
      background: linear-gradient(
        130deg,
        #9e5b48 0%,
        #f8dfd4 24%,
        #dfa290 48%,
        #fff0ea 72%,
        #8f4e3c 100%
      );
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-size: 220% auto;
      animation: rosegoldSweep 6s linear infinite;
    }

    .rosegold-foil-bg {
      background: linear-gradient(
        135deg,
        #9e5b48 0%,
        #f8dfd4 35%,
        #dfa290 65%,
        #8f4e3c 100%
      );
    }

    .obsidian-ruby-bg {
      background:
        radial-gradient(ellipse at 50% 0%, rgba(107, 20, 36, 0.42) 0%, rgba(8, 7, 10, 0) 62%),
        radial-gradient(circle at 85% 65%, rgba(158, 91, 72, 0.14) 0%, rgba(8, 7, 10, 0) 50%),
        linear-gradient(180deg, #0b080c 0%, #08070a 55%, #12060a 100%);
    }

    .parchment-sheet {
      background:
        radial-gradient(circle at 20% 15%, rgba(223, 162, 144, 0.14), transparent 45%),
        radial-gradient(circle at 85% 80%, rgba(107, 20, 36, 0.08), transparent 50%),
        linear-gradient(180deg, #fcf8f0 0%, #f7efe0 60%, #efe2cc 100%);
    }

    .mughal-lattice-bg {
      background-image:
        radial-gradient(rgba(223, 162, 144, 0.11) 1px, transparent 1px),
        radial-gradient(rgba(223, 162, 144, 0.06) 1px, transparent 1px);
      background-size: 36px 36px;
      background-position: 0 0, 18px 18px;
    }

    @keyframes rosegoldSweep {
      0% { background-position: 0% center; }
      100% { background-position: 220% center; }
    }

    @keyframes lanternSway {
      0%, 100% { transform: rotate(-3.5deg); }
      50% { transform: rotate(3.5deg); }
    }

    .animate-lantern-sway {
      transform-origin: top center;
      animation: lanternSway 5s ease-in-out infinite;
    }

    ::-webkit-scrollbar {
      width: 6px;
    }
    ::-webkit-scrollbar-track {
      background: #08070a;
    }
    ::-webkit-scrollbar-thumb {
      background: linear-gradient(#9e5b48, #f6d5c8);
      border-radius: 9999px;
    }
  `}</style>
);

// ============================================================================
// 2. RAAG BHOPALI INSTRUMENTAL AUDIO SYNTHESIZER (WEB AUDIO API)
// ============================================================================
class BhopaliWeddingAudioEngine {
  ctx: AudioContext | null = null;
  isPlaying = false;
  masterGain: GainNode | null = null;
  droneNodes: Array<{ osc: OscillatorNode; gain: GainNode }> = [];
  melodyTimeout: ReturnType<typeof setTimeout> | null = null;
  stepIndex = 0;

  ensureContext() {
    try {
      if (this.ctx) return;
      const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    } catch {
      // AudioContext unavailable in restricted browser environment
    }
  }

  startDrone() {
    if (!this.ctx || !this.masterGain || this.droneNodes.length > 0) return;
    // D3 (146.83Hz), A3 (220.00Hz), D4 (293.66Hz) warm tanpura bed
    const droneFreqs = [146.83, 220.0, 293.66];
    droneFreqs.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(380, this.ctx.currentTime);

      gain.gain.setValueAtTime(i === 0 ? 0.075 : 0.038, this.ctx.currentTime);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start();
      this.droneNodes.push({ osc, gain });
    });
  }

  playStringNote(freq: number, duration = 2.5) {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    const now = this.ctx.currentTime;

    const oscA = this.ctx.createOscillator();
    const oscB = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    oscA.type = 'triangle';
    oscB.type = 'sine';
    oscA.frequency.setValueAtTime(freq, now);
    oscB.frequency.setValueAtTime(freq * 1.0025, now);
    oscA.frequency.exponentialRampToValueAtTime(freq * 0.997, now + duration);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1650, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + duration);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.11, now + 0.035);
    env.gain.exponentialRampToValueAtTime(0.0006, now + duration);

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    oscA.start(now);
    oscB.start(now);
    oscA.stop(now + duration + 0.05);
    oscB.stop(now + duration + 0.05);
  }

  playGateChime() {
    try {
      this.ensureContext();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      // Pentatonic Raag Bhopali ascending shimmer (D, E, F#, A, B, D5)
      const notes = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33];
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          if (!this.ctx) return;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.085, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0005, now + 1.5);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 1.55);
        }, idx * 115);
      });
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  start() {
    try {
      this.ensureContext();
      if (!this.ctx || !this.masterGain) return;
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (this.isPlaying) return;
      this.isPlaying = true;

      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.65, this.ctx.currentTime + 1.1);

      this.startDrone();

      // Raag Bhopali scale notes (Sa, Re, Ga, Pa, Dha, Sa')
      const bhopaliNotes = [
        293.66, // D4 (Sa)
        329.63, // E4 (Re)
        369.99, // F#4 (Ga)
        440.0,  // A4 (Pa)
        493.88, // B4 (Dha)
        587.33, // D5 (Sa')
        659.25, // E5 (Re')
        739.99  // F#5 (Ga')
      ];
      const motif = [0, 1, 2, 4, 5, 4, 2, 1, 0, 2, 3, 5, 7, 5, 4, 3];

      const scheduleStep = () => {
        if (!this.isPlaying) return;
        const note = bhopaliNotes[motif[this.stepIndex % motif.length]];
        this.playStringNote(note, 2.7);
        this.stepIndex += 1;
        const delay = this.stepIndex % 4 === 0 ? 1180 : 700;
        this.melodyTimeout = setTimeout(scheduleStep, delay);
      };

      scheduleStep();
    } catch {
      // Ignore audio errors
    }
  }

  stop() {
    this.isPlaying = false;
    if (this.melodyTimeout) {
      clearTimeout(this.melodyTimeout);
      this.melodyTimeout = null;
    }
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.5);
    }
  }
}

const bhopaliAudio = new BhopaliWeddingAudioEngine();

// ============================================================================
// 3. CUSTOM EDITORIAL SVG MOTIFS (MEHRAB ARCH, CORNER FLORALS, LANTERNS)
// ============================================================================
const MehrabArchFrameSVG = ({ className = '', strokeColor = '#dfa290' }) => (
    <svg
        viewBox="0 0 420 560"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`pointer-events-none select-none ${className}`}
        preserveAspectRatio="none"
    >
      {/* Pointed Mughal Mehrab Arch */}
      <path
          d="M22 544 V210 C22 142 68 102 118 82 C158 66 188 42 210 16 C232 42 262 66 302 82 C352 102 398 142 398 210 V544 H22 Z"
          stroke={strokeColor}
          strokeWidth="2"
          strokeOpacity="0.8"
      />
      <path
          d="M35 531 V214 C35 152 76 116 122 98 C160 83 189 60 210 36 C231 60 260 83 298 98 C344 116 385 152 385 214 V531 H35 Z"
          stroke={strokeColor}
          strokeWidth="1"
          strokeDasharray="4 4"
          strokeOpacity="0.5"
      />
      <circle cx="210" cy="12" r="4" fill={strokeColor} />
      <path d="M201 23 L210 9 L219 23" stroke={strokeColor} strokeWidth="1.5" />
    </svg>
);

const RosegoldCornerFiligree = ({
                                  className = '',
                                  flipX = false,
                                  flipY = false
                                }: {
  className?: string;
  flipX?: boolean;
  flipY?: boolean;
}) => (
    <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`pointer-events-none select-none ${className}`}
        style={{
          transform: `${flipX ? 'scaleX(-1)' : ''} ${flipY ? 'scaleY(-1)' : ''}`
        }}
    >
      <defs>
        <linearGradient id="rgFiligree" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff0ea" />
          <stop offset="0.5" stopColor="#dfa290" />
          <stop offset="1" stopColor="#9e5b48" />
        </linearGradient>
      </defs>
      <path d="M10 110 C10 54 38 24 110 10" stroke="url(#rgFiligree)" strokeWidth="2" strokeLinecap="round" />
      <path d="M20 110 C22 66 48 40 110 22" stroke="url(#rgFiligree)" strokeWidth="1" strokeDasharray="3 3" />
      <g transform="translate(28, 28)">
        <circle cx="0" cy="0" r="5.5" fill="#dfa290" />
        <ellipse cx="0" cy="-11" rx="4" ry="8.5" fill="#f6d5c8" fillOpacity="0.85" />
        <ellipse cx="0" cy="11" rx="4" ry="8.5" fill="#f6d5c8" fillOpacity="0.85" />
        <ellipse cx="-11" cy="0" rx="8.5" ry="4" fill="#f6d5c8" fillOpacity="0.85" />
        <ellipse cx="11" cy="0" rx="8.5" ry="4" fill="#f6d5c8" fillOpacity="0.85" />
      </g>
    </svg>
);

const MarigoldFestiveGarland = ({ className = '' }) => (
    <svg viewBox="0 0 320 68" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path
          d="M12 10 Q 85 52, 160 20 Q 235 52, 308 10"
          stroke="#15803d"
          strokeWidth="2.5"
          fill="none"
      />
      {[
        { x: 26, y: 18, c: '#f59e0b', r: 10 },
        { x: 56, y: 31, c: '#ea580c', r: 11 },
        { x: 86, y: 36, c: '#fbbf24', r: 12 },
        { x: 116, y: 31, c: '#f97316', r: 11 },
        { x: 142, y: 24, c: '#f59e0b', r: 10 },
        { x: 160, y: 20, c: '#b91c1c', r: 12 },
        { x: 178, y: 24, c: '#f59e0b', r: 10 },
        { x: 204, y: 31, c: '#f97316', r: 11 },
        { x: 234, y: 36, c: '#fbbf24', r: 12 },
        { x: 264, y: 31, c: '#ea580c', r: 11 },
        { x: 294, y: 18, c: '#f59e0b', r: 10 }
      ].map((b, i) => (
          <g key={i} transform={`translate(${b.x}, ${b.y})`}>
            <circle r={b.r} fill={b.c} />
            <circle r={b.r * 0.72} fill="#fef08a" fillOpacity="0.45" stroke="#92400e" strokeWidth="1" strokeDasharray="2 2" />
            <circle r={b.r * 0.34} fill="#7c2d12" />
            {i % 2 === 1 && (
                <path d={`M0 ${b.r} Q -4 ${b.r + 12} 0 ${b.r + 17} Q 4 ${b.r + 12} 0 ${b.r}`} fill="#166534" />
            )}
          </g>
      ))}
    </svg>
);

// Mehndi Asymmetric Scalloped Pavilion & Forest Jade Leaf Accent
const MehndiPavilionFrameSVG = ({ className = '' }) => (
    <svg
        viewBox="0 0 420 560"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`pointer-events-none select-none ${className}`}
        preserveAspectRatio="none"
    >
      <path
          d="M18 544 V228 C18 164 58 130 98 110 C132 94 156 54 205 26 C258 46 296 92 336 112 C372 130 402 162 402 222 V544 H18 Z"
          stroke="#fbbf24"
          strokeWidth="2.2"
          strokeOpacity="0.82"
      />
      <path
          d="M30 532 V232 C30 174 66 142 104 124 C138 108 162 70 205 44 C250 64 286 106 324 126 C358 144 390 172 390 226 V532 H30 Z"
          stroke="#34d399"
          strokeWidth="1.2"
          strokeDasharray="6 4"
          strokeOpacity="0.55"
      />
      <path d="M185 28 L205 8 L225 28" stroke="#fbbf24" strokeWidth="2" />
      <circle cx="205" cy="14" r="4" fill="#fde68a" />
    </svg>
);

const ForestJadeBotanicalSpray = ({ className = '', flipX = false }) => (
    <svg
        viewBox="0 0 140 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`pointer-events-none select-none ${className}`}
        style={{ transform: flipX ? 'scaleX(-1)' : 'none' }}
    >
      <path d="M12 108 C24 66 62 34 126 16" stroke="#34d399" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="44" cy="68" rx="14" ry="6.5" transform="rotate(-36 44 68)" fill="#065f46" stroke="#6ee7b7" strokeWidth="1" />
      <ellipse cx="76" cy="42" rx="15" ry="7" transform="rotate(-24 76 42)" fill="#047857" stroke="#6ee7b7" strokeWidth="1" />
      <ellipse cx="106" cy="24" rx="13" ry="6" transform="rotate(-14 106 24)" fill="#10b981" stroke="#a7f3d0" strokeWidth="1" />
      <circle cx="62" cy="54" r="6" fill="#f59e0b" />
      <circle cx="94" cy="32" r="5" fill="#fbbf24" />
    </svg>
);

// Barat Morning Palace Courtyard Double Geometric Jaali & Champagne Filigree
const BaratCourtyardJaaliSVG = ({ className = '' }) => (
    <svg
        viewBox="0 0 420 560"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`pointer-events-none select-none ${className}`}
        preserveAspectRatio="none"
    >
      {/* Double Geometric Courtyard Arch */}
      <path
          d="M20 542 V190 C20 112 96 42 210 20 C324 42 400 112 400 190 V542 H20 Z"
          stroke="#e6c687"
          strokeWidth="2.4"
          strokeOpacity="0.88"
      />
      <path
          d="M34 528 V194 C34 124 104 60 210 40 C316 60 386 124 386 194 V528 H34 Z"
          stroke="#f9dfd2"
          strokeWidth="1.2"
          strokeOpacity="0.6"
      />
      {/* Geometric Jaali Diamond Lattice Top Crown */}
      <g stroke="#e6c687" strokeWidth="1.1" strokeOpacity="0.45">
        <polygon points="210,46 234,70 210,94 186,70" fill="#0f766e" fillOpacity="0.35" />
        <polygon points="168,66 186,84 168,102 150,84" fill="none" />
        <polygon points="252,66 270,84 252,102 234,84" fill="none" />
        <line x1="34" y1="194" x2="386" y2="194" strokeDasharray="3 5" />
      </g>
      {/* Morning Sunburst Rays */}
      <g stroke="#fde68a" strokeWidth="1.2" strokeOpacity="0.55">
        <line x1="210" y1="8" x2="210" y2="24" />
        <line x1="172" y1="14" x2="180" y2="28" />
        <line x1="248" y1="14" x2="240" y2="28" />
      </g>
    </svg>
);

const ChampagneFiligreeCorner = ({
                                   className = '',
                                   flipX = false,
                                   flipY = false
                                 }: {
  className?: string;
  flipX?: boolean;
  flipY?: boolean;
}) => (
    <svg
        viewBox="0 0 110 110"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`pointer-events-none select-none ${className}`}
        style={{
          transform: `${flipX ? 'scaleX(-1)' : ''} ${flipY ? 'scaleY(-1)' : ''}`
        }}
    >
      <path d="M10 100 V36 C10 20 20 10 36 10 H100" stroke="#e6c687" strokeWidth="2.2" />
      <path d="M18 100 V40 C18 26 26 18 40 18 H100" stroke="#f9dfd2" strokeWidth="1" strokeDasharray="3 3" />
      <polygon points="28,28 38,18 48,28 38,38" fill="#e6c687" fillOpacity="0.85" />
      <circle cx="20" cy="20" r="4" fill="#fffbeb" />
    </svg>
);

// Walima Evening Reception Salon Cameo Frame & Soft Rose-Quartz Floral Spray
const WalimaCameoSalonSVG = ({ className = '' }) => (
    <svg
        viewBox="0 0 420 560"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`pointer-events-none select-none ${className}`}
        preserveAspectRatio="none"
    >
      {/* Delicate Oval-Arched Evening Cameo Frame */}
      <path
          d="M24 538 V215 C24 102 106 28 210 28 C314 28 396 102 396 215 V538 H24 Z"
          stroke="#c89d66"
          strokeWidth="2.2"
          strokeOpacity="0.85"
      />
      <ellipse
          cx="210"
          cy="280"
          rx="166"
          ry="228"
          stroke="#e8b4bc"
          strokeWidth="1.2"
          strokeDasharray="5 4"
          strokeOpacity="0.7"
      />
      <circle cx="210" cy="28" r="5" fill="#c89d66" />
    </svg>
);

const RoseQuartzFloralSpray = ({ className = '', flipX = false }: { className?: string; flipX?: boolean }) => (
    <svg
        viewBox="0 0 150 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`pointer-events-none select-none ${className}`}
        style={{ transform: flipX ? 'scaleX(-1)' : 'none' }}
    >
      <path d="M12 82 C44 66 86 38 138 16" stroke="#9d6b76" strokeWidth="1.8" strokeLinecap="round" />
      {/* Soft Rose Quartz Blossoms */}
      <g transform="translate(46, 62)">
        <circle r="11" fill="#f4c2c2" fillOpacity="0.9" />
        <circle r="6" fill="#e5989b" />
        <circle r="2.5" fill="#c89d66" />
      </g>
      <g transform="translate(86, 38)">
        <circle r="13" fill="#f8d7da" fillOpacity="0.95" />
        <circle r="7.5" fill="#f2b5d4" />
        <circle r="3" fill="#b5838d" />
      </g>
      <g transform="translate(118, 22)">
        <circle r="8" fill="#f4c2c2" />
        <circle r="3.5" fill="#c89d66" />
      </g>
      {/* Delicate Salon Leaves */}
      <ellipse cx="64" cy="44" rx="11" ry="4.5" transform="rotate(-38 64 44)" fill="#b7a99a" fillOpacity="0.65" />
      <ellipse cx="102" cy="24" rx="10" ry="4" transform="rotate(-24 102 24)" fill="#b7a99a" fillOpacity="0.65" />
    </svg>
);

const GlowingMughalLantern = ({ className = '' }) => (
    <svg viewBox="0 0 64 110" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <line x1="32" y1="0" x2="32" y2="20" stroke="#dfa290" strokeWidth="1.5" />
      <circle cx="32" cy="22" r="3" fill="#f6d5c8" />
      <path d="M18 34 L32 24 L46 34 Z" fill="#9e5b48" stroke="#f6d5c8" strokeWidth="1.2" />
      <rect x="20" y="34" width="24" height="44" rx="10" fill="#24070e" stroke="#dfa290" strokeWidth="1.5" />
      <ellipse cx="32" cy="56" rx="6" ry="12" fill="#ffd89b" fillOpacity="0.75" />
      <path d="M22 78 L32 92 L42 78 Z" fill="#9e5b48" stroke="#dfa290" strokeWidth="1.2" />
      <circle cx="32" cy="96" r="2.5" fill="#f6d5c8" />
    </svg>
);

// ============================================================================
// 4. FLOATING ROSE-GOLD DUST & CRIMSON PETALS
// ============================================================================
const EditorialAmbientOverlay = () => {
  const motes = Array.from({ length: 22 }, (_, i) => ({
    id: i,
    left: `${(i * 4.7) % 100}%`,
    size: i % 3 === 0 ? 8 : i % 2 === 0 ? 5 : 3.5,
    duration: 10 + (i % 6) * 1.9,
    delay: (i % 5) * 1.3,
    isCrimsonPetal: i % 4 === 0
  }));

  return (
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-10" aria-hidden="true">
        {motes.map((m) => (
            <motion.div
                key={m.id}
                initial={{ y: -36, opacity: 0, rotate: 0, x: 0 }}
                animate={{
                  y: ['0vh', '105vh'],
                  opacity: [0, 0.8, 0.8, 0],
                  rotate: m.isCrimsonPetal ? [0, 160, 320] : [0, 90],
                  x: [0, m.id % 2 === 0 ? 24 : -24, 0]
                }}
                transition={{
                  duration: m.duration,
                  delay: m.delay,
                  repeat: Infinity,
                  ease: 'linear'
                }}
                style={{ left: m.left }}
                className="absolute top-0"
            >
              {m.isCrimsonPetal ? (
                  <svg width="15" height="15" viewBox="0 0 20 20" fill="none">
                    <path
                        d="M10 2 C15 5, 18 11, 10 18 C2 11, 5 5, 10 2 Z"
                        fill="#881337"
                        fillOpacity="0.65"
                    />
                  </svg>
              ) : (
                  <div
                      style={{ width: m.size, height: m.size }}
                      className="rounded-full bg-gradient-to-tr from-[#9e5b48] to-[#fff0ea] shadow-[0_0_8px_rgba(246,213,200,0.75)]"
                  />
              )}
            </motion.div>
        ))}
      </div>
  );
};

// ============================================================================
// 5. TWIN MUGHAL JHAROKHA PALACE GATEFOLD ENTRANCE
// ============================================================================
const PalaceGatefoldIntro = ({ onEntered }: { onEntered: () => void }) => {
  const [parting, setParting] = useState(false);

  const handleBreakSealAndOpen = () => {
    if (parting) return;
    setParting(true);
    bhopaliAudio.playGateChime();
    setTimeout(() => {
      onEntered();
    }, 1350);
  };

  return (
      <motion.div
          key="gatefold-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#08070a]"
          style={{ perspective: '1600px' }}
      >
        {/* Revealed Inner Sanctuary Glow Behind Parting Doors */}
        <div className="absolute inset-0 obsidian-ruby-bg flex flex-col items-center justify-center text-center px-6 pointer-events-none">
          <p className="font-calligraphy text-5xl sm:text-6xl rosegold-foil-text">
            Fatima Mushtaq
          </p>
          <p className="font-cinzel text-sm tracking-[0.28em] text-[#f6d5c8] uppercase mt-2">
            D/O Mushtaq Ahmad
          </p>
        </div>

        {/* LEFT MUGHAL ARCH DOOR */}
        <motion.div
            onClick={handleBreakSealAndOpen}
            animate={parting ? { rotateY: -102, x: '-18%' } : { rotateY: 0, x: '0%' }}
            transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
            className="relative w-1/2 h-full bg-gradient-to-br from-[#2b0912] via-[#19060b] to-[#0b080c] border-r border-[#dfa290]/60 flex flex-col justify-between p-4 sm:p-8 cursor-pointer select-none shadow-[inset_-20px_0_50px_rgba(0,0,0,0.75)]"
        >
          <div className="border border-[#dfa290]/30 w-full h-full rounded-tl-[110px] sm:rounded-tl-[190px] p-4 flex flex-col justify-between pointer-events-none">
            <RosegoldCornerFiligree className="w-14 h-14 sm:w-20 sm:h-20 opacity-80" />
            <div className="text-right pr-2 sm:pr-6">
            <span className="font-cinzel text-[10px] sm:text-xs tracking-[0.35em] text-[#dfa290]/75 uppercase">
              Babar Town
            </span>
            </div>
            <RosegoldCornerFiligree className="w-14 h-14 sm:w-20 sm:h-20 opacity-80" flipY />
          </div>
        </motion.div>

        {/* RIGHT MUGHAL ARCH DOOR */}
        <motion.div
            onClick={handleBreakSealAndOpen}
            animate={parting ? { rotateY: 102, x: '18%' } : { rotateY: 0, x: '0%' }}
            transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'right center', transformStyle: 'preserve-3d' }}
            className="relative w-1/2 h-full bg-gradient-to-bl from-[#2b0912] via-[#19060b] to-[#0b080c] border-l border-[#dfa290]/60 flex flex-col justify-between p-4 sm:p-8 cursor-pointer select-none shadow-[inset_20px_0_50px_rgba(0,0,0,0.75)]"
        >
          <div className="border border-[#dfa290]/30 w-full h-full rounded-tr-[110px] sm:rounded-tr-[190px] p-4 flex flex-col justify-between items-end pointer-events-none">
            <RosegoldCornerFiligree className="w-14 h-14 sm:w-20 sm:h-20 opacity-80" flipX />
            <div className="text-left pl-2 sm:pl-6">
            <span className="font-cinzel text-[10px] sm:text-xs tracking-[0.35em] text-[#dfa290]/75 uppercase">
              Samundri
            </span>
            </div>
            <RosegoldCornerFiligree className="w-14 h-14 sm:w-20 sm:h-20 opacity-80" flipX flipY />
          </div>
        </motion.div>

        {/* CENTER SILK BELLY BAND & ROSE-GOLD WAX SEAL */}
        <motion.div
            animate={parting ? { opacity: 0, scale: 1.15 } : { opacity: 1, scale: 1 }}
            transition={{ duration: 0.55 }}
            className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-20 px-4 text-center"
        >
          <p className="font-cormorant text-center text-xl sm:text-2xl text-[#f6d5c8] tracking-widest mb-3 drop-shadow">
            بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم
          </p>

          {/* Horizontal Silk Sash Across Both Doors */}
          <div className="w-full max-w-xl h-12 sm:h-14 bg-gradient-to-r from-[#3b0b16] via-[#5c1223] to-[#3b0b16] border-y border-[#dfa290]/65 shadow-2xl flex items-center justify-center">
          <span className="font-calligraphy text-3xl sm:text-4xl rosegold-foil-text px-4">
            You Are Invited
          </span>
          </div>

          {/* Interactive Rose-Gold Wax Seal */}
          <motion.button
              type="button"
              onClick={handleBreakSealAndOpen}
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.94 }}
              animate={{
                boxShadow: [
                  '0 0 24px rgba(223, 162, 144, 0.35)',
                  '0 0 44px rgba(248, 223, 212, 0.75)',
                  '0 0 24px rgba(223, 162, 144, 0.35)'
                ]
              }}
              transition={{ duration: 2.8, repeat: Infinity }}
              aria-label="Open wedding invitation palace gates"
              className="pointer-events-auto -mt-3 w-24 h-24 sm:w-28 sm:h-28 rounded-full rosegold-foil-bg p-[3px] shadow-2xl cursor-pointer focus:outline-none"
          >
            <div className="w-full h-full rounded-full bg-gradient-to-br from-[#4a101d] to-[#1d050b] border border-[#fff0ea]/50 flex flex-col items-center justify-center text-[#f8dfd4]">
            <span className="font-cinzel font-black text-2xl sm:text-3xl tracking-wider">
              KS
            </span>
              <span className="text-[9px] uppercase tracking-[0.24em] text-[#dfa290] mt-0.5">
              Tap to Enter
            </span>
            </div>
          </motion.button>

        </motion.div>
      </motion.div>
  );
};

// ============================================================================
// 6. ROSE-GOLD FOIL SCRATCH-TO-REVEAL MEHRAB INVITATION CARD
// ============================================================================
const RosegoldScratchCard = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const drawingRef = useRef(false);
  const prevPtRef = useRef<{ x: number; y: number } | null>(null);
  const moveCountRef = useRef(0);

  const [revealed, setRevealed] = useState(false);
  const [percent, setPercent] = useState(0);
  const [sparks, setSparks] = useState<
      Array<{ id: string; x: number; y: number; dx: number; dy: number }>
  >([]);

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = containerRef.current;
    if (!canvas || !wrap) return;

    const rect = wrap.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;

    // Brushed Rose-Gold Foil Gradient
    const foilGrad = ctx.createLinearGradient(0, 0, w, h);
    foilGrad.addColorStop(0, '#9e5b48');
    foilGrad.addColorStop(0.28, '#f6d5c8');
    foilGrad.addColorStop(0.52, '#fff0ea');
    foilGrad.addColorStop(0.76, '#dfa290');
    foilGrad.addColorStop(1, '#824636');
    ctx.fillStyle = foilGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle Foil Grain Lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 5) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Embossed Border & Crest
    ctx.strokeStyle = 'rgba(59, 11, 22, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 16, w - 32, h - 32);

    ctx.beginPath();
    ctx.arc(w / 2, h / 2 - 26, 34, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(59, 11, 22, 0.45)';
    ctx.stroke();

    ctx.fillStyle = '#2b0912';
    ctx.font = 'bold 18px "Cinzel Decorative", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦ KS ✦', w / 2, h / 2 - 26);

    ctx.fillStyle = '#24070e';
    ctx.font = 'bold 17px "Cinzel Decorative", serif';
    ctx.fillText('Scratch to Reveal', w / 2, h / 2 + 30);

    ctx.font = '600 16px "Cormorant Garamond", serif';
    ctx.fillText('the Wedding Invitation', w / 2, h / 2 + 54);

    ctx.fillStyle = 'rgba(36, 7, 14, 0.72)';
    ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Swipe finger or drag cursor across the rose-gold foil', w / 2, h / 2 + 82);
  }, []);

  useEffect(() => {
    if (!revealed) {
      paintFoil();
    }
    const onResize = () => {
      if (!revealed) paintFoil();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [revealed, paintFoil]);

  const computeClearedPercent = () => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const ctx = canvas.getContext('2d');
    if (!ctx) return 0;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    let total = 0;
    const stride = 128;
    for (let i = 3; i < data.length; i += stride) {
      total++;
      if (data[i] < 128) cleared++;
    }
    return total > 0 ? Math.round((cleared / total) * 100) : 0;
  };

  const eraseAtPoint = (clientX: number, clientY: number) => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const dpr = window.devicePixelRatio || 1;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 48;

    ctx.beginPath();
    if (prevPtRef.current) {
      ctx.moveTo(prevPtRef.current.x, prevPtRef.current.y);
    } else {
      ctx.moveTo(x, y);
    }
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.restore();

    prevPtRef.current = { x, y };

    const sparkId = `${Date.now()}-${Math.random()}`;
    setSparks((prev) => [
      ...prev.slice(-14),
      {
        id: sparkId,
        x,
        y,
        dx: (Math.random() - 0.5) * 46,
        dy: (Math.random() - 0.5) * 46 - 10
      }
    ]);

    moveCountRef.current += 1;
    if (moveCountRef.current % 6 === 0) {
      const pct = computeClearedPercent();
      setPercent(pct);
      if (pct >= 40) {
        setRevealed(true);
        bhopaliAudio.playGateChime();
      }
    }
  };

  const handlePointerDown = (
      e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    drawingRef.current = true;
    prevPtRef.current = null;
    const pt = 'touches' in e ? e.touches[0] : e;
    if (pt) eraseAtPoint(pt.clientX, pt.clientY);
  };

  const handlePointerMove = (
      e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!drawingRef.current) return;
    if (e.cancelable) e.preventDefault();
    const pt = 'touches' in e ? e.touches[0] : e;
    if (pt) eraseAtPoint(pt.clientX, pt.clientY);
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    prevPtRef.current = null;
  };

  const handleReplayFoil = () => {
    setRevealed(false);
    setPercent(0);
    moveCountRef.current = 0;
    setTimeout(() => paintFoil(), 40);
  };

  return (
      <section className="relative py-5 sm:py-5 px-4 max-w-3xl mx-auto z-20">
        <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-8"
        >
        <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-[#dfa290] mb-2">
          <Sparkles className="w-3.5 h-3.5 text-[#f6d5c8]" />
          Interactive Foil Scroll
          <Sparkles className="w-3.5 h-3.5 text-[#f6d5c8]" />
        </span>
          <h2 className="font-cinzel text-2xl sm:text-4xl rosegold-foil-text font-bold">
            The Royal Decree
          </h2>
        </motion.div>

        <motion.div
            ref={containerRef}
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.85 }}
            className="relative mx-auto w-full max-w-[540px] min-h-[540px] sm:min-h-[580px] rounded-t-[190px] sm:rounded-t-[240px] rounded-b-3xl parchment-sheet text-[#140c0f] border-2 border-[#dfa290] shadow-[0_28px_80px_rgba(0,0,0,0.8),0_0_45px_rgba(223,162,144,0.22)] overflow-hidden select-none"
        >
          <MehrabArchFrameSVG className="absolute inset-0 w-full h-full z-10" strokeColor="#9e5b48" />
          <RosegoldCornerFiligree className="absolute bottom-2 left-2 w-20 h-20 z-10" flipY />
          <RosegoldCornerFiligree className="absolute bottom-2 right-2 w-20 h-20 z-10" flipX flipY />

          {/* Underlying Invitation Sheet */}
          <div className="relative z-0 flex flex-col items-center justify-center text-center px-6 sm:px-12 pt-24 pb-14 min-h-[540px] sm:min-h-[580px]">
            <p className="font-cormorant text-xl sm:text-2xl text-[#5c1223] font-semibold">
              بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم
            </p>

            <p className="font-cormorant text-center italic text-base sm:text-lg text-[#4a322b] max-w-sm mt-2 leading-relaxed">
              With hearts full of joy and gratitude, we invite you to grace the wedding festivities of
            </p>

            <div className="flex items-center gap-3 my-4">
              <span className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#9e5b48]" />
              <span className="text-[#9e5b48] text-sm">❖</span>
              <span className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#9e5b48]" />
            </div>

            <motion.div
                animate={revealed ? { scale: [0.94, 1.04, 1] } : { scale: 1 }}
                transition={{ duration: 0.85 }}
            >
              <h3 className="font-calligraphy text-center text-5xl sm:text-6xl text-[#140c0f] leading-tight">
                Fatima Mushtaq
              </h3>
              <p className="font-cinzel text-center text-sm sm:text-base font-bold tracking-[0.24em] text-[#5c1223] uppercase mt-2">
                D/O Mushtaq Ahmad
              </p>
            </motion.div>

            <div className="flex items-center gap-3 my-4">
              <span className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#9e5b48]" />
              <span className="text-[#5c1223] text-xs tracking-widest uppercase font-semibold">
              2026
            </span>
              <span className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#9e5b48]" />
            </div>

            <div className="space-y-1 font-cormorant font-semibold text-[#24070e]">
             {/* <p className="text-xs uppercase tracking-[0.25em] text-[#9e5b48]">
                25 • 26 • 27 December 2026
              </p>
              <p className="text-lg sm:text-xl">
                Zam Zam Marriage Hall, Samundri
              </p>*/}
            </div>
          </div>

          {/* Rose-Gold Scratch Canvas */}
          <AnimatePresence>
            {!revealed && (
                <motion.div
                    exit={{ opacity: 0, scale: 1.07, filter: 'blur(7px)' }}
                    transition={{ duration: 0.8 }}
                    className="absolute inset-0 z-20 touch-none cursor-crosshair"
                >
                  <canvas
                      ref={canvasRef}
                      onMouseDown={handlePointerDown}
                      onMouseMove={handlePointerMove}
                      onMouseUp={handlePointerUp}
                      onMouseLeave={handlePointerUp}
                      onTouchStart={handlePointerDown}
                      onTouchMove={handlePointerMove}
                      onTouchEnd={handlePointerUp}
                      className="w-full h-full block"
                      aria-label="Scratch to Reveal the Wedding Invitation"
                  />
                </motion.div>
            )}
          </AnimatePresence>

          {/* Sparkle Particles */}
          <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
            {sparks.map((s) => (
                <motion.span
                    key={s.id}
                    initial={{ opacity: 1, scale: 1, x: s.x, y: s.y }}
                    animate={{ opacity: 0, scale: 0, x: s.x + s.dx, y: s.y + s.dy }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="absolute w-2.5 h-2.5 rounded-full bg-[#fff5f0] shadow-[0_0_10px_#dfa290]"
                />
            ))}
          </div>
        </motion.div>

        {/* Status & Controls */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs text-[#f6d5c8]/85">
          {!revealed ? (
              <>
            <span className="px-3.5 py-1.5 rounded-full bg-[#19080e] border border-[#dfa290]/40">
              Revealed: <strong className="text-[#fff0ea]">{percent}%</strong> (auto-reveals at 40%)
            </span>
                <button
                    type="button"
                    onClick={() => {
                      setRevealed(true);
                      bhopaliAudio.playGateChime();
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#dfa290]/15 hover:bg-[#dfa290]/25 border border-[#dfa290]/60 text-[#fff0ea] transition cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Reveal Now
                </button>
              </>
          ) : (
              <button
                  type="button"
                  onClick={handleReplayFoil}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#19080e] hover:bg-[#2b0912] border border-[#dfa290]/50 text-[#f6d5c8] transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Rose-Gold Foil
              </button>
          )}
        </div>
      </section>
  );
};

// ============================================================================
// 7. ASTROLABE DIAL COUNTDOWN TO MEHNDI (25 DECEMBER 2026)
// ============================================================================
const AstrolabeCountdown = () => {
  const getRemaining = () => {
    const target = new Date('2026-12-25T19:00:00+05:00').getTime();
    const delta = Math.max(0, target - Date.now());
    return {
      days: Math.floor(delta / (1000 * 60 * 60 * 24)),
      hours: Math.floor((delta / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((delta / (1000 * 60)) % 60),
      seconds: Math.floor((delta / 1000) % 60)
    };
  };

  const [remain, setRemain] = useState(getRemaining);

  useEffect(() => {
    const id = setInterval(() => setRemain(getRemaining()), 1000);
    return () => clearInterval(id);
  }, []);

  const dials = [
    { label: 'Days', val: remain.days },
    { label: 'Hours', val: remain.hours },
    { label: 'Minutes', val: remain.minutes },
    { label: 'Seconds', val: remain.seconds }
  ];

  return (
      <section className="relative py-14 sm:py-20 px-4 max-w-4xl mx-auto z-20">
        <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="rounded-3xl bg-gradient-to-b from-[#16090f]/95 to-[#0b070a]/95 border border-[#dfa290]/45 p-7 sm:p-10 shadow-[0_24px_70px_rgba(0,0,0,0.75)] text-center relative overflow-hidden"
        >
          <p className="text-xs uppercase tracking-[0.36em] text-[#dfa290] mb-2">
            Auspicious Countdown
          </p>
          <h2 className="font-cinzel text-2xl sm:text-4xl rosegold-foil-text font-bold mb-1">
            Mehndi Night Countdown
          </h2>
          <p className="font-cormorant italic text-base sm:text-lg text-[#f6d5c8]/80 mb-8">
            Friday, 25 December 2026
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 max-w-2xl mx-auto">
            {dials.map((d) => (
                <div key={d.label} className="flex flex-col items-center">
                  <div className="w-20 h-20 sm:w-18 sm:h-18 rounded-full p-[2px] rosegold-foil-bg shadow-[0_0_25px_rgba(223,162,144,0.2)]">
                    <div className="w-full h-full rounded-full bg-[#0b070a] border border-[#dfa290]/30 flex items-center justify-center">
                  <span className="font-cinzel text-2xl sm:text-4xl font-bold rosegold-foil-text tabular-nums">
                    {String(d.val).padStart(2, '0')}
                  </span>
                    </div>
                  </div>
                  <span className="mt-3 text-[11px] uppercase tracking-[0.28em] text-[#f6d5c8]/85">
                {d.label}
              </span>
                </div>
            ))}
          </div>
        </motion.div>
      </section>
  );
};

// ============================================================================
// 8. THREE BESPOKE WEDDING EVENT CARDS (MEHNDI, BARAT, WALIMA)
// ============================================================================
const RoyalEventsShowcase = () => {
  const weddingEvents = [
    {
      id: 'mehndi',
      name: 'MEHNDI',
      urduTitle: 'رسمِ حنا',
      day: 'Friday',
      date: '25 December 2026',
      time: '7:00 PM',
      venueLabel: 'Venue',
      venue: 'Babar Town, Garh Road Samundri',
      mapsUrl:
          'https://www.google.com/maps/place/31%C2%B002\'59.8%22N+72%C2%B057\'52.6%22E/@31.0499351,72.9639683,237m/data=!3m2!1e3!4b1!4m4!3m3!8m2!3d31.049934!4d72.964612?entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D',
      description: 'Terracotta warmth, saffron-gold glow, forest jade accents, and joyous dholki melodies',
      cardClass:
          'bg-gradient-to-br from-[#2d160e] via-[#7c2d12] to-[#b45309] text-[#fffbeb] border-[#f59e0b] rounded-tl-[175px] rounded-tr-[42px] rounded-bl-[28px] rounded-br-[64px]',
      badgeClass: 'bg-[#064e3b] text-[#fde68a] border border-[#34d399]/60',
      timeHighlightClass:
          'bg-[#1c0c07]/70 border border-[#fbbf24]/55 text-[#fde68a] shadow-[0_0_24px_rgba(245,158,11,0.22)]',
      accentColor: '#fbbf24',
      subTextColor: '#fde68a',
      dividerColor: '#fbbf24',
      variant: 'mehndi'
    },
    {
      id: 'barat',
      name: 'BARAT',
      urduTitle: 'بارات',
      day: 'Saturday',
      date: '26 December 2026',
      time: '5:00 PM',
      venueLabel: 'Marriage Hall',
      venue: 'Zam Zam Marriage Hall, Samundri',
      mapsUrl: null,
      description: 'Morning courtyard radiance in royal peacock teal, deep sapphire, ivory silk & champagne gold',
      cardClass:
          'bg-gradient-to-b from-[#0f766e] via-[#115e59] to-[#0f172a] text-[#fffdf7] border-[#e6c687] rounded-t-[170px] rounded-b-3xl',
      badgeClass: 'bg-gradient-to-r from-[#e6c687] via-[#fdf3d7] to-[#c89d66] text-[#0f172a]',
      timeHighlightClass:
          'bg-[#082f49]/75 border border-[#e6c687]/65 text-[#fdf3d7] shadow-[0_0_26px_rgba(230,198,135,0.25)]',
      accentColor: '#e6c687',
      subTextColor: '#bae6fd',
      dividerColor: '#e6c687',
      featured: true,
      variant: 'barat'
    },
    /*{
      id: 'walima',
      name: 'WALIMA',
      urduTitle: 'دعوتِ ولیمہ',
      day: 'Sunday',
      date: '27 December 2026',
      time: '5:00 PM',
      venueLabel: 'Marriage Hall',
      venue: 'Zam Zam Marriage Hall, Samundri',
      mapsUrl: null,
      description: 'An evening reception salon bathed in plum velvet, soft rose quartz, champagne gold & warm alabaster',
      cardClass:
          'bg-gradient-to-b from-[#faf6f0] via-[#f5ede3] to-[#ead8cb] text-[#3b1528] border-[#c89d66] rounded-t-[180px] rounded-b-[32px]',
      badgeClass: 'bg-[#4a152d] text-[#f9dfd2] border border-[#c89d66]/60',
      timeHighlightClass:
          'bg-[#4a152d]/10 border border-[#b56576]/60 text-[#4a152d] shadow-[0_0_20px_rgba(229,152,155,0.25)]',
      accentColor: '#6d213c',
      subTextColor: '#8d495e',
      dividerColor: '#c89d66',
      variant: 'walima'
    }*/
  ];

  return (
      <section className="relative py-16 sm:py-24 px-4 max-w-6xl mx-auto z-20">
        <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-14"
        >
          <p className="text-xs uppercase tracking-[0.36em] text-[#dfa290] mb-2">
            Royal Itinerary
          </p>
          <h2 className="font-cinzel text-3xl sm:text-5xl rosegold-foil-text font-bold">
            Wedding Celebrations
          </h2>
          <div className="w-28 h-[1px] bg-gradient-to-r from-transparent via-[#dfa290] to-transparent mx-auto mt-4" />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {weddingEvents.map((ev, idx) => (
              <motion.article
                  key={ev.id}
                  initial={{ opacity: 0, y: 36 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.75, delay: idx * 0.16 }}
                  whileHover={{ y: -10, scale: 1.02 }}
                  className={`relative border-[2.5px] p-7 sm:p-8 pt-16 shadow-[0_26px_65px_rgba(0,0,0,0.65)] flex flex-col justify-between overflow-hidden transition-shadow duration-300 hover:shadow-[0_34px_82px_rgba(223,162,144,0.32)] ${
                      ev.cardClass
                  } ${ev.featured ? 'lg:-translate-y-3 ring-2 ring-[#e6c687]/45' : ''}`}
              >
                {/* Bespoke architectural framing per ceremony */}
                {ev.variant === 'mehndi' && (
                    <>
                      <MehndiPavilionFrameSVG className="absolute inset-0 w-full h-full opacity-75" />
                      <motion.div
                          animate={{ rotate: [-1.5, 1.5, -1.5] }}
                          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                          className="absolute top-6 inset-x-3 pointer-events-none z-10"
                      >
                        <MarigoldFestiveGarland className="w-full h-auto drop-shadow" />
                      </motion.div>
                      <ForestJadeBotanicalSpray className="absolute bottom-2 left-2 w-24 h-20 opacity-90 z-10" />
                      <ForestJadeBotanicalSpray className="absolute bottom-2 right-2 w-24 h-20 opacity-90 z-10" flipX />
                    </>
                )}

                {ev.variant === 'barat' && (
                    <>
                      <BaratCourtyardJaaliSVG className="absolute inset-0 w-full h-full opacity-80" />
                      <ChampagneFiligreeCorner className="absolute top-2 left-2 w-16 h-16 z-10" />
                      <ChampagneFiligreeCorner className="absolute top-2 right-2 w-16 h-16 z-10" flipX />
                      <ChampagneFiligreeCorner className="absolute bottom-2 left-2 w-16 h-16 z-10" flipY />
                      <ChampagneFiligreeCorner className="absolute bottom-2 right-2 w-16 h-16 z-10" flipX flipY />
                      {/* Soft Morning Courtyard Sunbeam Glow */}
                      <div
                          className="absolute -top-12 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full pointer-events-none"
                          style={{
                            background: 'radial-gradient(circle, rgba(254,240,138,0.22) 0%, rgba(15,118,110,0) 70%)'
                          }}
                      />
                    </>
                )}

                {ev.variant === 'walima' && (
                    <>
                      <WalimaCameoSalonSVG className="absolute inset-0 w-full h-full opacity-75" />
                      <RoseQuartzFloralSpray className="absolute top-4 left-2 w-24 h-16 z-10" />
                      <RoseQuartzFloralSpray className="absolute top-4 right-2 w-24 h-16 z-10" flipX />
                      <RoseQuartzFloralSpray className="absolute bottom-2 left-2 w-24 h-16 z-10" />
                      <RoseQuartzFloralSpray className="absolute bottom-2 right-2 w-24 h-16 z-10" flipX />
                    </>
                )}

                <div className="relative z-10 text-center mt-4">
              <span
                  className={`inline-block px-4 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.25em] shadow-sm mb-4 ${ev.badgeClass}`}
              >
                {ev.day}
              </span>

                  <h3 className="font-cinzel text-3xl sm:text-4xl font-extrabold tracking-wider">
                    {ev.name}
                  </h3>
                  <p
                      className="font-cormorant text-lg font-semibold mt-0.5"
                      style={{ color: ev.subTextColor }}
                  >
                    {ev.urduTitle}
                  </p>

                  <div
                      className="w-16 h-[1.5px] mx-auto my-5 opacity-70"
                      style={{ backgroundColor: ev.dividerColor }}
                  />

                  <div className="space-y-3 font-cormorant">
                    <div className="flex items-center justify-center gap-2 text-xl sm:text-2xl font-bold">
                      <Calendar className="w-5 h-5 shrink-0" style={{ color: ev.accentColor }} />
                      <span>{ev.date}</span>
                    </div>

                    <div
                        className={`inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full text-lg sm:text-xl font-bold tracking-wide ${ev.timeHighlightClass}`}
                    >
                      <Clock className="w-4 h-4 shrink-0" style={{ color: ev.accentColor }} />
                      <span>{ev.time}</span>
                    </div>
                  </div>

                  <p className="font-cormorant italic text-base mt-5 opacity-95 leading-relaxed">
                    “{ev.description}”
                  </p>
                </div>

                <div
                    className="relative z-10 mt-7 pt-4 border-t text-center"
                    style={{ borderColor: `${ev.dividerColor}55` }}
                >
                  <p
                      className="text-[11px] uppercase tracking-[0.22em] mb-1"
                      style={{ color: ev.subTextColor }}
                  >
                    {ev.venueLabel}
                  </p>
                  <p
                      dir={ev.id === 'barat' ? 'rtl' : 'ltr'}
                      className="font-cormorant font-bold text-lg leading-snug"
                  >
                    {ev.venue}
                  </p>
                  {ev.mapsUrl && (
                      <a
                          href={ev.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.18em] bg-[#1c0c07]/75 hover:bg-[#1c0c07] border border-[#fbbf24]/60 text-[#fde68a] transition"
                      >
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        Google Location
                      </a>
                  )}
                </div>
              </motion.article>
          ))}
        </div>
      </section>
  );
};

// ============================================================================
// 9. ORNATE ARCHITECTURAL VENUE PLAQUE & GOOGLE MAPS DIRECTIONS
// ============================================================================
const ArchitecturalVenuePlaque = () => {
  const directionsUrl =
      'https://www.google.com/maps/search/?api=1&query=Zam+Zam+Marriage+Hall+Babar+Town+Garh+Road+Samundri';

  return (
      <section className="relative py-14 sm:py-20 px-4 max-w-4xl mx-auto z-20">
        <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.85 }}
            className="relative rounded-3xl bg-gradient-to-br from-[#260810] via-[#15070c] to-[#0b080c] border border-[#dfa290]/60 p-8 sm:p-12 shadow-[0_28px_80px_rgba(0,0,0,0.8)] text-center overflow-hidden"
        >
          <RosegoldCornerFiligree className="absolute top-2 left-2 w-16 h-16 opacity-80" />
          <RosegoldCornerFiligree className="absolute top-2 right-2 w-16 h-16 opacity-80" flipX />
          <RosegoldCornerFiligree className="absolute bottom-2 left-2 w-16 h-16 opacity-80" flipY />
          <RosegoldCornerFiligree className="absolute bottom-2 right-2 w-16 h-16 opacity-80" flipX flipY />

          <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              className="w-16 h-16 mx-auto mb-5 rounded-full rosegold-foil-bg p-[2px] shadow-[0_0_28px_rgba(223,162,144,0.4)]"
          >
            <div className="w-full h-full rounded-full bg-[#15070c] flex items-center justify-center">
              <MapPin className="w-7 h-7 text-[#f8dfd4]" />
            </div>
          </motion.div>

          <p className="text-xs uppercase tracking-[0.36em] text-[#dfa290] mb-2">
            Venue & Location
          </p>

          <h1 className="font-cinzel text-2xl sm:text-4xl rosegold-foil-text font-bold mb-2">
            BARAT
          </h1>
          <h2 className="font-cinzel text-2xl sm:text-4xl rosegold-foil-text font-bold mb-2">
            Zam Zam Marriage Hall, Samundri
          </h2>

          <p className="font-cormorant text-xl sm:text-2xl text-[#faf5eb]/95 font-medium">
            Babar Town, Garh Road, Samundri
          </p>

          <div className="w-24 h-[1px] bg-[#dfa290]/50 mx-auto my-6" />

          <p className="text-sm text-[#f6d5c8]/75 max-w-md mx-auto mb-8 leading-relaxed">
            Open Google Maps for direct navigation to Zam Zam Marriage Hall for all three ceremonies.
          </p>

          <motion.a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-3 px-8 py-4 rounded-full rosegold-foil-bg text-[#19060b] font-bold text-xs sm:text-sm uppercase tracking-[0.2em] shadow-[0_14px_36px_rgba(223,162,144,0.35)] hover:shadow-[0_18px_46px_rgba(248,223,212,0.55)] transition"
          >
            <Navigation className="w-4 h-4" />
            Open in Google Maps
          </motion.a>
        </motion.div>
      </section>
  );
};

// ============================================================================
// 10. CLOSING FINALE WITH SWAYING MUGHAL LANTERNS
// ============================================================================
const EditorialFinale = () => (
    <footer className="relative pt-16 pb-24 px-4 text-center overflow-hidden z-20">
      {/* Swaying Mughal Lanterns */}
      <div className="hidden sm:flex justify-between max-w-4xl mx-auto px-8 -mb-10 pointer-events-none">
        <div className="animate-lantern-sway">
          <GlowingMughalLantern className="w-14 h-24 opacity-85" />
        </div>
        <div className="animate-lantern-sway" style={{ animationDelay: '-2.2s' }}>
          <GlowingMughalLantern className="w-14 h-24 opacity-85" />
        </div>
      </div>

      <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.95 }}
          className="max-w-2xl mx-auto"
      >
        <div className="flex items-center justify-center gap-3 mb-6">
          <span className="w-16 sm:w-24 h-[1px] bg-gradient-to-r from-transparent to-[#dfa290]" />
          <Sparkles className="w-5 h-5 text-[#f6d5c8]" />
          <span className="w-16 sm:w-24 h-[1px] bg-gradient-to-l from-transparent to-[#dfa290]" />
        </div>

        <h2 className="font-calligraphy text-4xl sm:text-6xl rosegold-foil-text leading-snug mb-4 px-2">
          We Await Your Presence and Blessings
        </h2>

        <p className="font-cormorant italic text-lg sm:text-xl text-[#f6d5c8]/85 mb-8">
          Warmest regards from the family of Mushtaq Ahmad
        </p>

        {/* Awaiting To Welcome Contact Card */}
        <div className="max-w-md mx-auto mb-8 rounded-2xl parchment-sheet text-[#5c5346] border border-[#dfa290]/75 px-3 py-6 shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
          <p className="font-cormorant text-xl sm:text-2xl tracking-[0.14em] text-[#6d6252] mb-4">
            Awaiting To Welcome
          </p>
          <div className="space-y-2.5 font-cormorant text-lg sm:text-xl tracking-[0.2em] uppercase text-[#5c5346]">
            <p>
              <a href="tel:03017112416" className="hover:text-[#08092b] transition">
                MUSHTAQ AHMAD 0301-7112416
              </a>
            </p>
            <p>
              <a href="tel:03026134397" className="hover:text-[#08092b] transition">
                IRFAN 0302-6134397
              </a>
            </p>
            <p>
              <a href="tel:03128335437" className="hover:text-[#08092b] transition">
                ZAIN 0312-8335437
              </a>
            </p>
          </div>
        </div>

        <div className="inline-flex flex-col items-center justify-center px-8 py-4 rounded-2xl border border-[#dfa290]/40 bg-[#0d080b]/90">
        <span className="font-cinzel text-2xl font-bold rosegold-foil-text tracking-widest">
          KS
        </span>
          <span className="text-[11px] uppercase tracking-[0.3em] text-[#dfa290]/85 mt-1">
          Fatima Mushtaq • December 2026
        </span>
        </div>
      </motion.div>
    </footer>
);

// ============================================================================
// 11. FLOATING VINYL AUDIO TOGGLE
// ============================================================================
const VinylMusicToggle = ({ playing, onToggle }: { playing: boolean; onToggle: () => void }) => (
    <motion.button
        type="button"
        onClick={onToggle}
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        aria-label={playing ? 'Mute instrumental wedding music' : 'Play instrumental wedding music'}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#12080d]/95 border border-[#dfa290]/75 text-[#fff0ea] shadow-[0_12px_32px_rgba(0,0,0,0.75)] backdrop-blur-md cursor-pointer"
    >
      <motion.div
          animate={playing ? { rotate: 360 } : { rotate: 0 }}
          transition={playing ? { duration: 4, repeat: Infinity, ease: 'linear' } : { duration: 0.3 }}
      >
        <Disc className="w-4 h-4 text-[#dfa290]" />
      </motion.div>
      {playing ? (
          <>
            <Volume2 className="w-3.5 h-3.5 text-[#f6d5c8]" />
            <span className="text-xs font-medium tracking-wider uppercase hidden sm:inline">
          Sound On
        </span>
          </>
      ) : (
          <>
            <VolumeX className="w-3.5 h-3.5 text-[#dfa290]/80" />
            <span className="text-xs font-medium tracking-wider uppercase text-[#f6d5c8]">
          Play Sound
        </span>
          </>
      )}
    </motion.button>
);

// ============================================================================
// 12. MAIN APPLICATION ENTRY
// ============================================================================
export default function App() {
  const [gatesOpen, setGatesOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  const handleToggleSound = () => {
    if (soundOn) {
      bhopaliAudio.stop();
      setSoundOn(false);
    } else {
      bhopaliAudio.start();
      setSoundOn(true);
    }
  };

  useEffect(() => {
    return () => {
      bhopaliAudio.stop();
    };
  }, []);

  return (
      <div className="min-h-screen obsidian-ruby-bg mughal-lattice-bg text-[#faf5eb] relative selection:bg-[#dfa290] selection:text-[#140c0f]">
        <EditorialRoyalStyles />
        <EditorialAmbientOverlay />
        <VinylMusicToggle playing={soundOn} onToggle={handleToggleSound} />

        <AnimatePresence>
          {!gatesOpen && <PalaceGatefoldIntro onEntered={() => setGatesOpen(true)} />}
        </AnimatePresence>

        {gatesOpen && (
            <motion.main
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1 }}
                className="relative z-20"
            >
              {/* MASTHEAD HERO */}
              <header className="relative pt-14 sm:pt-20 pb-8 px-4 text-center max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.85, delay: 0.15 }}
                >
                  <p className="font-cormorant text-center text-2xl sm:text-3xl text-[#f6d5c8] mb-1.5">
                    بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيم
                  </p>
                  <p className="text-[11px] text-center sm:text-xs uppercase tracking-[0.38em] text-[#dfa290]/85">
                    In The Name of Allah, The Most Beneficent, The Most Merciful
                  </p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.95, delay: 0.3 }}
                    className="mt-8 sm:mt-10 py-8 px-4"
                >
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#dfa290]/45 bg-[#16080e]/80 text-[11px] uppercase tracking-[0.3em] text-[#f6d5c8] mb-5">
                    Wedding Invitation
                  </div>

                  <h1 className="font-calligraphy text-6xl sm:text-7xl md:text-8xl rosegold-foil-text drop-shadow-[0_8px_28px_rgba(0,0,0,0.8)] py-2">
                    Fatima Mushtaq
                  </h1>

                  <p className="font-cinzel text-base sm:text-xl md:text-2xl tracking-[0.26em] text-[#faf5eb] font-bold uppercase mt-2">
                    D/O Mushtaq Ahmad
                  </p>

                  <div className="flex items-center justify-center gap-4 mt-6">
                    <span className="w-16 sm:w-28 h-[1px] bg-gradient-to-r from-transparent to-[#dfa290]" />
                    <span className="font-cormorant italic text-lg sm:text-xl text-[#f6d5c8]">
                  25 • 26 • 27 December 2026
                </span>
                    <span className="w-16 sm:w-28 h-[1px] bg-gradient-to-l from-transparent to-[#dfa290]" />
                  </div>
                </motion.div>

                <motion.div
                    animate={{ y: [0, 7, 0] }}
                    transition={{ duration: 2.1, repeat: Infinity }}
                    className="mt-2 inline-flex flex-col items-center text-[#dfa290]/80"
                >
              <span className="text-[10px] uppercase tracking-[0.32em] mb-1">
                Scroll & Scratch
              </span>
                  <ChevronDown className="w-5 h-5" />
                </motion.div>
              </header>

              <RosegoldScratchCard />
              <AstrolabeCountdown />
              <RoyalEventsShowcase />
              <ArchitecturalVenuePlaque />
              <EditorialFinale />
            </motion.main>
        )}
      </div>
  );
}
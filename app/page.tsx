"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const router = useRouter();
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();

      if (cancelled) return;

      setIsLoggedIn(!error && Boolean(data.session));
      setAuthChecked(true);
    }

    void checkSession();

    return () => {
      cancelled = true;
    };
  }, []);

  async function enableSound() {
    let audio: AudioContext | null = null;

    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as typeof window & {
          webkitAudioContext?: typeof AudioContext;
        }).webkitAudioContext;

      if (!AudioContextClass) {
        setSoundEnabled(false);
        return;
      }

      audio = new AudioContextClass();

      if (audio.state === "suspended") {
        await audio.resume();
      }

      const startAt = audio.currentTime + 0.03;
      const notes = [
        { frequency: 523.25, offset: 0, duration: 0.22 },
        { frequency: 659.25, offset: 0.17, duration: 0.25 },
        { frequency: 783.99, offset: 0.36, duration: 0.42 },
      ];

      for (const note of notes) {
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        const start = startAt + note.offset;

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(note.frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.1, start + 0.025);
        gain.gain.exponentialRampToValueAtTime(
          0.0001,
          start + note.duration
        );

        oscillator.connect(gain);
        gain.connect(audio.destination);
        oscillator.start(start);
        oscillator.stop(start + note.duration + 0.02);
      }

      setSoundEnabled(true);

      window.setTimeout(() => {
        if (audio && audio.state !== "closed") {
          void audio.close().catch(() => {});
        }
      }, 1400);
    } catch {
      setSoundEnabled(false);
      if (audio && audio.state !== "closed") {
        void audio.close().catch(() => {});
      }
    }
  }

  return (
    <main className="splash-screen">
      <div className="splash-glow splash-glow-one" />
      <div className="splash-glow splash-glow-two" />

      <section className="splash-content">
        <div className="splash-logo" aria-label="Safri Poster Studio logo">
          <div className="splash-logo-inner"><Image src="/sps-logo.png" alt="Safri Poster Studio" width={96} height={96} className="h-full w-full object-contain p-1" priority /></div>
        </div>

        <p className="splash-eyebrow">SAFRI</p>
        <h1 className="splash-title">POSTER STUDIO</h1>

        <div className="splash-divider">
          <span />
          <span />
          <span />
        </div>

        <p className="splash-credit">PWD BY SAFRI</p>
        <p className="splash-subtitle">Create. Customize. Share.</p>

        <p className="splash-description">
          Safri Poster Studio helps you create professional political posters,
          festival greetings, event announcements and social media designs.
          Customize your message, add photos and create posters in your preferred language.
        </p>

        <button
          type="button"
          onClick={() => router.push(isLoggedIn ? "/dashboard" : "/login")}
          className="splash-cta"
          disabled={!authChecked}
        >
          {authChecked
            ? isLoggedIn
              ? "Continue to Dashboard"
              : "Login / Get Started"
            : "Please wait..."}
        </button>

        <div className="splash-loader" aria-label="Loading">
          <span />
          <span />
          <span />
        </div>

        <button
          type="button"
          onClick={enableSound}
          className="splash-sound"
          aria-pressed={soundEnabled}
        >
          {soundEnabled ? "Sound enabled" : "Enable sound"}
        </button>
      </section>

      <p className="splash-footer">MADE FOR CREATORS ACROSS INDIA</p>

      <style jsx>{`
        .splash-screen {
          position: relative;
          display: flex;
          min-height: 100svh;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background:
            radial-gradient(ellipse at 50% 40%, #263a57 0%, transparent 48%),
            linear-gradient(145deg, #080d18, #111827 55%, #080d18);
          color: white;
          font-family: Arial, sans-serif;
        }

        .splash-content {
          position: relative;
          z-index: 2;
          display: flex;
          width: 100%;
          max-width: 520px;
          flex-direction: column;
          align-items: center;
          padding: 32px 20px;
          text-align: center;
          animation: reveal 0.9s ease-out both;
        }

        .splash-glow {
          position: absolute;
          width: 280px;
          height: 280px;
          border-radius: 50%;
          filter: blur(75px);
          opacity: 0.2;
          animation: drift 5s ease-in-out infinite alternate;
        }

        .splash-glow-one {
          top: 10%;
          left: -100px;
          background: #16a34a;
        }

        .splash-glow-two {
          right: -100px;
          bottom: 8%;
          background: #f59e0b;
          animation-delay: 1s;
        }

        .splash-logo {
          display: grid;
          width: 118px;
          height: 118px;
          place-items: center;
          border: 1px solid #f5d58b;
          border-radius: 30px;
          background: linear-gradient(145deg, #f7e7ad, #9d6b20 45%, #f9e9b0 70%, #805319);
          box-shadow: 0 0 45px #eab30830, inset 0 1px 2px #fff9;
          transform-style: preserve-3d;
          animation: logoEnter 1.3s cubic-bezier(.2,.8,.2,1) both,
            logoFloat 3s ease-in-out 1.3s infinite;
        }

        .splash-logo-inner {
          display: grid;
          width: 102px;
          height: 102px;
          place-items: center;
          border: 1px solid #f8e8b7;
          border-radius: 24px;
          background: linear-gradient(145deg, #1d293c, #080d18);
          color: #f8dfa0;
          font-size: 38px;
          font-weight: 900;
          letter-spacing: -3px;
          text-shadow: 0 2px 14px #f5c76b55;
        }

        .splash-eyebrow {
          margin-top: 30px;
          color: #cbd5e1;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.34em;
        }

        .splash-title {
          margin-top: 5px;
          color: #fff1c5;
          font-size: clamp(25px, 6vw, 38px);
          font-weight: 900;
          letter-spacing: 0.045em;
          text-shadow: 0 3px 25px #f5c76b25;
        }

        .splash-divider {
          display: flex;
          gap: 7px;
          margin-top: 22px;
        }

        .splash-divider span {
          width: 36px;
          height: 3px;
          border-radius: 4px;
          background: #eab308;
          animation: lineReveal 0.7s ease-out both;
        }

        .splash-divider span:nth-child(2) {
          background: #f8fafc;
          animation-delay: 0.15s;
        }

        .splash-divider span:nth-child(3) {
          background: #16a34a;
          animation-delay: 0.3s;
        }

        .splash-credit {
          margin-top: 23px;
          color: #f5d58b;
          font-size: 18px;
          font-weight: 900;
          letter-spacing: 0.2em;
          text-shadow: 0 0 18px #f5d58b40;
        }

        .splash-subtitle {
          margin-top: 10px;
          color: #aab5c5;
          font-size: 13px;
          letter-spacing: 0.08em;
        }

        .splash-description {
          max-width: 440px;
          margin-top: 16px;
          color: #cbd5e1;
          font-size: 14px;
          line-height: 1.7;
          text-align: center;
        }

        .splash-cta {
          margin-top: 22px;
          min-height: 46px;
          border: 1px solid #f5d58b;
          border-radius: 999px;
          padding: 11px 28px;
          background: linear-gradient(135deg, #f5d58b, #d99a32);
          color: #111827;
          font-size: 14px;
          font-weight: 800;
        }

        .splash-cta:disabled {
          cursor: wait;
          opacity: 0.65;
        }

        .splash-loader {
          display: flex;
          gap: 7px;
          margin-top: 30px;
        }

        .splash-loader span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #f5d58b;
          animation: pulse 0.8s ease-in-out infinite alternate;
        }

        .splash-loader span:nth-child(2) {
          animation-delay: 0.2s;
        }

        .splash-loader span:nth-child(3) {
          animation-delay: 0.4s;
        }

        .splash-sound {
          margin-top: 22px;
          border: 1px solid #ffffff30;
          border-radius: 999px;
          padding: 8px 15px;
          color: #dbe4f0;
          font-size: 12px;
          transition: background 0.2s ease;
        }

        .splash-sound:hover {
          background: #ffffff12;
        }

        .splash-footer {
          position: absolute;
          right: 12px;
          bottom: 20px;
          left: 12px;
          color: #8491a4;
          font-size: 9px;
          letter-spacing: 0.2em;
          text-align: center;
        }

        @keyframes reveal {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes logoEnter {
          from { opacity: 0; transform: perspective(700px) rotateY(-35deg) rotateX(15deg) scale(.65); }
          to { opacity: 1; transform: perspective(700px) rotateY(0) rotateX(0) scale(1); }
        }

        @keyframes logoFloat {
          0%, 100% { transform: translateY(0) rotateY(-3deg); }
          50% { transform: translateY(-5px) rotateY(3deg); }
        }

        @keyframes drift {
          from { transform: translate3d(0, 0, 0) scale(.9); }
          to { transform: translate3d(25px, -20px, 0) scale(1.12); }
        }

        @keyframes lineReveal {
          from { opacity: 0; transform: scaleX(0); }
          to { opacity: 1; transform: scaleX(1); }
        }

        @keyframes pulse {
          from { opacity: .25; transform: scale(.8); }
          to { opacity: 1; transform: scale(1.2); }
        }

        @media (max-width: 480px) {
          .splash-screen {
            min-height: 100svh;
            min-height: 100dvh;
            padding: 20px 0 56px;
            box-sizing: border-box;
          }

          .splash-content {
            width: 100%;
            max-width: 100%;
            padding: 20px 18px;
            box-sizing: border-box;
          }

          .splash-logo {
            width: 94px;
            height: 94px;
            border-radius: 25px;
          }

          .splash-logo-inner {
            width: 80px;
            height: 80px;
            border-radius: 19px;
            font-size: 32px;
          }

          .splash-eyebrow {
            margin-top: 24px;
            font-size: 10px;
            letter-spacing: 0.25em;
          }

          .splash-title {
            max-width: 100%;
            font-size: clamp(23px, 7vw, 32px);
            letter-spacing: 0.02em;
            overflow-wrap: anywhere;
          }

          .splash-divider {
            margin-top: 18px;
          }

          .splash-divider span {
            width: 29px;
          }

          .splash-credit {
            margin-top: 20px;
            font-size: clamp(14px, 4.5vw, 17px);
            letter-spacing: 0.14em;
          }

          .splash-subtitle {
            font-size: 12px;
          }

          .splash-description {
          max-width: 440px;
          margin-top: 16px;
          color: #cbd5e1;
          font-size: 14px;
          line-height: 1.7;
          text-align: center;
        }

        .splash-cta {
          margin-top: 22px;
          min-height: 46px;
          border: 1px solid #f5d58b;
          border-radius: 999px;
          padding: 11px 28px;
          background: linear-gradient(135deg, #f5d58b, #d99a32);
          color: #111827;
          font-size: 14px;
          font-weight: 800;
        }

        .splash-cta:disabled {
          cursor: wait;
          opacity: 0.65;
        }

        .splash-loader {
            margin-top: 24px;
          }

          .splash-sound {
            margin-top: 18px;
            min-height: 40px;
          }

          .splash-footer {
            bottom: max(12px, env(safe-area-inset-bottom));
            font-size: 8px;
            letter-spacing: 0.12em;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .splash-content, .splash-logo, .splash-glow,
          .splash-divider span, .splash-loader span {
            animation: none !important;
          }
        }
      `}</style>
    </main>
  );
}


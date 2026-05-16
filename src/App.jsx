import React, { useEffect, useRef, useState, useCallback } from 'react';
import { FlappyEngine, W, H } from './engine.js';

// ─── ICONS ────────────────────────────────────────────────────────────────────
const IconPause   = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>;
const IconPlay    = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>;
const IconVolOn   = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>;
const IconVolOff  = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>;
const IconRefresh = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>;

// ─── MEDAL ────────────────────────────────────────────────────────────────────
function getMedal(s) {
  if (s >= 30) return { emoji: '🏆', label: 'LEGENDARY', color: '#FACC15', glow: 'rgba(250,204,21,0.5)' };
  if (s >= 20) return { emoji: '🥇', label: 'GOLD',      color: '#F59E0B', glow: 'rgba(245,158,11,0.5)' };
  if (s >= 10) return { emoji: '🥈', label: 'SILVER',    color: '#94A3B8', glow: 'rgba(148,163,184,0.5)' };
  if (s >= 5)  return { emoji: '🥉', label: 'BRONZE',    color: '#B45309', glow: 'rgba(180,83,9,0.4)' };
  return { emoji: '💀', label: 'KEEP TRYING', color: '#EF4444', glow: 'rgba(239,68,68,0.4)' };
}

// ─── START SCREEN ─────────────────────────────────────────────────────────────
function StartScreen({ bestScore, onTap }) {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center"
      style={{ background: 'rgba(10,10,30,0.55)', backdropFilter: 'blur(3px)' }}
    >
      <div className="glass-dark rounded-3xl px-8 py-7 flex flex-col items-center gap-5 mx-4 anim-fadein" style={{ maxWidth: 300, width: '90%' }}>
        {/* Animated bird */}
        <div style={{ fontSize: 60, lineHeight: 1, animation: 'pop 0.4s ease forwards' }}>🐦</div>

        {/* Title */}
        <div className="text-center">
          <h1
            className="font-black leading-none"
            style={{
              fontFamily: 'Poppins, sans-serif',
              fontSize: 38,
              background: 'linear-gradient(135deg, #FACC15 0%, #FB923C 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 2px 8px rgba(250,204,21,0.4))',
            }}
          >FLAPPY BIRD</h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, fontFamily: 'Poppins, sans-serif', marginTop: 2 }}>Arcade Edition</p>
        </div>

        {/* Best score */}
        {bestScore > 0 && (
          <div className="glass rounded-2xl px-6 py-2 flex items-center gap-3" style={{ width: '100%', justifyContent: 'center' }}>
            <span style={{ fontSize: 22 }}>🏆</span>
            <span style={{ color: '#FACC15', fontSize: 22, fontWeight: 800, fontFamily: 'Poppins, sans-serif' }}>{bestScore}</span>
            <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: 12, fontFamily: 'Poppins, sans-serif' }}>Best</span>
          </div>
        )}

        {/* Controls */}
        <div className="glass rounded-xl px-4 py-3 w-full text-center">
          <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 10, fontFamily: 'Poppins, sans-serif', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 6 }}>Controls</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, color: 'rgba(255,255,255,0.7)', fontSize: 12, fontFamily: 'Poppins, sans-serif' }}>
            <span>⎵ Space</span><span>👆 Tap</span><span>🖱️ Click</span>
          </div>
        </div>

        {/* Tap to play */}
        <button
          className="btn-primary w-full rounded-2xl font-black text-white"
          style={{ fontFamily: 'Poppins, sans-serif', fontSize: 18, padding: '14px 0', border: 'none', cursor: 'pointer' }}
          onClick={onTap}
        >
          🚀 TAP TO PLAY
        </button>

        <p className="anim-pulse" style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11, fontFamily: 'Poppins, sans-serif' }}>
          Avoid the pipes!
        </p>
      </div>
    </div>
  );
}

// ─── PAUSE OVERLAY ─────────────────────────────────────────────────────────────
function PauseOverlay({ onResume }) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ background: 'rgba(10,10,30,0.65)', backdropFilter: 'blur(6px)' }}
    >
      <div className="glass-dark rounded-3xl px-10 py-8 flex flex-col items-center gap-5 anim-pop">
        <div style={{ fontSize: 52 }}>⏸️</div>
        <h2 style={{ color: 'white', fontSize: 32, fontWeight: 900, fontFamily: 'Poppins, sans-serif' }}>PAUSED</h2>
        <button
          className="btn-primary rounded-2xl font-black text-white"
          style={{ fontFamily: 'Poppins, sans-serif', fontSize: 17, padding: '12px 36px', border: 'none', cursor: 'pointer' }}
          onClick={onResume}
        >▶ Resume</button>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, fontFamily: 'Poppins, sans-serif' }}>P / Escape to resume</p>
      </div>
    </div>
  );
}

// ─── GAME OVER MODAL ───────────────────────────────────────────────────────────
function GameOverModal({ score, bestScore, onRestart }) {
  const medal  = getMedal(score);
  const isNew  = score > 0 && score === bestScore;

  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ background: 'rgba(10,10,30,0.78)', backdropFilter: 'blur(10px)' }}
    >
      <div
        className="glass-dark rounded-3xl flex flex-col items-center gap-4 mx-4 anim-pop"
        style={{ padding: '28px 28px', maxWidth: 300, width: '90%' }}
      >
        <h2 style={{ color: 'white', fontSize: 30, fontWeight: 900, fontFamily: 'Poppins, sans-serif', letterSpacing: 1 }}>GAME OVER</h2>

        {/* Medal */}
        <div
          style={{
            fontSize: 60,
            filter: `drop-shadow(0 0 16px ${medal.glow})`,
            animation: 'pop 0.45s cubic-bezier(0.34,1.56,0.64,1) forwards',
          }}
        >{medal.emoji}</div>

        <div style={{ color: medal.color, fontSize: 14, fontWeight: 700, fontFamily: 'Poppins, sans-serif', letterSpacing: 2 }}>
          {medal.label}
        </div>

        {isNew && (
          <div
            className="anim-glow rounded-full px-4 py-1"
            style={{
              background: 'linear-gradient(135deg, #FACC15, #FB923C)',
              color: '#0F172A', fontSize: 13, fontWeight: 800,
              fontFamily: 'Poppins, sans-serif', letterSpacing: 1,
            }}
          >🎉 NEW BEST!</div>
        )}

        {/* Score row */}
        <div className="glass rounded-2xl w-full" style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-around' }}>
          <div className="text-center">
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10, fontFamily: 'Poppins, sans-serif', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 4 }}>SCORE</p>
            <p style={{ color: 'white', fontSize: 42, fontWeight: 900, fontFamily: 'Poppins, sans-serif', lineHeight: 1 }}>{score}</p>
          </div>
          <div style={{ width: 1, height: 50, background: 'rgba(255,255,255,0.15)' }} />
          <div className="text-center">
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10, fontFamily: 'Poppins, sans-serif', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 4 }}>BEST</p>
            <p style={{ color: '#FACC15', fontSize: 42, fontWeight: 900, fontFamily: 'Poppins, sans-serif', lineHeight: 1 }}>{bestScore}</p>
          </div>
        </div>

        {/* Restart */}
        <button
          className="btn-danger w-full rounded-2xl font-black text-white anim-shake"
          style={{ fontFamily: 'Poppins, sans-serif', fontSize: 18, padding: '14px 0', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}
          onClick={onRestart}
        >
          <IconRefresh /> Play Again
        </button>
      </div>
    </div>
  );
}

// ─── HUD CONTROLS (pause + sound buttons) ─────────────────────────────────────
function HudControls({ state, soundOn, onPause, onSound }) {
  if (state !== 'playing' && state !== 'paused') return null;
  return (
    <div style={{ position: 'absolute', top: 14, right: 14, display: 'flex', gap: 8, zIndex: 10 }}>
      <button
        className="btn-icon rounded-xl text-white"
        style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer' }}
        onClick={onPause}
      >
        {state === 'paused' ? <IconPlay /> : <IconPause />}
      </button>
      <button
        className="btn-icon rounded-xl text-white"
        style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer' }}
        onClick={onSound}
      >
        {soundOn ? <IconVolOn /> : <IconVolOff />}
      </button>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const wrapRef   = useRef(null);

  const [uiState,    setUiState]   = useState('start');
  const [score,      setScore]     = useState(0);
  const [bestScore,  setBestScore] = useState(() => parseInt(localStorage.getItem('flappy_best') || '0'));
  const [soundOn,    setSoundOn]   = useState(true);
  const [scale,      setScale]     = useState(1);

  // Responsive scale
  useEffect(() => {
    const update = () => {
      const sw = window.innerWidth, sh = window.innerHeight;
      setScale(Math.min(sw / W, sh / H, 1.4));
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Build engine once canvas is ready
  useEffect(() => {
    if (!canvasRef.current) return;
    const engine = new FlappyEngine(canvasRef.current, (event, data) => {
      if (event === 'playing') setUiState('playing');
      if (event === 'paused')  setUiState('paused');
      if (event === 'start')   { setUiState('start'); setScore(0); }
      if (event === 'score')   { setScore(data.score); }
      if (event === 'dead')    { setUiState('dead'); setScore(data.score); setBestScore(data.bestScore); }
    });
    engineRef.current = engine;
    return () => engine.destroy();
  }, []);

  // Keyboard
  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (uiState !== 'paused' && uiState !== 'dead') {
          engineRef.current?.flap();
        }
      }
      if (e.code === 'KeyP' || e.code === 'Escape') {
        if (uiState === 'playing' || uiState === 'paused') {
          engineRef.current?.pause();
        }
      }
      if (e.code === 'KeyR' && uiState === 'dead') {
        engineRef.current?.reset();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [uiState]);

  const handleCanvasTap = useCallback((e) => {
    e.preventDefault();
    if (uiState === 'dead' || uiState === 'paused') return;
    engineRef.current?.flap();
  }, [uiState]);

  const handlePause  = useCallback((e) => { e.stopPropagation(); engineRef.current?.pause(); }, []);
  const handleSound  = useCallback((e) => {
    e.stopPropagation();
    setSoundOn(s => {
      const next = !s;
      engineRef.current?.setSound(next);
      return next;
    });
  }, []);
  const handleStart  = useCallback(() => { engineRef.current?.flap(); }, []);
  const handleRestart = useCallback(() => { engineRef.current?.reset(); }, []);
  const handleResume = useCallback(() => { engineRef.current?.pause(); }, []);

  return (
    <div
      style={{
        width: '100vw', height: '100vh',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'radial-gradient(ellipse at 50% 40%, #1E293B 0%, #0a0a1a 100%)',
        overflow: 'hidden',
      }}
    >
      {/* Ambient glow behind game */}
      <div style={{
        position: 'absolute',
        width: 500, height: 500, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(14,165,233,0.1) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Game wrapper */}
      <div
        ref={wrapRef}
        style={{
          position: 'relative',
          width: W, height: H,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
          borderRadius: 24,
          overflow: 'hidden',
          boxShadow: '0 40px 100px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.08)',
          cursor: (uiState === 'dead' || uiState === 'paused') ? 'default' : 'pointer',
        }}
        onMouseDown={handleCanvasTap}
        onTouchStart={handleCanvasTap}
      >
        {/* Canvas — game renders here every frame */}
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          style={{ display: 'block', width: '100%', height: '100%' }}
        />

        {/* HUD buttons */}
        <HudControls
          state={uiState}
          soundOn={soundOn}
          onPause={handlePause}
          onSound={handleSound}
        />

        {/* Sound button on start */}
        {uiState === 'start' && (
          <div style={{ position: 'absolute', top: 14, right: 14, zIndex: 20 }}>
            <button
              className="btn-icon rounded-xl text-white"
              style={{ width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer' }}
              onClick={handleSound}
              onMouseDown={e => e.stopPropagation()}
            >
              {soundOn ? <IconVolOn /> : <IconVolOff />}
            </button>
          </div>
        )}

        {/* UI overlays */}
        {uiState === 'start' && (
          <StartScreen bestScore={bestScore} onTap={handleStart} />
        )}
        {uiState === 'paused' && (
          <PauseOverlay onResume={handleResume} />
        )}
        {uiState === 'dead' && (
          <GameOverModal score={score} bestScore={bestScore} onRestart={handleRestart} />
        )}
      </div>
    </div>
  );
}

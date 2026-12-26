import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, Hand, Sparkles } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import {
  computeCardTilt,
  computeScrubberPoint,
  stepSpotlightState,
  type SpotlightState,
} from '../utils/portfolioLogic';

type ViewMode = 'spotlight' | 'suit' | 'cyberpunk';

export function PortraitReveal() {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const revealLayerRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const warpRingRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const turbulenceRef = useRef<SVGFETurbulenceElement | null>(null);

  const [mode, setMode] = useState<ViewMode>('spotlight');
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [primaryFailed, setPrimaryFailed] = useState(false);
  const [secondaryFailed, setSecondaryFailed] = useState(false);
  const [mobileRevealed, setMobileRevealed] = useState(false);
  const [scrubberValue, setScrubberValue] = useState(0);

  const modeRef = useRef<ViewMode>('spotlight');
  const activeRef = useRef(false);
  const targetRef = useRef<SpotlightState>({ x: 240, y: 220, radius: 0, opacity: 0 });
  const currentRef = useRef<SpotlightState>({ x: 240, y: 220, radius: 0, opacity: 0 });
  const tiltTargetRef = useRef({ rx: 0, ry: 0 });
  const tiltCurrentRef = useRef({ rx: 0, ry: 0 });
  const touchGestureRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    wasOpen: boolean;
    moved: boolean;
  } | null>(null);
  const suppressNextClickRef = useRef(false);

  useEffect(() => {
    modeRef.current = mode;
    if (mode === 'cyberpunk') {
      activeRef.current = true;
      const rect = frameRef.current?.getBoundingClientRect();
      const cx = (rect?.width ?? 480) / 2;
      const cy = (rect?.height ?? 480) / 2;
      const fullR = Math.hypot(cx, cy) * 1.15;
      targetRef.current = { x: cx, y: cy, radius: fullR, opacity: 1 };
      setMobileRevealed(true);
      setScrubberValue(100);
    } else if (mode === 'suit') {
      activeRef.current = false;
      targetRef.current = { ...targetRef.current, radius: 0, opacity: 0 };
      setMobileRevealed(false);
      setScrubberValue(0);
    } else if (mode === 'spotlight') {
      if (!activeRef.current) {
        targetRef.current = { ...targetRef.current, radius: 0, opacity: 0 };
        setScrubberValue(0);
      } else {
        const rect = frameRef.current?.getBoundingClientRect();
        const cx = (rect?.width ?? 480) * 0.5;
        const cy = (rect?.height ?? 480) * 0.44;
        targetRef.current = {
          x: cx,
          y: cy,
          radius: Math.max(108, Math.min(156, (rect?.width ?? 468) * 0.34)),
          opacity: 1,
        };
        setScrubberValue(50);
      }
    }
  }, [mode]);

  useEffect(() => {
    const media = window.matchMedia('(hover: none), (pointer: coarse)');
    const sync = () => setIsTouchDevice(media.matches);
    sync();
    media.addEventListener?.('change', sync);
    return () => media.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      const isActive = activeRef.current || modeRef.current === 'cyberpunk';
      if (prefersReduced) {
        currentRef.current = { ...targetRef.current };
        tiltCurrentRef.current = { rx: 0, ry: 0 };
      } else {
        currentRef.current = stepSpotlightState(currentRef.current, targetRef.current, dt, isActive);
        const tDamp = 1 - Math.exp(-8 * dt);
        tiltCurrentRef.current.rx += (tiltTargetRef.current.rx - tiltCurrentRef.current.rx) * tDamp;
        tiltCurrentRef.current.ry += (tiltTargetRef.current.ry - tiltCurrentRef.current.ry) * tDamp;
      }

      const { x, y, radius, opacity } = currentRef.current;

      if (revealLayerRef.current) {
        revealLayerRef.current.style.clipPath = `circle(${Math.max(0, radius).toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
        revealLayerRef.current.style.opacity = opacity < 0.004 ? '0' : Math.min(1, opacity * 1.12).toFixed(3);
      }

      const showRing = modeRef.current !== 'cyberpunk' && radius > 4 && opacity > 0.02;
      if (ringRef.current) {
        const d = radius * 2;
        ringRef.current.style.width = `${d.toFixed(1)}px`;
        ringRef.current.style.height = `${d.toFixed(1)}px`;
        ringRef.current.style.transform = `translate3d(${(x - radius).toFixed(1)}px, ${(y - radius).toFixed(1)}px, 0)`;
        ringRef.current.style.opacity = showRing ? opacity.toFixed(3) : '0';
      }

      if (warpRingRef.current) {
        const wr = radius + 7;
        const wd = wr * 2;
        warpRingRef.current.style.width = `${wd.toFixed(1)}px`;
        warpRingRef.current.style.height = `${wd.toFixed(1)}px`;
        warpRingRef.current.style.transform = `translate3d(${(x - wr).toFixed(1)}px, ${(y - wr).toFixed(1)}px, 0) rotate(${(elapsed * 26).toFixed(1)}deg)`;
        warpRingRef.current.style.opacity = showRing ? (opacity * 0.78).toFixed(3) : '0';
      }

      if (turbulenceRef.current && showRing && !prefersReduced) {
        const fx = (0.016 + Math.sin(elapsed * 1.9) * 0.003).toFixed(4);
        const fy = (0.022 + Math.cos(elapsed * 1.6) * 0.004).toFixed(4);
        turbulenceRef.current.setAttribute('baseFrequency', `${fx} ${fy}`);
      }

      if (tiltRef.current) {
        tiltRef.current.style.transform = `perspective(1200px) rotateX(${tiltCurrentRef.current.rx.toFixed(2)}deg) rotateY(${tiltCurrentRef.current.ry.toFixed(2)}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const getRadiusForRect = (width: number, forTouch = false) =>
    forTouch
      ? Math.max(94, Math.min(148, width * 0.36))
      : Math.max(96, Math.min(156, width * 0.31));

  const updatePointerTarget = (clientX: number, clientY: number, forTouch = false) => {
    const frame = frameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, clientY - rect.top));

    if (modeRef.current === 'spotlight') {
      activeRef.current = true;
      targetRef.current = { x, y, radius: getRadiusForRect(rect.width, forTouch), opacity: 1 };
    }

    const tilt = computeCardTilt(clientX, clientY, rect, forTouch ? 3.5 : 5);
    tiltTargetRef.current = { rx: tilt.rotateX, ry: tilt.rotateY };
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if (modeRef.current === 'suit') return;
    const rect = frameRef.current?.getBoundingClientRect();
    if (rect && !activeRef.current && modeRef.current === 'spotlight') {
      const startX = e.clientX - rect.left;
      const startY = e.clientY - rect.top;
      currentRef.current = {
        x: startX,
        y: startY,
        radius: Math.max(8, currentRef.current.radius),
        opacity: currentRef.current.opacity,
      };
    }
    updatePointerTarget(e.clientX, e.clientY, false);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'touch') return;
    if (modeRef.current === 'suit') {
      setMode('cyberpunk');
      suppressNextClickRef.current = true;
      return;
    }
    if (modeRef.current === 'cyberpunk') {
      setMode('suit');
      suppressNextClickRef.current = true;
      return;
    }

    const rect = frameRef.current?.getBoundingClientRect();
    touchGestureRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      wasOpen: activeRef.current && mobileRevealed,
      moved: false,
    };

    if (rect && !activeRef.current) {
      const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
      const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
      currentRef.current = {
        x,
        y,
        radius: Math.max(12, currentRef.current.radius),
        opacity: currentRef.current.opacity,
      };
    }
    updatePointerTarget(e.clientX, e.clientY, true);
    setMobileRevealed(true);
    if (rect && rect.width > 0) {
      setScrubberValue(Math.round(((e.clientX - rect.left) / rect.width) * 100));
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') {
      const gesture = touchGestureRef.current;
      if (gesture && gesture.pointerId === e.pointerId) {
        const dist = Math.hypot(e.clientX - gesture.startX, e.clientY - gesture.startY);
        if (dist > 6) {
          gesture.moved = true;
        }
      }
      if (modeRef.current !== 'spotlight') return;
      updatePointerTarget(e.clientX, e.clientY, true);
      if (!mobileRevealed) setMobileRevealed(true);
      const rect = frameRef.current?.getBoundingClientRect();
      if (rect && rect.width > 0) {
        setScrubberValue(Math.max(1, Math.min(100, Math.round(((e.clientX - rect.left) / rect.width) * 100))));
      }
      return;
    }
    updatePointerTarget(e.clientX, e.clientY, false);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'touch') return;
    tiltTargetRef.current = { rx: 0, ry: 0 };
    const gesture = touchGestureRef.current;
    touchGestureRef.current = null;
    if (!gesture || modeRef.current !== 'spotlight') return;

    suppressNextClickRef.current = true;
    window.setTimeout(() => {
      suppressNextClickRef.current = false;
    }, 350);

    if (gesture.moved) {
      // User dragged their finger — leave the spotlight open right where they stopped
      setMobileRevealed(true);
      return;
    }

    if (gesture.wasOpen) {
      // Second tap closes the spotlight cleanly
      activeRef.current = false;
      targetRef.current = { ...targetRef.current, radius: 0, opacity: 0 };
      setMobileRevealed(false);
      setScrubberValue(0);
    } else {
      // First tap opens the spotlight right where they tapped
      const rect = frameRef.current?.getBoundingClientRect();
      if (rect) {
        const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
        const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
        activeRef.current = true;
        targetRef.current = {
          x,
          y,
          radius: getRadiusForRect(rect.width, true),
          opacity: 1,
        };
        setScrubberValue(Math.max(1, Math.min(100, Math.round((x / Math.max(1, rect.width)) * 100))));
      }
      setMobileRevealed(true);
    }
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    tiltTargetRef.current = { rx: 0, ry: 0 };
    if (e.pointerType === 'touch') return;
    if (modeRef.current === 'spotlight') {
      activeRef.current = false;
      targetRef.current = { ...targetRef.current, radius: 0, opacity: 0 };
      setScrubberValue(0);
    }
  };

  const handleClickToggle = () => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    if (mode === 'suit') {
      setMode('cyberpunk');
      return;
    }
    if (mode === 'cyberpunk') {
      setMode('suit');
      return;
    }
    const rect = frameRef.current?.getBoundingClientRect();
    const next = !mobileRevealed;
    setMobileRevealed(next);
    if (next && rect) {
      activeRef.current = true;
      targetRef.current = {
        x: rect.width * 0.5,
        y: rect.height * 0.44,
        radius: Math.max(115, rect.width * 0.39),
        opacity: 1,
      };
      setScrubberValue(50);
    } else {
      activeRef.current = false;
      targetRef.current = { ...targetRef.current, radius: 0, opacity: 0 };
      setScrubberValue(0);
    }
  };

  const handleScrubberChange = (rawVal: number) => {
    setScrubberValue(rawVal);
    if (modeRef.current !== 'spotlight') {
      setMode('spotlight');
    }
    if (rawVal <= 2) {
      activeRef.current = false;
      targetRef.current = { ...targetRef.current, radius: 0, opacity: 0 };
      setMobileRevealed(false);
      return;
    }
    const rect = frameRef.current?.getBoundingClientRect();
    const w = rect?.width ?? 360;
    const h = rect?.height ?? 360;
    const pt = computeScrubberPoint(rawVal, w, h);
    activeRef.current = true;
    setMobileRevealed(true);
    targetRef.current = {
      x: pt.x,
      y: pt.y,
      radius: getRadiusForRect(w, true),
      opacity: 1,
    };
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClickToggle();
    }
  };

  return (
    <div className="flex flex-col items-center lg:items-end gap-4 w-full">
      <svg className="sr-only" aria-hidden="true" width="0" height="0">
        <defs>
          <filter id="spotlight-warp" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              ref={turbulenceRef}
              type="fractalNoise"
              baseFrequency="0.016 0.022"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="9" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>

      {/* Studio-framed portrait with subtle slate-navy backing plate */}
      <div
        ref={tiltRef}
        className="relative w-full max-w-[468px] will-change-transform"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-3 -right-3 top-3 left-3 -z-10 rounded-[12px] border border-[#cbd5e1] bg-[#e2e8f0]/80"
        />

        <div
          ref={frameRef}
          role="button"
          tabIndex={0}
          aria-label="Interactive dual-identity portrait. Hover, tap, or drag across the portrait to reveal the cyberpunk anime character."
          data-testid="portrait-reveal"
          data-reveal-mode={mode}
          data-revealed={String(mode === 'cyberpunk' || mobileRevealed)}
          data-cursor="reveal"
          onPointerEnter={handlePointerEnter}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          onClick={handleClickToggle}
          onKeyDown={handleKeyDown}
          className="group relative aspect-square w-full overflow-hidden rounded-[12px] border border-[#cbd5e1] bg-[#1e293b] shadow-[0_24px_50px_-24px_rgba(15,23,42,0.34)] select-none touch-pan-y"
        >
          {/* Base Layer: Professional 3D Portrait in Black Suit */}
          {!primaryFailed ? (
            <img
              src={PROFILE.primaryPortrait}
              alt="Deepesh Narayan Prasad stylized 3D portrait in a black suit with glasses"
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              draggable={false}
              onError={() => setPrimaryFailed(true)}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0f172a] p-8 text-center">
              <span className="font-display text-2xl font-bold text-white">{PROFILE.displayName}</span>
              <span className="mt-2 text-sm text-slate-300">Professional 3D Portrait</span>
            </div>
          )}

          {/* Reveal Layer: Cyberpunk Anime Portrait inside spotlight */}
          <div
            ref={revealLayerRef}
            data-testid="portrait-reveal-layer"
            className="pointer-events-none absolute inset-0 will-change-[clip-path,opacity]"
            style={{
              clipPath: 'circle(0px at 50% 45%)',
              opacity: 0,
            }}
          >
            {!secondaryFailed ? (
              <img
                src={PROFILE.revealPortrait}
                alt="Deepesh Narayan Prasad anime cyberpunk portrait without glasses"
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="async"
                draggable={false}
                onError={() => setSecondaryFailed(true)}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0d152a] p-8 text-center">
                <span className="font-display text-2xl font-bold text-white">Cyberpunk Identity</span>
              </div>
            )}
          </div>

          {/* Royal Blue → Sky Cyan → Teal optical shimmer perimeter */}
          <div
            ref={warpRingRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 rounded-full will-change-transform"
            style={{
              opacity: 0,
              filter: 'url(#spotlight-warp)',
              background:
                'conic-gradient(from 0deg, rgba(37,99,235,0.95), rgba(255,255,255,0.92), rgba(56,189,248,0.9), rgba(13,148,136,0.92), rgba(37,99,235,0.95))',
              WebkitMaskImage: 'radial-gradient(closest-side, transparent 87%, black 93%, transparent 100%)',
              maskImage: 'radial-gradient(closest-side, transparent 87%, black 93%, transparent 100%)',
            }}
          />

          {/* Crisp white spotlight lens rim */}
          <div
            ref={ringRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 rounded-full will-change-transform"
            style={{
              opacity: 0,
              border: '2px solid rgba(255, 255, 255, 0.94)',
              boxShadow: '0 0 20px rgba(37, 99, 235, 0.45), inset 0 0 18px rgba(15, 23, 42, 0.2)',
            }}
          />

          {/* Scrim for crisp bottom caption */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
            style={{
              background: 'linear-gradient(to top, rgba(15, 23, 42, 0.86) 0%, rgba(15, 23, 42, 0.24) 60%, transparent 100%)',
            }}
          />

          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-4 pb-3.5 text-xs text-white sm:px-5 sm:pb-4">
            <span className="font-semibold tracking-wide">
              {mode === 'cyberpunk' ? 'Creative Cyberpunk Identity' : 'Professional 3D Identity'}
            </span>
            <span className="flex items-center gap-1.5 text-[#7dd3fc]">
              {mode === 'cyberpunk' ? (
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              ) : isTouchDevice && mode === 'spotlight' ? (
                <Hand className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="font-medium">
                {mode === 'cyberpunk'
                  ? 'Pinned'
                  : mode === 'suit'
                    ? 'Locked'
                    : isTouchDevice
                      ? mobileRevealed
                        ? 'Drag or tap again'
                        : 'Tap or drag to reveal'
                      : 'Hover or drag'}
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Spotlight Scrubber (effortless mobile & desktop lens sweep) */}
      {mode === 'spotlight' && (
        <div className="flex w-full max-w-[468px] items-center gap-3 rounded-[8px] border border-[#e2e8f0] bg-white px-3.5 py-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <label
            htmlFor="portrait-spotlight-scrubber"
            className="shrink-0 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#475569]"
          >
            Lens
          </label>
          <input
            id="portrait-spotlight-scrubber"
            type="range"
            min={0}
            max={100}
            value={scrubberValue}
            aria-label="Slide to sweep the cyberpunk spotlight across the portrait"
            onChange={(e) => handleScrubberChange(Number(e.target.value))}
            className="spotlight-scrubber h-1.5 w-full cursor-pointer appearance-none rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb]/45 focus-visible:ring-offset-2"
            style={{
              background: `linear-gradient(to right, #2563eb 0%, #0d9488 ${scrubberValue}%, #e2e8f0 ${scrubberValue}%, #e2e8f0 100%)`,
            }}
          />
          <span className="w-9 shrink-0 text-right font-mono text-[11px] font-semibold tabular-nums text-[#2563eb]">
            {scrubberValue}%
          </span>
        </div>
      )}

      {/* Clean segmented mode selector */}
      <div
        className="flex w-full max-w-[468px] items-center justify-between rounded-[8px] border border-[#e2e8f0] bg-white p-1 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
        role="group"
        aria-label="Portrait display mode"
      >
        {(
          [
            { id: 'suit', label: 'Black Suit' },
            { id: 'spotlight', label: 'Spotlight Reveal' },
            { id: 'cyberpunk', label: 'Cyberpunk' },
          ] as Array<{ id: ViewMode; label: string }>
        ).map((item) => {
          const isActive = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              aria-pressed={isActive}
              data-cursor="button"
              className={`relative flex-1 whitespace-nowrap rounded-[6px] px-3 py-2 text-xs font-semibold tracking-wide transition-colors active:scale-[0.98] ${
                isActive ? 'text-white' : 'text-[#475569] hover:text-[#0f172a]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="portraitModeActiveBg"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-[6px] bg-[#0f172a]"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

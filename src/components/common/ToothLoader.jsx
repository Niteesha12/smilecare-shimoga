import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export default function ToothLoader({ onComplete }) {
  const reducedMotion = useReducedMotion();
  const [phase, setPhase] = useState('drawing'); // 'drawing' | 'sparkle' | 'done'

  useEffect(() => {
    if (reducedMotion) {
      setPhase('done');
      onComplete?.();
      return;
    }

    const t1 = setTimeout(() => setPhase('sparkle'), 780);
    const t2 = setTimeout(() => {
      setPhase('done');
      onComplete?.();
    }, 1350);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [reducedMotion, onComplete]);

  if (phase === 'done') return null;

  const sparkles = [
    { x: -58, y: -44, delay: 0 },
    { x: 58, y: -40, delay: 0.05 },
    { x: -64, y: 20, delay: 0.08 },
    { x: 64, y: 22, delay: 0.04 },
    { x: 0, y: -68, delay: 0.02 },
    { x: -34, y: 58, delay: 0.06 },
    { x: 38, y: 56, delay: 0.09 },
  ];

  return (
    <AnimatePresence>
      <motion.div
        key="tooth-loader"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.04 }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
        className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-navy-950 text-white"
        aria-label="Loading SmileCare Shimoga"
      >
        <div className="relative flex items-center justify-center">
          {/* Glowing aura */}
          <motion.div
            animate={{
              scale: phase === 'sparkle' ? [1, 1.45, 1.2] : [0.9, 1.08, 1],
              opacity: phase === 'sparkle' ? [0.4, 0.85, 0] : 0.35,
            }}
            transition={{ duration: 0.6 }}
            className="absolute h-44 w-44 rounded-full bg-gradient-to-tr from-aqua/40 to-electric/40 blur-2xl"
          />

          {/* SVG stroke-drawing tooth */}
          <svg
            viewBox="0 0 120 120"
            className="relative z-10 h-28 w-28 drop-shadow-[0_0_24px_rgba(20,224,195,0.55)]"
            fill="none"
          >
            <defs>
              <linearGradient id="loaderStroke" x1="20" y1="15" x2="100" y2="105" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#14E0C3" />
                <stop offset="55%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#F5C26B" />
              </linearGradient>
            </defs>
            <motion.path
              d="M42 22C30 22 23 32 23 46C23 61 31 74 35 93C36.6 100 42 103 46.5 100C51.5 97 54 81 60 81C66 81 68.5 97 73.5 100C78 103 83.4 100 85 93C89 74 97 61 97 46C97 32 90 22 78 22C70 22 65.5 27 60 27C54.5 27 50 22 42 22Z"
              stroke="url(#loaderStroke)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, fillOpacity: 0 }}
              animate={{
                pathLength: 1,
                fill: 'rgba(20, 224, 195, 0.14)',
                fillOpacity: phase === 'sparkle' ? 1 : 0.25,
              }}
              transition={{ duration: 0.72, ease: 'easeInOut' }}
            />
          </svg>

          {/* Sparkle burst */}
          {phase === 'sparkle' &&
            sparkles.map((sp, i) => (
              <motion.span
                key={i}
                initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                animate={{ x: sp.x, y: sp.y, scale: [0, 1.3, 0], opacity: [1, 1, 0] }}
                transition={{ duration: 0.52, delay: sp.delay, ease: 'easeOut' }}
                className="absolute h-2.5 w-2.5 rounded-full bg-gold shadow-[0_0_12px_#F5C26B]"
              />
            ))}
        </div>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mt-5 font-display text-xl tracking-wide text-slate-100"
        >
          SmileCare <span className="text-aqua">Shimoga</span>
        </motion.p>
      </motion.div>
    </AnimatePresence>
  );
}

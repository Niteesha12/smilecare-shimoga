import React, { useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export default function TiltCard({ children, className = '', maxTilt = 7 }) {
  const cardRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const [style, setStyle] = useState({
    transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg)',
    glowX: 50,
    glowY: 50,
    hovering: false,
  });

  const handleMove = (e) => {
    if (reducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * maxTilt * 2;
    const rotateX = (0.5 - y) * maxTilt * 2;

    setStyle({
      transform: `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(4px)`,
      glowX: Math.round(x * 100),
      glowY: Math.round(y * 100),
      hovering: true,
    });
  };

  const handleLeave = () => {
    setStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)',
      glowX: 50,
      glowY: 50,
      hovering: false,
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform: style.transform,
        transition: style.hovering ? 'transform 0.1s ease-out' : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`relative overflow-hidden ${className}`}
    >
      {/* Moving light-shine on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
        style={{
          opacity: style.hovering && !reducedMotion ? 1 : 0,
          background: `radial-gradient(380px circle at ${style.glowX}% ${style.glowY}%, rgba(20, 224, 195, 0.16), transparent 65%)`,
        }}
      />
      {children}
    </div>
  );
}

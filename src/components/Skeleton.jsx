// src/components/Skeleton.jsx
import React from 'react';

export default function Skeleton({ width, height, borderRadius = 'var(--radius-sm)', className = '' }) {
  const style = {
    width: width || '100%',
    height: height || '20px',
    borderRadius: borderRadius,
    backgroundColor: 'var(--bg-secondary)',
    backgroundImage: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.05), transparent)',
    backgroundSize: '200% 100%',
    animation: 'pulse 1.5s infinite linear',
  };

  return <div style={style} className={`skeleton ${className}`} />;
}

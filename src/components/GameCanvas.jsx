import React, { useEffect, useRef } from 'react';

export function GameCanvas({ multiplier, crashed }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = crashed ? '#1f2937' : '#0f172a';
    ctx.fillRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height * 0.3;

    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, crashed ? '#7f1d1d' : '#1e40af');
    gradient.addColorStop(1, crashed ? '#991b1b' : '#3b82f6');

    ctx.fillStyle = gradient;
    ctx.beginPath();

    const angle = (multiplier - 1) * 2;
    const controlX = centerX + Math.cos(angle) * 100;
    const controlY = centerY - Math.sin(angle) * 200;

    ctx.moveTo(centerX, height);
    ctx.quadraticCurveTo(controlX, controlY, centerX + 50, 50);
    ctx.lineTo(centerX - 50, 50);
    ctx.quadraticCurveTo(centerX - Math.cos(angle) * 100, controlY, centerX, height);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${multiplier.toFixed(2)}x`, centerX, centerY + 100);

    if (crashed) {
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 32px Arial';
      ctx.fillText('CRASHED', centerX, height - 50);
    }
  }, [multiplier, crashed]);

  return (
    <canvas
      ref={canvasRef}
      width={500}
      height={400}
      className="w-full max-w-2xl mx-auto bg-slate-900 rounded-lg border border-slate-700"
    />
  );
}

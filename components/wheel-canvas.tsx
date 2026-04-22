'use client';

import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Prize, COLORS } from '@/lib/types';

interface WheelCanvasProps {
  prizes: Prize[];
  isSpinning: boolean;
  targetPrizeIndex?: number;
  onSpinComplete?: (prizeIndex: number) => void;
}

const CANVAS_SIZE = 600;

export const WheelCanvas: React.FC<WheelCanvasProps> = ({
  prizes,
  isSpinning,
  targetPrizeIndex = 0,
  onSpinComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotation, setRotation] = useState(0);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const startRotationRef = useRef<number>(0);
  const targetRotationRef = useRef<number>(0);
  const hasCompletedRef = useRef(false);
  const rotationRef = useRef(0);
  const onSpinCompleteRef = useRef(onSpinComplete);
  const targetIndexRef = useRef(targetPrizeIndex);

  // Keep refs in sync
  useEffect(() => { onSpinCompleteRef.current = onSpinComplete; }, [onSpinComplete]);
  useEffect(() => { targetIndexRef.current = targetPrizeIndex; }, [targetPrizeIndex]);

  // Equal slice angles for visual display (probability is handled by spin logic)
  const sliceAngles = useMemo(() => {
    if (prizes.length === 0) return [];
    const equalAngle = (Math.PI * 2) / prizes.length;
    return prizes.map(() => equalAngle);
  }, [prizes]);

  // Draw the wheel STATICALLY (no rotation baked in — rotation is via CSS transform)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = CANVAS_SIZE;
    canvas.height = CANVAS_SIZE;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const center = CANVAS_SIZE / 2;
    const outerRadius = center - 20;
    const innerRadius = 38;

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    if (prizes.length === 0) return;

    // ===== Draw outer decorative ring =====
    ctx.beginPath();
    ctx.arc(center, center, outerRadius + 12, 0, Math.PI * 2);
    const rimGrad = ctx.createRadialGradient(center, center, outerRadius + 2, center, center, outerRadius + 14);
    rimGrad.addColorStop(0, '#34495e');
    rimGrad.addColorStop(0.5, '#2c3e50');
    rimGrad.addColorStop(1, '#1a252f');
    ctx.fillStyle = rimGrad;
    ctx.fill();

    // Small decorative dots on the rim
    const dotCount = Math.max(prizes.length * 3, 24);
    for (let i = 0; i < dotCount; i++) {
      const angle = (i / dotCount) * Math.PI * 2;
      const dotX = center + (outerRadius + 7) * Math.cos(angle);
      const dotY = center + (outerRadius + 7) * Math.sin(angle);
      ctx.beginPath();
      ctx.arc(dotX, dotY, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? '#f1c40f' : '#ecf0f1';
      ctx.fill();
    }

    // ===== Draw slices =====
    let currentAngle = -Math.PI / 2; // Start from 12 o'clock

    prizes.forEach((prize, index) => {
      const angle = sliceAngles[index];
      const startAngle = currentAngle;
      const endAngle = startAngle + angle;

      // Slice fill
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, outerRadius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = COLORS[index % COLORS.length];
      ctx.fill();

      // Slice border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // ===== Text label =====
      const sliceDeg = (angle * 180) / Math.PI;
      if (sliceDeg > 1.5) {
        ctx.save();
        ctx.translate(center, center);
        ctx.rotate(startAngle + angle / 2);

        // Font size based on slice size
        let fontSize = 14;
        if (sliceDeg < 15) fontSize = 10;
        else if (sliceDeg < 25) fontSize = 12;
        else if (sliceDeg < 35) fontSize = 13;

        ctx.font = `bold ${fontSize}px 'Segoe UI', Arial, sans-serif`;
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = 3;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 1;

        const textRadius = outerRadius - 18;
        const maxTextWidth = textRadius - innerRadius - 15;

        // Show only the item name (no percentage)
        let displayText = prize.name;

        // Truncate if needed
        while (ctx.measureText(displayText).width > maxTextWidth && displayText.length > 3) {
          displayText = displayText.slice(0, -4) + '…';
        }

        ctx.fillText(displayText, textRadius, 0);
        ctx.restore();
      }

      currentAngle = endAngle;
    });

    // ===== Outer ring border =====
    ctx.beginPath();
    ctx.arc(center, center, outerRadius, 0, Math.PI * 2);
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 4;
    ctx.stroke();

    // ===== Tick marks at slice boundaries =====
    currentAngle = -Math.PI / 2;
    for (let i = 0; i < prizes.length; i++) {
      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(currentAngle);

      ctx.beginPath();
      ctx.moveTo(outerRadius - 8, 0);
      ctx.lineTo(outerRadius + 2, 0);
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 3;
      ctx.shadowColor = 'transparent';
      ctx.stroke();
      ctx.restore();

      currentAngle += sliceAngles[i];
    }

    // ===== Center circle =====
    ctx.beginPath();
    ctx.arc(center, center, innerRadius, 0, Math.PI * 2);
    const grad = ctx.createRadialGradient(center - 5, center - 5, 0, center, center, innerRadius);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.6, '#f7f7f7');
    grad.addColorStop(1, '#e0e0e0');
    ctx.fillStyle = grad;
    ctx.shadowColor = 'rgba(0,0,0,0.2)';
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Center text
    ctx.fillStyle = '#2c3e50';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('QUAY', center, center - 8);
    ctx.fillText('NGAY', center, center + 10);
  }, [prizes, sliceAngles]);

  // ===== Spin animation =====
  useEffect(() => {
    if (!isSpinning) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      return;
    }

    hasCompletedRef.current = false;
    startTimeRef.current = Date.now();
    startRotationRef.current = rotationRef.current;

    const target = targetIndexRef.current;

    // Calculate the angle of the target prize's midpoint from top (degrees)
    let prizeStartAngle = 0;
    for (let i = 0; i < target; i++) {
      prizeStartAngle += sliceAngles[i];
    }
    const prizeMidAngle = prizeStartAngle + sliceAngles[target] / 2;
    const prizeMidDegrees = (prizeMidAngle * 180) / Math.PI;

    // To land on target: wheel must rotate so target's midpoint reaches top (pointer)
    // CSS rotate(X deg) clockwise => what was at angle X from top is now at top
    // Wait no: CSS rotate(X) rotates the wheel clockwise, so the pointer (fixed at top)
    // ends up at the _original_ position that was at angle (360 - X) from top.
    // Actually: the wheel rotates clockwise by X. The pointer stays at top.
    // The point originally at 12 o'clock moves to X° clockwise.
    // So the pointer points to what was originally at (360 - X)° clockwise from top.
    // We want the pointer to point to prizeMidDegrees from top.
    // So: 360 - X ≡ prizeMidDegrees => X ≡ 360 - prizeMidDegrees

    const landingAngle = ((360 - prizeMidDegrees) % 360 + 360) % 360;

    // Delta from current normalized position
    const normalizedCurrent = ((startRotationRef.current % 360) + 360) % 360;
    let delta = landingAngle - normalizedCurrent;
    if (delta < 0) delta += 360;

    // Add full rotations for dramatic spin (5-8 full turns)
    const fullRotations = 5 + Math.floor(Math.random() * 4);
    targetRotationRef.current = startRotationRef.current + delta + fullRotations * 360;

    const spinDuration = 5000 + Math.random() * 1500; // 5–6.5 seconds

    const animate = () => {
      const elapsed = Date.now() - startTimeRef.current;
      const progress = Math.min(elapsed / spinDuration, 1);

      // Ease-out quart: fast start, dramatic slow-down
      const easeProgress = 1 - Math.pow(1 - progress, 4);

      const newRotation =
        startRotationRef.current +
        (targetRotationRef.current - startRotationRef.current) * easeProgress;

      rotationRef.current = newRotation;
      setRotation(newRotation);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else if (!hasCompletedRef.current) {
        hasCompletedRef.current = true;
        onSpinCompleteRef.current?.(target);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSpinning]);

  return (
    <div
      className="relative flex justify-center items-center"
      style={{ maxWidth: '500px', width: '100%', margin: '0 auto' }}
    >
      {/* Pointer — fixed, does NOT rotate with the wheel */}
      <div
        className="absolute z-10 pointer-events-none"
        style={{
          top: '-4px',
          left: '50%',
          transform: 'translateX(-50%)',
        }}
      >
        <svg width="36" height="44" viewBox="0 0 36 44" style={{ filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.35))' }}>
          <polygon
            points="18,44 2,6 34,6"
            fill="#e74c3c"
            stroke="#c0392b"
            strokeWidth="2"
          />
          <polygon
            points="18,8 6,6 30,6"
            fill="#fff"
            opacity="0.25"
          />
          <circle cx="18" cy="14" r="3.5" fill="#fff" opacity="0.5" />
        </svg>
      </div>

      {/* The Wheel — rotated via CSS transform only */}
      <canvas
        ref={canvasRef}
        className="rounded-full w-full"
        style={{
          maxWidth: '500px',
          aspectRatio: '1',
          transform: `rotate(${rotation}deg)`,
          filter: 'drop-shadow(0 10px 30px rgba(0,0,0,0.18))',
        }}
      />
    </div>
  );
};

import { useEffect, useRef, useState } from 'react';

const FRAME_COUNT = 96;

function getFramePath(index: number): string {
  const num = String(index + 1).padStart(3, '0');
  return `/frames/frame_${num}.webp`;
}

export default function ScrollVideoBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [firstFrameReady, setFirstFrameReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animationFrameId: number;
    let isCancelled = false;

    const images: (HTMLImageElement | null)[] = new Array(FRAME_COUNT).fill(null);
    const loadedFlags: boolean[] = new Array(FRAME_COUNT).fill(false);

    let canvasWidth = 0;
    let canvasHeight = 0;
    let targetProgress = 0;
    let currentProgress = 0;
    let lastDrawnFrame = -1;
    let lastTimestamp = performance.now();

    const getScrollProgress = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      return Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const drawImageCover = (img: HTMLImageElement, alpha: number) => {
      if (!img.naturalWidth || !img.naturalHeight) return;
      const scale = Math.max(canvasWidth / img.naturalWidth, canvasHeight / img.naturalHeight);
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const offsetX = (canvasWidth - drawW) * 0.5;
      const offsetY = (canvasHeight - drawH) * 0.5;

      ctx.globalAlpha = alpha;
      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    };

    const findNearestLoaded = (idx: number): HTMLImageElement | null => {
      if (loadedFlags[idx] && images[idx]) return images[idx];
      for (let offset = 1; offset < FRAME_COUNT; offset++) {
        if (idx - offset >= 0 && loadedFlags[idx - offset] && images[idx - offset]) {
          return images[idx - offset];
        }
        if (idx + offset < FRAME_COUNT && loadedFlags[idx + offset] && images[idx + offset]) {
          return images[idx + offset];
        }
      }
      return null;
    };

    const renderFrame = (progress: number) => {
      const exactFrame = progress * (FRAME_COUNT - 1);
      const lowerIdx = Math.floor(exactFrame);
      const upperIdx = Math.min(FRAME_COUNT - 1, lowerIdx + 1);
      const blend = exactFrame - lowerIdx;

      const lowerImg = findNearestLoaded(lowerIdx);
      if (!lowerImg) return;

      drawImageCover(lowerImg, 1);

      if (blend > 0.01 && upperIdx !== lowerIdx && loadedFlags[upperIdx] && images[upperIdx]) {
        drawImageCover(images[upperIdx]!, blend);
      }

      ctx.globalAlpha = 1;
      lastDrawnFrame = exactFrame;
    };

    const handleResize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasWidth = Math.floor(window.innerWidth * dpr);
      canvasHeight = Math.floor(window.innerHeight * dpr);
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
      targetProgress = getScrollProgress();
      lastDrawnFrame = -1;
      renderFrame(currentProgress);
    };

    const handleScroll = () => {
      targetProgress = getScrollProgress();
    };

    // Initialize dimensions & current scroll position
    currentProgress = getScrollProgress();
    targetProgress = currentProgress;
    handleResize();

    // Load frame 0 first for instant paint, then preload all remaining frames
    const loadFrame = (index: number) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = getFramePath(index);
      img.onload = () => {
        if (isCancelled) return;
        images[index] = img;
        loadedFlags[index] = true;
        if (index === 0) {
          setFirstFrameReady(true);
          lastDrawnFrame = -1;
          renderFrame(currentProgress);
        } else if (Math.abs(index - currentProgress * (FRAME_COUNT - 1)) <= 1.5) {
          lastDrawnFrame = -1;
        }
      };
    };

    loadFrame(0);
    // Load every 4th frame first for fast coarse coverage, then fill in the rest
    for (let i = 4; i < FRAME_COUNT; i += 4) loadFrame(i);
    for (let i = 1; i < FRAME_COUNT; i++) {
      if (i % 4 !== 0) loadFrame(i);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    // Frame-rate independent smooth animation loop
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
      lastTimestamp = now;

      // Smoothly catch up to scroll target (responsive, zero sluggishness)
      const smoothing = 1 - Math.exp(-18 * dt);
      const diff = targetProgress - currentProgress;

      if (Math.abs(diff) > 0.00005) {
        currentProgress += diff * smoothing;
      } else {
        currentProgress = targetProgress;
      }

      const exactFrame = currentProgress * (FRAME_COUNT - 1);
      if (Math.abs(exactFrame - lastDrawnFrame) > 0.002) {
        renderFrame(currentProgress);
      }

      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);

    return () => {
      isCancelled = true;
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#06070a]" aria-hidden="true">
      {/* 60fps/120fps Hardware-Accelerated Frame Sequence Canvas */}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full transition-opacity duration-500 ease-out ${
          firstFrameReady ? 'opacity-95' : 'opacity-0'
        }`}
      />

      {/* Cinematic Contrast Overlay to keep UI typography crisp & legible */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#06070a]/65 via-[#07090e]/35 to-[#06080d]/85" />
    </div>
  );
}

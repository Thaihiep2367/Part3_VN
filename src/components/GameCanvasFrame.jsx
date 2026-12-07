import React, { useRef, useState, useCallback, useEffect } from 'react';
import { useFullscreen } from '../hooks/useFullscreen';
import PlaySplashOverlay from './PlaySplashOverlay';
import WordFarm25DGame from '../game/WordFarm25DGame';

export default function GameCanvasFrame({
  gameRef,
  isPlaying,
  onStartPlay,
  onStopPlay,
  onWorldReady,
  onWorldStateChange,
  splashText,
  canvasText
}) {
  const canvasWrapperRef = useRef(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Sync WebGL camera & renderer + return keyboard focus on Fullscreen change
  const syncViewportAndFocus = useCallback(() => {
    const triggerResize = () => {
      try {
        gameRef.current?.resize?.();
        gameRef.current?.focus?.();
      } catch (_) {}
    };

    triggerResize();
    setTimeout(triggerResize, 80);
    setTimeout(triggerResize, 220);
  }, [gameRef]);

  const { isFullscreen, toggleFullscreen } = useFullscreen(
    canvasWrapperRef,
    syncViewportAndFocus
  );

  // Keep Three.js & 2D Battlefield canvases synchronized if container resizes responsively
  useEffect(() => {
    if (!isPlaying || !canvasWrapperRef.current || typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const ro = new ResizeObserver(() => {
      try {
        gameRef.current?.resize?.();
      } catch (_) {}
    });
    ro.observe(canvasWrapperRef.current);
    return () => ro.disconnect();
  }, [isPlaying, gameRef]);

  const handleExitGame = async () => {
    try {
      gameRef.current?.dispose?.();
    } catch (_) {}
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      try {
        await document.exitFullscreen?.();
      } catch (_) {}
    }
    onStopPlay();
  };

  const handleReloadGame = () => {
    try {
      gameRef.current?.dispose?.();
    } catch (_) {}
    setReloadKey((k) => k + 1);
  };

  return (
    <div
      id="gameCanvas"
      ref={canvasWrapperRef}
      className={`game-canvas ${isFullscreen ? 'fullscreen' : ''}`}
    >
      {!isPlaying ? (
        <PlaySplashOverlay t={splashText} onPlay={onStartPlay} />
      ) : (
        <>
          <WordFarm25DGame
            key={reloadKey}
            ref={gameRef}
            loadingText={canvasText.loading}
            onWorldReady={onWorldReady}
            onWorldStateChange={onWorldStateChange}
          />

          <div className="canvas-controls-dock">
            <button
              type="button"
              className="canvas-mini-btn"
              onClick={handleReloadGame}
              title={canvasText.reloadTitle}
              aria-label={canvasText.reloadTitle}
            >
              ↻
            </button>
            <button
              type="button"
              className="canvas-mini-btn danger"
              onClick={handleExitGame}
              title={canvasText.exitTitle}
              aria-label={canvasText.exitTitle}
            >
              ✕
            </button>
            <button
              type="button"
              className="fullscreen-btn"
              onClick={toggleFullscreen}
              title={isFullscreen ? canvasText.fullscreenExitAria : canvasText.fullscreenEnterAria}
              aria-label={isFullscreen ? canvasText.fullscreenExitAria : canvasText.fullscreenEnterAria}
            >
              <span className="fs-icon" aria-hidden="true">
                {isFullscreen ? '🗗' : '⛶'}
              </span>
              <span className="fs-label">
                {isFullscreen ? canvasText.fullscreenExit : canvasText.fullscreenEnter}
              </span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';

/**
 * Custom Hook quản lý Fullscreen API đa trình duyệt + đồng bộ phím ESC
 * và tự động kích hoạt callback (refocus + resize WebGL) sau khi chuyển đổi.
 */
export function useFullscreen(targetRef, onAfterToggle) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = useCallback(async () => {
    const el = targetRef.current;
    if (!el) return;

    try {
      const currentFs =
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.msFullscreenElement;

      if (!currentFs) {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
        } else if (el.webkitRequestFullscreen) {
          el.webkitRequestFullscreen();
        } else if (el.msRequestFullscreen) {
          el.msRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
          document.msExitFullscreen();
        }
      }
    } catch (err) {
      console.error('Fullscreen toggle failed:', err);
    }
  }, [targetRef]);

  useEffect(() => {
    const handleChange = () => {
      const active = Boolean(
        document.fullscreenElement ||
          document.webkitFullscreenElement ||
          document.msFullscreenElement
      );
      setIsFullscreen(active);
      if (onAfterToggle) {
        onAfterToggle(active);
      }
    };

    document.addEventListener('fullscreenchange', handleChange);
    document.addEventListener('webkitfullscreenchange', handleChange);
    document.addEventListener('MSFullscreenChange', handleChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleChange);
      document.removeEventListener('webkitfullscreenchange', handleChange);
      document.removeEventListener('MSFullscreenChange', handleChange);
    };
  }, [onAfterToggle]);

  return { isFullscreen, toggleFullscreen };
}

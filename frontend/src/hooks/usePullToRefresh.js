import { useEffect } from "react";

export default function usePullToRefresh() {
  useEffect(() => {
    let startY = 0;
    let pulling = false;

    const handleTouchStart = (e) => {
      if (window.scrollY === 0) {
        startY = e.touches[0].clientY;
        pulling = true;
      }
    };

    const handleTouchMove = (e) => {
      if (!pulling) return;

      const currentY = e.touches[0].clientY;
      const distance = currentY - startY;

      if (distance > 100 && window.scrollY === 0) {
        pulling = false;
        window.location.reload();
      }
    };

    const handleTouchEnd = () => {
      pulling = false;
    };

    window.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });

    window.addEventListener("touchmove", handleTouchMove, {
      passive: true,
    });

    window.addEventListener("touchend", handleTouchEnd);

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, []);
}

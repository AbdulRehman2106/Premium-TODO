import { useCallback, useRef, useEffect } from 'react';

export function useMouseParallax(sensitivity = 0.02) {
  const targetRef = useRef({ x: 0, y: 0 });

  const handleMouse = useCallback((e: MouseEvent) => {
    targetRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
    targetRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouse);
    return () => window.removeEventListener('mousemove', handleMouse);
  }, [handleMouse]);

  return targetRef;
}

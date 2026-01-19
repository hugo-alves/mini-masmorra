import { useState, useEffect } from "react";

const MOBILE_BREAKPOINT = 768;

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    // Check for touch support (primary way to detect mobile)
    const hasTouchSupport = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    // Also check screen size as a fallback
    const isSmallScreen = window.innerWidth < MOBILE_BREAKPOINT;
    
    // Check for mobile user agent patterns
    const userAgentCheck = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    
    // If any of these conditions are true, consider it a mobile device
    const isOnMobile = hasTouchSupport || isSmallScreen || userAgentCheck;
    
    setIsMobile(isOnMobile);
    console.log("Mobile detection:", { 
      hasTouchSupport, 
      isSmallScreen, 
      userAgentCheck, 
      result: isOnMobile 
    });
    
    const handleResize = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT || hasTouchSupport || userAgentCheck);
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return isMobile;
}

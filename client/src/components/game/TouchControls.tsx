import { useState, useCallback, useEffect } from "react";
import { useDungeon } from "../../lib/stores/useDungeon";
import { cn } from "../../lib/utils";

const TouchControls = () => {
  const { movePlayer } = useDungeon();
  const [activeButton, setActiveButton] = useState<string | null>(null);
  
  // Cooldown mechanism for touch controls
  const [cooldown, setCooldown] = useState(false);
  
  // Log that touch controls are active (for debugging)
  useEffect(() => {
    console.log("Touch controls mounted and active");
    return () => console.log("Touch controls unmounted");
  }, []);
  
  const handleTouchStart = useCallback((direction: string, dx: number, dy: number) => {
    if (cooldown) return;
    
    console.log(`Touch control: ${direction}`);
    
    // Set active button for visual feedback
    setActiveButton(direction);
    
    // Attempt to move the player
    const success = movePlayer(dx, dy);
    
    if (success) {
      // Add haptic feedback if available
      if (navigator.vibrate) {
        navigator.vibrate(40); // Short vibration for feedback
      }
      
      // Add a small cooldown to prevent too rapid movement but make it faster
      setCooldown(true);
      setTimeout(() => setCooldown(false), 120);
    } else {
      // Shorter cooldown if movement failed (hit a wall)
      setCooldown(true);
      setTimeout(() => setCooldown(false), 50);
    }
  }, [movePlayer, cooldown]);
  
  const handleTouchEnd = useCallback(() => {
    // Remove active state after a short delay for better visual feedback
    setTimeout(() => setActiveButton(null), 100);
  }, []);
  
  // Base styles for the edge control areas - more visible with better contrast
  const baseControlStyle = "fixed pointer-events-auto touch-manipulation flex items-center justify-center text-white text-4xl font-bold backdrop-blur-sm border-2 border-blue-500 z-50";
  
  // Edge-specific styles - optimized for visibility while maintaining gameplay area
  const topControlStyle = cn(
    baseControlStyle,
    "top-0 left-[10vw] right-[10vw] h-[10vh]",
    activeButton === "up" ? "bg-blue-600 bg-opacity-70" : "bg-slate-800 bg-opacity-40"
  );
  
  const rightControlStyle = cn(
    baseControlStyle,
    "top-[10vh] bottom-[10vh] right-0 w-[10vw]",
    activeButton === "right" ? "bg-blue-600 bg-opacity-70" : "bg-slate-800 bg-opacity-40"
  );
  
  const bottomControlStyle = cn(
    baseControlStyle,
    "bottom-0 left-[10vw] right-[10vw] h-[10vh]",
    activeButton === "down" ? "bg-blue-600 bg-opacity-70" : "bg-slate-800 bg-opacity-40"
  );
  
  const leftControlStyle = cn(
    baseControlStyle,
    "top-[10vh] bottom-[10vh] left-0 w-[10vw]",
    activeButton === "left" ? "bg-blue-600 bg-opacity-70" : "bg-slate-800 bg-opacity-40"
  );
  
  return (
    <>
      {/* Top edge - move up */}
      <div 
        className={topControlStyle}
        onTouchStart={() => handleTouchStart("up", 0, -1)}
        onTouchEnd={handleTouchEnd}
      >
        ↑
      </div>
      
      {/* Right edge - move right */}
      <div 
        className={rightControlStyle}
        onTouchStart={() => handleTouchStart("right", 1, 0)}
        onTouchEnd={handleTouchEnd}
      >
        →
      </div>
      
      {/* Bottom edge - move down */}
      <div 
        className={bottomControlStyle}
        onTouchStart={() => handleTouchStart("down", 0, 1)}
        onTouchEnd={handleTouchEnd}
      >
        ↓
      </div>
      
      {/* Left edge - move left */}
      <div 
        className={leftControlStyle}
        onTouchStart={() => handleTouchStart("left", -1, 0)}
        onTouchEnd={handleTouchEnd}
      >
        ←
      </div>
    </>
  );
};

export default TouchControls;

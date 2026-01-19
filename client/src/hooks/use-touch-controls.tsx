import { useCallback, useState } from "react";
import { useDungeon } from "../lib/stores/useDungeon";

/**
 * Custom hook to handle touch controls for mobile devices.
 * 
 * @returns Object containing methods to handle touch controls
 */
export const useTouchControls = () => {
  const { movePlayer } = useDungeon();
  const [activeTouchDirection, setActiveTouchDirection] = useState<string | null>(null);
  
  // Process touch controls for the four cardinal directions
  const handleTouchStart = useCallback((direction: "up" | "down" | "left" | "right") => {
    setActiveTouchDirection(direction);
    
    let dx = 0;
    let dy = 0;
    
    switch (direction) {
      case "up":
        dy = -1;
        break;
      case "down":
        dy = 1;
        break;
      case "left":
        dx = -1;
        break;
      case "right":
        dx = 1;
        break;
    }
    
    return movePlayer(dx, dy);
  }, [movePlayer]);
  
  const handleTouchEnd = useCallback(() => {
    setActiveTouchDirection(null);
  }, []);
  
  return {
    activeTouchDirection,
    handleTouchStart,
    handleTouchEnd
  };
};

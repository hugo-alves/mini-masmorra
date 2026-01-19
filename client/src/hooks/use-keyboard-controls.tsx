import { useCallback, useEffect, useState } from "react";

/**
 * Custom hook to handle keyboard controls.
 * 
 * @returns Object containing the current state of the controls and utility functions
 */
export const useKeyboardControls = () => {
  const [keys, setKeys] = useState({
    up: false,
    down: false,
    left: false,
    right: false,
  });
  
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    const keyMap: Record<string, keyof typeof keys> = {
      ArrowUp: "up",
      KeyW: "up",
      ArrowDown: "down",
      KeyS: "down",
      ArrowLeft: "left",
      KeyA: "left",
      ArrowRight: "right",
      KeyD: "right",
    };
    
    const direction = keyMap[event.code];
    if (direction) {
      setKeys(prev => ({ ...prev, [direction]: true }));
      event.preventDefault();
    }
  }, []);
  
  const handleKeyUp = useCallback((event: KeyboardEvent) => {
    const keyMap: Record<string, keyof typeof keys> = {
      ArrowUp: "up",
      KeyW: "up",
      ArrowDown: "down",
      KeyS: "down",
      ArrowLeft: "left",
      KeyA: "left",
      ArrowRight: "right",
      KeyD: "right",
    };
    
    const direction = keyMap[event.code];
    if (direction) {
      setKeys(prev => ({ ...prev, [direction]: false }));
      event.preventDefault();
    }
  }, []);
  
  // Register and clean up event listeners
  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);
  
  return keys;
};

import { useState, useEffect } from "react";
import { useDungeon } from "../../lib/stores/useDungeon";
import { useGame } from "../../lib/stores/useGame";
import { useAudio } from "../../lib/stores/useAudio";
import { cn } from "../../lib/utils";

const GameUI = () => {
  const { treasuresCollected, totalTreasures, reset } = useDungeon();
  const { phase, restart } = useGame();
  const { isMuted, toggleMute } = useAudio();
  const [showWin, setShowWin] = useState(false);
  
  // Show win screen when all treasures are collected
  useEffect(() => {
    if (treasuresCollected === totalTreasures && totalTreasures > 0) {
      setShowWin(true);
    } else {
      setShowWin(false);
    }
  }, [treasuresCollected, totalTreasures]);
  
  const handleRestart = () => {
    setShowWin(false);
    restart();
    reset();
  };
  
  return (
    <div className="fixed inset-0 pointer-events-none z-40">
      {/* Score Display - Bigger text and padded more on mobile */}
      <div className="absolute top-4 left-4 bg-slate-900 bg-opacity-95 text-white p-3 md:p-4 rounded-lg shadow-xl border-2 border-blue-500">
        <div className="text-xl md:text-2xl font-bold flex items-center">
          <span className="text-amber-300 text-2xl mr-3">💎</span>
          <span>Treasures: {treasuresCollected} / {totalTreasures}</span>
        </div>
      </div>
      
      {/* Sound Toggle Button - Bigger on all devices */}
      <button 
        className="absolute top-4 right-4 bg-slate-900 bg-opacity-95 text-white p-4 md:p-5 rounded-lg shadow-xl pointer-events-auto border-2 border-blue-500 text-2xl md:text-3xl"
        onClick={toggleMute}
      >
        {isMuted ? "🔇" : "🔊"}
      </button>
      
      {/* Game Controls Help - hide on mobile to avoid cluttering */}
      <div className="absolute bottom-4 left-4 bg-slate-900 bg-opacity-95 text-white p-4 rounded-lg shadow-xl max-w-xs hidden md:block border border-blue-500">
        <div className="text-base">
          <strong>Controls:</strong> Use WASD or Arrow Keys to move the player. Collect all treasures to win!
        </div>
      </div>
      
      {/* Mobile Game Instructions - Larger and more visible for mobile */}
      <div className="fixed bottom-[15vh] left-0 right-0 flex justify-center md:hidden">
        <div className="bg-slate-900 bg-opacity-95 text-white p-3 rounded-lg shadow-xl mx-auto max-w-sm text-center border-2 border-blue-500">
          <div className="text-base font-semibold">
            Tap the screen edges to move and collect all treasures!
          </div>
        </div>
      </div>
      
      {/* Win Screen - Enhanced for mobile visibility */}
      {showWin && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-85 pointer-events-auto z-50">
          <div className="bg-slate-900 p-6 md:p-8 rounded-xl shadow-2xl text-center max-w-sm mx-4 border-4 border-blue-500">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              <span className="text-4xl">🎉</span> You Win! <span className="text-4xl">🎉</span>
            </h2>
            <p className="text-slate-200 mb-6 text-lg md:text-xl">
              Congratulations! You collected all {totalTreasures} treasures.
            </p>
            <button 
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xl py-4 px-8 rounded-xl transition transform hover:scale-105 w-full md:w-auto"
              onClick={handleRestart}
            >
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default GameUI;

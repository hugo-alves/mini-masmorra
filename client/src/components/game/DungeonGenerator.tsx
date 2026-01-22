import { useEffect } from "react";
import { useDungeon, TileType } from "../../lib/stores/useDungeon";

/**
 * This component handles the logic for dungeon generation.
 * It's a functional component with no visual representation.
 */
const DungeonGenerator = () => {
  const { generateDungeon } = useDungeon();
  
  // Generate a new dungeon when the component mounts (run once)
  useEffect(() => {
    generateDungeon();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  return null;
};

export default DungeonGenerator;

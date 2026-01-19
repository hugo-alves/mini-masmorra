import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDungeon, TileType } from "../../lib/stores/useDungeon";

const Map = () => {
  const { grid, mapWidth, mapHeight } = useDungeon();
  const groupRef = useRef<THREE.Group>(null);
  
  // Add debugging to check map component rendering
  useEffect(() => {
    if (grid.length) {
      console.log("Map component received grid data:", { 
        gridSize: `${grid.length}x${grid[0]?.length || 0}`,
        wallCount: grid.flat().filter(tile => tile === TileType.WALL).length,
        floorCount: grid.flat().filter(tile => tile === TileType.FLOOR).length,
        doorCount: grid.flat().filter(tile => tile === TileType.DOOR).length
      });
    } else {
      console.log("Map component: grid is empty");
    }
  }, [grid]);
  
  // Memoize the map meshes to prevent unnecessary recalculations
  const mapMeshes = useMemo(() => {
    if (!grid.length) return null;
    
    const meshes = [];
    
    // Define colors for different tile types - Extremely bright for mobile visibility
    const colors = {
      [TileType.WALL]: new THREE.Color("#e2e8f0"), // slate-200 (extremely bright)
      [TileType.FLOOR]: new THREE.Color("#334155"), // slate-700 (darker for contrast)
      [TileType.DOOR]: new THREE.Color("#c4b5fd")  // violet-300 (extremely bright)
    };
    
    // Create a mesh for each tile in the grid
    for (let y = 0; y < mapHeight; y++) {
      for (let x = 0; x < mapWidth; x++) {
        const tileType = grid[y][x];
        
        // Adjust position to center the map
        const posX = x - mapWidth / 2;
        const posY = y - mapHeight / 2;
        
        meshes.push(
          <mesh 
            key={`tile-${x}-${y}`} 
            position={[posX, 0, posY]} 
            receiveShadow
          >
            <boxGeometry args={[0.98, tileType === TileType.WALL ? 2.5 : 0.1, 0.98]} />
            <meshStandardMaterial color={colors[tileType]} emissive={colors[tileType]} emissiveIntensity={0.5} />
          </mesh>
        );
      }
    }
    
    return meshes;
  }, [grid, mapWidth, mapHeight]);
  
  // Subtle animation for the entire map
  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(clock.elapsedTime * 0.5) * 0.03;
    }
  });
  
  if (!grid.length) return null;
  
  return (
    <group ref={groupRef}>
      {mapMeshes}
    </group>
  );
};

export default Map;

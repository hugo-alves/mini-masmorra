import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDungeon } from "../../lib/stores/useDungeon";

const Treasure = () => {
  const { treasures, mapWidth, mapHeight } = useDungeon();
  const groupRef = useRef<THREE.Group>(null);
  
  // Debug logging for treasure positions
  useEffect(() => {
    if (treasures.length > 0) {
      const activeTreasures = treasures.filter(t => !t.collected);
      console.log(`Active treasures: ${activeTreasures.length} out of ${treasures.length}`);
      console.log("Treasure positions:", activeTreasures.map(t => ({ id: t.id, x: t.x, y: t.y })));
    } else {
      console.log("No treasures available");
    }
  }, [treasures]);
  
  // Create a mesh for each treasure
  const treasureMeshes = useMemo(() => {
    return treasures.map(treasure => {
      if (treasure.collected) return null;
      
      // Calculate the position in the world coordinates
      const posX = treasure.x - mapWidth / 2;
      const posZ = treasure.y - mapHeight / 2;
      
      return (
        <group
          key={`treasure-${treasure.id}`}
          position={[posX, 0.3, posZ]}
        >
          {/* Create a treasure chest */}
          <mesh castShadow>
            <boxGeometry args={[0.8, 0.6, 0.6]} />
            <meshStandardMaterial 
              color="#fbbf24" 
              emissive="#fbbf24" 
              emissiveIntensity={1.5} 
              metalness={1.0} 
              roughness={0.2}
            />
          </mesh>
          
          {/* Add a glowing effect above the treasure */}
          <mesh position={[0, 1.2, 0]}>
            <sphereGeometry args={[0.5, 24, 24]} />
            <meshBasicMaterial 
              color="#fde047" 
              transparent={true} 
              opacity={0.9}
            />
          </mesh>
          
          {/* Add a bright star shape for extra visibility */}
          <mesh position={[0, 0.9, 0]} rotation={[0, Math.PI / 4, 0]}>
            <boxGeometry args={[0.6, 0.08, 0.08]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
          <mesh position={[0, 0.9, 0]} rotation={[0, -Math.PI / 4, 0]}>
            <boxGeometry args={[0.6, 0.08, 0.08]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
          <mesh position={[0, 0.9, 0]} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[0.6, 0.08, 0.08]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
          
          {/* Add a simple treasure lid */}
          <mesh position={[0, 0.25, 0]} castShadow>
            <boxGeometry args={[0.75, 0.15, 0.55]} />
            <meshStandardMaterial 
              color="#b45309" 
              emissive="#ca8a04"
              emissiveIntensity={0.5}
              metalness={0.7} 
              roughness={0.5}
            />
          </mesh>
        </group>
      );
    }).filter(Boolean);
  }, [treasures, mapWidth, mapHeight]);
  
  // Add more pronounced floating and rotation animation to treasures
  useFrame(({ clock }) => {
    if (groupRef.current) {
      // Make the treasures hover more noticeably
      groupRef.current.position.y = Math.sin(clock.elapsedTime * 2) * 0.25;
      
      // More active rotation animation
      groupRef.current.children.forEach((child, i) => {
        child.rotation.y = clock.elapsedTime * (1.5 + i * 0.15);
      });
    }
  });
  
  if (!treasures.length) return null;
  
  return (
    <group ref={groupRef}>
      {treasureMeshes}
    </group>
  );
};

export default Treasure;

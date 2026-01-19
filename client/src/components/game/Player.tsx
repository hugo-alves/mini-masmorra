import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useKeyboardControls } from "@react-three/drei";
import { useDungeon } from "../../lib/stores/useDungeon";
import { useGame } from "../../lib/stores/useGame";
import { useAudio } from "../../lib/stores/useAudio";
import { useIsMobile } from "../../hooks/use-is-mobile";
import { Html } from "@react-three/drei";

const Player = () => {
  const { playerPosition, movePlayer, mapWidth, mapHeight } = useDungeon();
  const { phase } = useGame();
  const meshRef = useRef<THREE.Mesh>(null);
  const targetPosition = useRef(new THREE.Vector3());
  const isMobile = useIsMobile();
  
  // Get keyboard controls
  const [, getKeys] = useKeyboardControls();
  
  // Movement cooldown to prevent too rapid movement
  const moveTimer = useRef<number | null>(null);
  const canMove = useRef(true);
  
  // Set the cooldown for movement
  const setCooldown = () => {
    canMove.current = false;
    moveTimer.current = window.setTimeout(() => {
      canMove.current = true;
    }, 200); // Cooldown of 200ms between moves
  };
  
  // Update target position when player position changes
  useEffect(() => {
    const posX = playerPosition.x - mapWidth / 2;
    const posZ = playerPosition.y - mapHeight / 2;
    targetPosition.current.set(posX, 0.3, posZ);
  }, [playerPosition, mapWidth, mapHeight]);
  
  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (moveTimer.current !== null) {
        clearTimeout(moveTimer.current);
      }
    };
  }, []);
  
  // Handle keyboard input and player movement
  useFrame((_, delta) => {
    if (phase !== "playing" || !canMove.current || isMobile) return;
    
    const { up, down, left, right } = getKeys();
    
    if (up) {
      if (movePlayer(0, -1)) {
        setCooldown();
        console.log("Moving up");
      }
    } else if (down) {
      if (movePlayer(0, 1)) {
        setCooldown();
        console.log("Moving down");
      }
    } else if (left) {
      if (movePlayer(-1, 0)) {
        setCooldown();
        console.log("Moving left");
      }
    } else if (right) {
      if (movePlayer(1, 0)) {
        setCooldown();
        console.log("Moving right");
      }
    }
    
    // Smooth movement of the player mesh to the target position
    if (meshRef.current) {
      meshRef.current.position.lerp(targetPosition.current, delta * 10);
    }
  });
  
  // Create an animated floating effect for the player
  useFrame(({ clock }, delta) => {
    if (meshRef.current) {
      meshRef.current.position.y = 0.3 + Math.sin(clock.elapsedTime * 2) * 0.1;
      meshRef.current.rotation.y += delta * 2;
    }
  });
  
  return (
    <group>
      {/* Add a visible player shadow */}
      <mesh
        position={[
          playerPosition.x - mapWidth / 2, 
          0.06, 
          playerPosition.y - mapHeight / 2
        ]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <circleGeometry args={[0.6, 16]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.5} />
      </mesh>
      
      {/* Main player mesh */}
      <mesh
        ref={meshRef}
        position={[
          playerPosition.x - mapWidth / 2, 
          0.3, 
          playerPosition.y - mapHeight / 2
        ]}
        castShadow
      >
        <boxGeometry args={[0.8, 1.2, 0.8]} />
        <meshStandardMaterial 
          color="#3b82f6" 
          emissive="#60a5fa" 
          emissiveIntensity={1.2}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
      
      {/* Player indicator */}
      <mesh
        position={[
          playerPosition.x - mapWidth / 2, 
          2.0, 
          playerPosition.y - mapHeight / 2
        ]}
      >
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshBasicMaterial color="#60a5fa" transparent opacity={1} />
      </mesh>
      
      {/* HTML indicator for better visibility */}
      <Html
        position={[
          playerPosition.x - mapWidth / 2, 
          2.5, 
          playerPosition.y - mapHeight / 2
        ]}
        center
      >
        <div className="player-indicator" style={{ 
          width: "50px", 
          height: "50px", 
          borderRadius: "50%",
          backgroundColor: "#60a5fa",
          boxShadow: "0 0 25px 15px #3b82f6",
          transform: "translateY(-25px)",
          animation: "pulse 1.5s infinite",
          zIndex: 999
        }}></div>
        <style>{`
          @keyframes pulse {
            0% { opacity: 0.9; transform: translateY(-25px) scale(0.95); }
            50% { opacity: 1; transform: translateY(-25px) scale(1.15); }
            100% { opacity: 0.9; transform: translateY(-25px) scale(0.95); }
          }
        `}</style>
      </Html>
    </group>
  );
};

export default Player;

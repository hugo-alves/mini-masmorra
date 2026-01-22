import { useEffect, useState, useCallback, useRef } from "react";
import { useDungeon, TileType } from "./lib/stores/useDungeon";
import { useAudio } from "./lib/stores/useAudio";
import { useIsMobile } from "./hooks/use-is-mobile";
import { GameHelpDialog } from "./components/ui/help-dialog";
import { WeaponEffects } from "./components/game/WeaponEffects";
import { BossEffects } from "./components/game/BossEffects";
import "@fontsource/inter";

// Character definitions - each has emojis for different directions AND unique attack effects
const CHARACTERS = [
  {
    id: 'knight',
    name: 'Cavaleiro',
    emoji: { up: '⚔️', down: '🛡️', left: '🗡️', right: '⚔️' },
    color: 'bg-blue-700',
    description: 'Corajoso e forte!',
    attacks: {
      basic: '🗡️',      // Espada
      bow: '🏹',         // Arco e flecha
      bombs: '💣',       // Bomba normal
      axe: '🪓',         // Machado
      hit: '💥'          // Efeito de impacto
    }
  },
  {
    id: 'wizard',
    name: 'Mago',
    emoji: { up: '🧙', down: '🧙', left: '🧙', right: '🧙' },
    color: 'bg-purple-700',
    description: 'Misterioso e poderoso!',
    attacks: {
      basic: '🪄',       // Varinha mágica
      bow: '⚡',         // Raio mágico
      bombs: '🔥',       // Bola de fogo
      axe: '🌟',         // Explosão estelar
      hit: '✨'          // Faíscas mágicas
    }
  },
  {
    id: 'ninja',
    name: 'Ninja',
    emoji: { up: '🥷', down: '🥷', left: '🥷', right: '🥷' },
    color: 'bg-gray-700',
    description: 'Rápido e silencioso!',
    attacks: {
      basic: '🌀',       // Ataque giratório
      bow: '🎯',         // Shuriken
      bombs: '💨',       // Bomba de fumo
      axe: '⚔️',         // Katana dupla
      hit: '💫'          // Estrelas
    }
  },
  {
    id: 'robot',
    name: 'Robot',
    emoji: { up: '🤖', down: '🤖', left: '🤖', right: '🤖' },
    color: 'bg-cyan-700',
    description: 'Beep boop!',
    attacks: {
      basic: '🔧',       // Chave inglesa
      bow: '📡',         // Raio laser
      bombs: '⚙️',       // Engrenagem explosiva
      axe: '🦾',         // Braço mecânico
      hit: '⚡'          // Eletricidade
    }
  },
  {
    id: 'alien',
    name: 'Alien',
    emoji: { up: '👽', down: '👽', left: '👽', right: '👽' },
    color: 'bg-green-700',
    description: 'De outro planeta!',
    attacks: {
      basic: '🛸',       // Mini UFO
      bow: '☄️',         // Meteoro
      bombs: '🌀',       // Buraco negro
      axe: '👾',         // Invasor espacial
      hit: '💚'          // Energia alien
    }
  },
  {
    id: 'princess',
    name: 'Princesa',
    emoji: { up: '👸', down: '👸', left: '👸', right: '👸' },
    color: 'bg-pink-600',
    description: 'Elegante e forte!',
    attacks: {
      basic: '👑',       // Coroa
      bow: '💖',         // Coração voador
      bombs: '🌸',       // Explosão de flores
      axe: '💎',         // Diamante cortante
      hit: '💗'          // Coração
    }
  },
  {
    id: 'dragon',
    name: 'Dragão',
    emoji: { up: '🐉', down: '🐲', left: '🐉', right: '🐲' },
    color: 'bg-orange-700',
    description: 'Fogo e escamas!',
    attacks: {
      basic: '🔥',       // Chama
      bow: '☄️',         // Bola de fogo
      bombs: '🌋',       // Erupção
      axe: '🦷',         // Mordida
      hit: '🔥'          // Fogo
    }
  },
  {
    id: 'cat',
    name: 'Gato',
    emoji: { up: '🐱', down: '😺', left: '🐱', right: '😺' },
    color: 'bg-amber-600',
    description: 'Miau! Aventureiro!',
    attacks: {
      basic: '🐾',       // Patada
      bow: '🧶',         // Bola de lã
      bombs: '😾',       // Gato zangado
      axe: '🐟',         // Peixe (!)
      hit: '😹'          // Gato feliz
    }
  }
];

// Export character type for other components
export type CharacterType = typeof CHARACTERS[number];

// Simple App component - just shows the dungeon
function App() {
  // Referências para controlar transições de nível e ambiente sonoro
  const prevLevelRef = useRef<number>(0);
  const prevBossModeRef = useRef<boolean>(false);
  const { 
    generateDungeon, 
    grid, 
    playerPosition, 
    playerOrientation, 
    attacksRemaining,
    treasures, 
    enemies, 
    movePlayer, 
    attack,
    treasuresCollected, 
    totalTreasures, 
    enemiesDefeated, 
    totalEnemies,
    currentLevel,
    bossMode,
    bossHealth,
    maxBossHealth,
    playerHealth,
    maxPlayerHealth,
    advanceToNextLevel,
    moveBoss
  } = useDungeon();
  const [loading, setLoading] = useState(true);
  const isMobile = useIsMobile();
  const [touchStartPos, setTouchStartPos] = useState<{x: number, y: number} | null>(null);
  const [lastTapTime, setLastTapTime] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [showDifficultySelector, setShowDifficultySelector] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState(1);

  // Character selection state
  const [showCharacterSelect, setShowCharacterSelect] = useState(true);
  const [selectedCharacter, setSelectedCharacter] = useState(CHARACTERS[0]);

  // Get current character emoji based on orientation
  const getPlayerEmoji = useCallback(() => {
    return selectedCharacter.emoji[playerOrientation as keyof typeof selectedCharacter.emoji] || selectedCharacter.emoji.right;
  }, [selectedCharacter, playerOrientation]);
  
  // Initializar o sistema de áudio
  useEffect(() => {
    // Inicializar o sistema de áudio
    useAudio.getState().initAudioAssets();
    
    // Iniciar o som ambiente de dungeon
    setTimeout(() => {
      useAudio.getState().playAmbience('dungeon');
    }, 500);
    
    return () => {
      // Parar a música quando o componente é desmontado
      useAudio.getState().stopAmbience();
    };
  }, []);

  // Initialize the dungeon
  useEffect(() => {
    generateDungeon();
    setLoading(false);
  }, []);
  
  // Listen for game over event
  useEffect(() => {
    const handleGameOver = () => {
      console.log("Game over event received");
      setGameOver(true);
      
      // Tocar som de morte do jogador
      useAudio.getState().playPlayerDeath();
    };
    
    window.addEventListener("gameOver", handleGameOver);
    
    return () => {
      window.removeEventListener("gameOver", handleGameOver);
    };
  }, []);
  
  // Monitorar mudanças no estado do jogo para reproduzir efeitos sonoros
  useEffect(() => {
    // Verificar transição para modo boss
    if (bossMode && !prevBossModeRef.current) {
      console.log("Transição para modo boss - tocando rugido e música de boss");
      
      // Tocar rugido do boss ao entrar no modo boss
      useAudio.getState().playBossRoar();
      
      // Alterar música para tema de boss
      setTimeout(() => {
        useAudio.getState().playAmbience('boss');
      }, 500);
    } 
    // Verificar saída do modo boss de volta para dungeon normal
    else if (!bossMode && prevBossModeRef.current) {
      console.log("Saindo do modo boss - retornando música normal");
      useAudio.getState().playAmbience('dungeon');
    }
    
    // Atualizar referência
    prevBossModeRef.current = bossMode;
    
    // Verificar derrota de boss
    if (bossMode && bossHealth === 0 && prevLevelRef.current !== currentLevel) {
      console.log("Boss derrotado - tocando som de derrota");
      useAudio.getState().playBossDefeat();
      useAudio.getState().playSuccess();
    }
    
    // Atualizar referência de nível
    prevLevelRef.current = currentLevel;
  }, [bossMode, bossHealth, currentLevel]);
  
  // Boss movement effect - apenas no modo boss e quando o jogo está em andamento
  useEffect(() => {
    if (!bossMode || gameOver) return;
    
    // Usar um intervalo para mover o boss periodicamente
    const bossMovementInterval = setInterval(() => {
      console.log("Tentando mover o boss");
      moveBoss();
    }, 1000); // Verificar movimento a cada segundo
    
    return () => {
      clearInterval(bossMovementInterval);
    };
  }, [bossMode, moveBoss, gameOver]);

  // Estado para controlar quando o último ataque foi feito
  const [lastAttackTime, setLastAttackTime] = useState(0);
  const attackCooldown = 500; // 500ms de cooldown entre ataques para evitar múltiplos ataques simultâneos

  // Função para tentar mover o jogador e tocar som de movimento
  const tryMovePlayer = useCallback((dx: number, dy: number) => {
    const moveSuccess = movePlayer(dx, dy);
    
    // Tocar som de passos se o movimento foi bem-sucedido
    if (moveSuccess) {
      useAudio.getState().playPlayerWalk();
    }
    
    return moveSuccess;
  }, [movePlayer]);
  
  // Handle keyboard input
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Ignore inputs when game is over
    if (gameOver) return;
    
    switch (e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        tryMovePlayer(0, -1);
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        tryMovePlayer(0, 1);
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        tryMovePlayer(-1, 0);
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        tryMovePlayer(1, 0);
        break;
      case ' ': // Spacebar
        const now = Date.now();
        if (now - lastAttackTime > attackCooldown) {
          console.log("Attack attempt!");
          
          // Obter a arma atual
          const currentWeapon = useDungeon.getState().weapons.currentWeapon;
          // Tocar som da arma atual ou som básico
          useAudio.getState().playWeaponSound(currentWeapon || 'basic');
          
          // Calcular a posição alvo com base na orientação do jogador para efeitos visuais
          const { playerPosition, playerOrientation } = useDungeon.getState();
          let targetX = playerPosition.x;
          let targetY = playerPosition.y;
          
          switch (playerOrientation) {
            case 'up':
              targetY -= 1;
              break;
            case 'right':
              targetX += 1;
              break;
            case 'down':
              targetY += 1;
              break;
            case 'left':
              targetX -= 1;
              break;
          }
          
          // Disparar evento visual de arma antes do ataque real (incluindo ataque básico)
          const attackEvent = new CustomEvent("weaponAttack", {
            detail: {
              weaponType: currentWeapon || 'basic',
              targetX,
              targetY
            }
          });
          window.dispatchEvent(attackEvent);
          console.log(`Disparando evento visual para arma: ${currentWeapon || 'basic'}`);

          attack();
          setLastAttackTime(now);
        }
        break;
    }
  }, [tryMovePlayer, attack, gameOver, lastAttackTime, attackCooldown]);

  // Set up keyboard listeners
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
  
  // Handle touch start
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    // No touch processing when game is over
    if (gameOver) return;
    
    // Prevent default to avoid scrolling while swiping (but only during gameplay)
    e.preventDefault();
    
    const touch = e.touches[0];
    setTouchStartPos({ x: touch.clientX, y: touch.clientY });
  }, [gameOver]);
  
  // Handle touch end with improved sensitivity
  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    // Ignore touch controls when game is over
    if (gameOver || !touchStartPos) return;
    
    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStartPos.x;
    const deltaY = touch.clientY - touchStartPos.y;
    const moveDistance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    // Lower threshold for easier swiping (20px instead of 30px)
    const threshold = 20;
    
    // If very little movement, check for double tap
    if (moveDistance < threshold/2) {
      const now = Date.now();
      const timeSinceLastTap = now - lastTapTime;
      
      // Double tap detection (within 300ms)
      if (timeSinceLastTap < 300) {
        // Verificar também o cooldown de ataque
        if (now - lastAttackTime > attackCooldown) {
          console.log("Double tap detected - attacking!");
          
          // Obter a arma atual
          const currentWeapon = useDungeon.getState().weapons.currentWeapon;
          // Tocar som da arma atual ou som básico
          useAudio.getState().playWeaponSound(currentWeapon || 'basic');
          
          // Calcular a posição alvo com base na orientação do jogador para efeitos visuais
          const { playerPosition, playerOrientation } = useDungeon.getState();
          let targetX = playerPosition.x;
          let targetY = playerPosition.y;
          
          switch (playerOrientation) {
            case 'up':
              targetY -= 1;
              break;
            case 'right':
              targetX += 1;
              break;
            case 'down':
              targetY += 1;
              break;
            case 'left':
              targetX -= 1;
              break;
          }
          
          // Disparar evento visual de arma antes do ataque real (incluindo básico)
          const attackEvent = new CustomEvent("weaponAttack", {
            detail: {
              weaponType: currentWeapon || 'basic',
              targetX,
              targetY
            }
          });
          window.dispatchEvent(attackEvent);
          console.log(`Disparando evento visual para arma (toque): ${currentWeapon || 'basic'}`);

          attack();
          // Atualizar o último momento de ataque
          setLastAttackTime(now);
          // Reset tap time to prevent triple tap counting as another double
          setLastTapTime(0);
        } else {
          console.log("Ataque em cooldown!");
        }
      } else {
        // Update last tap time for potential double tap
        setLastTapTime(now);
      }
    } 
    // Otherwise process as a swipe
    else if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // Horizontal swipe
      if (deltaX > threshold) {
        console.log("Swipe right detected");
        tryMovePlayer(1, 0); // Right
      } else if (deltaX < -threshold) {
        console.log("Swipe left detected");
        tryMovePlayer(-1, 0); // Left
      }
    } else {
      // Vertical swipe
      if (deltaY > threshold) {
        console.log("Swipe down detected");
        tryMovePlayer(0, 1); // Down
      } else if (deltaY < -threshold) {
        console.log("Swipe up detected");
        tryMovePlayer(0, -1); // Up
      }
    }
    
    setTouchStartPos(null);
  }, [touchStartPos, movePlayer, attack, lastTapTime, lastAttackTime, attackCooldown, gameOver]);
  
  // Add touch move handler to prevent page scrolling during swipes
  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    // Only prevent default scrolling during gameplay, not on game over screens
    if (touchStartPos && !gameOver) {
      e.preventDefault();
    }
  }, [touchStartPos, gameOver]);

  if (loading || !grid.length) {
    return <div className="flex items-center justify-center h-screen bg-gray-900 text-white">Loading dungeon...</div>;
  }

  // Check if player has collected all treasures and defeated all enemies
  const allTreasuresCollected = treasuresCollected === totalTreasures && totalTreasures > 0;
  const allEnemiesDefeated = enemiesDefeated === totalEnemies && totalEnemies > 0;
  
  // In boss mode, we also need to check if boss health is 0
  const levelComplete = bossMode 
    ? (bossHealth === 0 && enemiesDefeated === totalEnemies)
    : (allTreasuresCollected && allEnemiesDefeated);

  // Render a simple 2D grid
  return (
    <div 
      className="game-container p-1 md:p-2 pb-8 md:pb-12 flex flex-col items-center bg-gray-900 min-h-screen text-white overflow-y-auto"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Componentes de efeitos visuais */}
      <WeaponEffects characterAttacks={selectedCharacter.attacks} />
      <BossEffects />

      {/* Botão de ajuda */}
      <GameHelpDialog />

      {/* Character Selection Screen */}
      {showCharacterSelect && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-95 z-50 flex flex-col items-center justify-center p-4">
          <h1 className="text-2xl md:text-4xl font-bold mb-2 text-yellow-400">🏰 Mini Masmorra 🏰</h1>
          <h2 className="text-lg md:text-2xl mb-6 text-white">Escolhe o teu personagem!</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 max-w-2xl mb-6">
            {CHARACTERS.map((char) => (
              <button
                key={char.id}
                onClick={() => setSelectedCharacter(char)}
                className={`p-3 md:p-4 rounded-xl transition-all duration-200 transform hover:scale-105 ${
                  selectedCharacter.id === char.id
                    ? `${char.color} ring-4 ring-yellow-400 scale-105`
                    : 'bg-gray-700 hover:bg-gray-600'
                }`}
              >
                <div className="text-3xl md:text-4xl mb-1">{char.emoji.right}</div>
                <div className="text-sm md:text-base font-bold">{char.name}</div>
                <div className="text-xs text-gray-300">{char.description}</div>
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowCharacterSelect(false)}
            className="px-8 py-3 bg-green-600 hover:bg-green-500 rounded-xl text-xl font-bold transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            🎮 Jogar!
          </button>

          <p className="mt-4 text-gray-400 text-sm">
            Personagem selecionado: <span className="text-yellow-400 font-bold">{selectedCharacter.name}</span> {selectedCharacter.emoji.right}
          </p>
        </div>
      )}

      <h1 className="text-lg md:text-2xl font-bold my-1 md:my-4">Mini Masmorra</h1>
      
      {/* Level selector for quick testing */}
      <div className="mb-3 flex gap-2 justify-center">
        <button
          className={`px-3 py-1.5 text-xs rounded-lg shadow-md ${currentLevel === 1 ? 'bg-blue-600 ring-2 ring-blue-300' : 'bg-gray-600 hover:bg-gray-500'} transition-all duration-200 transform hover:scale-105`}
          onClick={() => {
            // Resetar para o nível 1 e gerar um novo nível
            useDungeon.setState({
              currentLevel: 1,
              bossMode: false,
              bossHealth: 5,
              maxBossHealth: 5,
              playerHealth: 3,
              maxPlayerHealth: 3,
            });
            // Precisamos regenerar o nível
            generateDungeon();
          }}
        >
          🏠 Nível 1
        </button>
        <button
          className={`px-3 py-1.5 text-xs rounded-lg shadow-md ${currentLevel === 2 ? 'bg-blue-600 ring-2 ring-blue-300' : 'bg-gray-600 hover:bg-gray-500'} transition-all duration-200 transform hover:scale-105`}
          onClick={() => {
            // Resetar para o nível 2 e gerar um novo nível
            useDungeon.setState({
              currentLevel: 2,
              bossMode: false,
              bossHealth: 5,
              maxBossHealth: 5,
              playerHealth: 3,
              maxPlayerHealth: 3,
            });
            // Precisamos regenerar o nível
            generateDungeon();
          }}
        >
          🏯 Nível 2
        </button>
        {/* Botão para acessar o arsenal de armas */}
        <button
          className="px-3 py-1.5 text-xs rounded-lg shadow-md bg-purple-600 hover:bg-purple-500 transition-all duration-200 transform hover:scale-105"
          onClick={() => {
            // Usar a nova função para gerar o arsenal de armas
            const weapons = useDungeon.getState().weapons;
            console.log("Armas disponíveis:", weapons);
            useDungeon.getState().generateArsenal();
          }}
        >
          🎯 Arsenal de Armas
        </button>
        {/* Seletor de dificuldade de boss para testes rápidos */}
        <div className="relative">
          <button
            className={`px-3 py-1.5 text-xs rounded-lg shadow-md ${currentLevel % 3 === 0 ? 'bg-red-600 ring-2 ring-red-300' : 'bg-gray-600 hover:bg-gray-500'} transition-all duration-200 transform hover:scale-105`}
            onClick={() => {
              setShowDifficultySelector(!showDifficultySelector);
            }}
          >
            🔥 Testar Boss
          </button>
          
          {showDifficultySelector && (
            <div className="absolute mt-1 left-0 bg-gray-800 p-2 rounded-lg border border-gray-700 z-10 w-64">
              <p className="text-xs mb-1 text-center font-bold">Escolha a dificuldade do Boss:</p>
              <div className="grid grid-cols-5 gap-1">
                {Array.from({length: 15}, (_, i) => i + 1).map(difficulty => (
                  <button
                    key={difficulty}
                    className={`px-2 py-1 text-xs rounded-lg shadow-md transform hover:scale-110 transition-all duration-200
                      ${difficulty <= 5 ? 'bg-green-600 hover:bg-green-500 ring-1 ring-green-300' : 
                        difficulty <= 10 ? 'bg-yellow-600 hover:bg-yellow-500 ring-1 ring-yellow-300' : 
                        'bg-red-600 hover:bg-red-500 ring-1 ring-red-300'}`}
                    onClick={() => {
                      // Configurar boss com dificuldade específica
                      useDungeon.setState({
                        currentLevel: difficulty * 3,
                        bossMode: true,
                        bossHealth: 5 + difficulty,
                        maxBossHealth: 5 + difficulty,
                        playerHealth: 3,
                        maxPlayerHealth: 3,
                      });
                      generateDungeon();
                      setShowDifficultySelector(false);
                    }}
                  >
                    {difficulty <= 5 ? '🟢' : difficulty <= 10 ? '🟡' : '🔴'} {difficulty}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Score display - more compact for mobile */}
      <div className="mb-1 md:mb-4 bg-gray-800 p-1 md:p-3 rounded-lg shadow-lg border border-gray-700 text-center w-full max-w-xs md:max-w-sm">
        <div className="flex justify-around items-center">
          <div className="flex flex-col items-center">
            <span className="text-yellow-400 font-bold text-lg md:text-xl">💎</span>
            <p className="text-sm md:text-base">
              <span className="font-bold">{treasuresCollected}</span>/<span className="text-xs">{totalTreasures}</span>
            </p>
            <p className="text-xs text-yellow-300">Tesouros</p>
          </div>
          
          <div className="flex flex-col items-center">
            <span className="text-red-400 font-bold text-lg md:text-xl">⚔️</span>
            <p className="text-sm md:text-base">
              <span className="font-bold">{enemiesDefeated}</span>/<span className="text-xs">{totalEnemies}</span>
            </p>
            <p className="text-xs text-red-300">Inimigos</p>
          </div>
          
          <div className="flex flex-col items-center">
            <span className="text-blue-400 font-bold text-lg md:text-xl">🗡️</span>
            <p className="text-sm md:text-base font-bold">
              {attacksRemaining}
            </p>
            <p className="text-xs text-blue-300">Ataques</p>
          </div>
          
          <div className="flex flex-col items-center">
            <span className="text-purple-400 font-bold text-lg md:text-xl">🏆</span>
            <p className="text-sm md:text-base font-bold">
              {bossMode ? Math.ceil(currentLevel/3) : currentLevel}
            </p>
            <p className="text-xs text-purple-300">{bossMode ? "Dif. Boss" : "Nível"}</p>
          </div>
        </div>
        <p className="text-xs text-gray-300 mt-1 bg-gray-700 rounded-md py-1 px-2 shadow-inner">
          {isMobile ? 
            "Deslize para mover • Toque duplo para atacar" : 
            "Setas/WASD para mover • Espaço para atacar"
          }
        </p>
      </div>
      
      {/* Health bars - side by side in a row for better space usage */}
      <div className="flex gap-2 mb-1 md:mb-4 w-full max-w-xs md:max-w-sm justify-between">
        {/* Player health bar - smaller and more compact */}
        <div className="flex-1 bg-blue-900 p-2 rounded-lg text-center shadow-lg border border-blue-700">
          <div className="flex items-center justify-center gap-1 mb-1">
            <span className="text-sm md:text-base">❤️</span>
            <p className="text-xs font-bold uppercase">Jogador</p>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-3 mb-1 overflow-hidden shadow-inner">
            <div 
              className="bg-gradient-to-r from-green-600 to-green-400 h-3 rounded-full transition-all duration-300" 
              style={{ width: `${(playerHealth / maxPlayerHealth) * 100}%` }}
            ></div>
          </div>
          <p className="text-xs md:text-sm flex items-center justify-center gap-1">
            <span className="text-green-300 font-bold">{playerHealth}</span>
            <span className="text-gray-400">/</span>
            <span className="text-green-500">{maxPlayerHealth}</span>
          </p>
        </div>

        {/* Boss health bar (only shown in boss mode when boss is alive) */}
        {bossMode && bossHealth > 0 ? (
          <div className="flex-1 bg-red-900 p-2 rounded-lg text-center shadow-lg border border-red-700">
            <div className="flex items-center justify-center gap-1 mb-1">
              <span className="text-sm md:text-base">🔥</span>
              <p className="text-xs font-bold uppercase">Boss</p>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-3 mb-1 overflow-hidden shadow-inner">
              <div 
                className="bg-gradient-to-r from-red-700 to-red-500 h-3 rounded-full transition-all duration-300" 
                style={{ width: `${(bossHealth / maxBossHealth) * 100}%` }}
              ></div>
            </div>
            <p className="text-xs md:text-sm flex items-center justify-center gap-1">
              <span className="text-red-300 font-bold">{bossHealth}</span>
              <span className="text-gray-400">/</span>
              <span className="text-red-400">{maxBossHealth}</span>
            </p>
          </div>
        ) : (
          <div className="flex-1"></div> // Espaço reservado quando o boss não está visível
        )}
      </div>
      
      {/* Main game area with grid and messages side by side */}
      <div className="w-full flex flex-col md:flex-row items-center md:items-start justify-center gap-2 md:gap-4">
        {/* Left side: Dungeon grid */}
        <div className="relative grid gap-0 border-2 md:border-4 border-gray-700 p-0.5 md:p-1 bg-gray-900 overflow-auto max-w-full transform scale-90 sm:scale-100">
          {/* Efeitos visuais já estão adicionados no topo do componente */}
          
          {grid.map((row, y) => (
            <div key={`row-${y}`} className="flex">
              {row.map((cell, x) => {
                // Set color based on tile type
                let bgColor = "";
                let textColor = "text-white";
                let content = "";
                
                // Check if this cell contains the player
                const isPlayer = playerPosition.x === x && playerPosition.y === y;
                
                // Check if this cell contains a treasure
                const hasTreasure = treasures.some(t => t.x === x && t.y === y && !t.collected);
                
                // Check if this cell contains an enemy
                const enemy = enemies.find(e => e.x === x && e.y === y && !e.defeated);
                const hasEnemy = !!enemy;
                
                // Set cell appearance based on content
                if (isPlayer) {
                  // Display selected character emoji based on orientation
                  content = getPlayerEmoji();
                  bgColor = selectedCharacter.color;
                  textColor = "text-2xl";
                } else if (hasTreasure) {
                  content = "T";
                  bgColor = cell === 0 ? "bg-gray-800" : cell === 2 ? "bg-amber-800" : "bg-gray-600";
                  textColor = "text-yellow-400 font-bold";
                } else if (hasEnemy) {
                  // Special display for boss enemy in boss mode
                  if (bossMode && enemy.id === 1) {
                    // Arsenal Boss (nível 99) é diferente do boss normal
                    if (currentLevel === 99) {
                      content = "👑"; // Boss no arsenal tem um emoji de coroa
                      bgColor = "bg-purple-800";
                      textColor = "text-yellow-300 font-bold";
                    } else {
                      content = "B"; // Boss normal
                      bgColor = "bg-red-700";
                      textColor = "text-yellow-300 font-bold";
                    }
                  } else {
                    content = enemy.type === 'goblin' ? "G" : "S";
                    bgColor = "bg-red-900";
                    textColor = "text-red-400 font-bold";
                  }
                } else {
                  // 0 = Wall, 1 = Floor, 2 = Door
                  switch(cell) {
                    case 0: // Wall
                      bgColor = "bg-gray-800";
                      content = "■";
                      break;
                    case 1: // Floor
                      bgColor = "bg-gray-600";
                      content = "·";
                      break;
                    case 2: // Door
                      bgColor = "bg-amber-800";
                      content = "□";
                      textColor = "text-yellow-200";
                      break;
                  }
                }

                return (
                  <div 
                    key={`cell-${x}-${y}`} 
                    className={`w-4 h-4 md:w-6 md:h-6 flex items-center justify-center ${bgColor} ${textColor} text-xs md:text-base font-bold 
                    ${isPlayer ? 'animate-pulse shadow-md shadow-blue-400' : 
                      hasEnemy && bossMode && enemy.id === 1 && currentLevel === 99 ? 
                        'shadow-lg shadow-purple-400 border-2 border-yellow-300 animate-glow scale-110' : 
                      hasEnemy ? 'shadow-sm shadow-red-400' : 
                      hasTreasure ? 'animate-bounce shadow-sm shadow-yellow-400' : 
                      ''} 
                    rounded-sm transition-all duration-200 hover:scale-110 border border-gray-900`}
                  >
                    {content}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        
        {/* Right side: Game messages and status */}
        <div className="flex flex-col gap-2 w-full md:w-auto md:min-w-[200px]">
          {/* Arsenal de Armas */}
          {(() => {
            const { weapons, weaponItems, currentLevel } = useDungeon.getState();
            const hasAnyWeapon = weapons.bow || weapons.bombs || weapons.axe;
            
            // Verificar se estamos na sala de arsenal pelo nível 99 (específico para arsenal)
            const isArsenalRoom = currentLevel === 99;
            
            // Mostra o display de armas se o jogador tem alguma arma ou está no arsenal
            if (!hasAnyWeapon && !isArsenalRoom) return null;
            
            return (
              <div className="bg-gray-800 p-2 rounded-lg border border-gray-700 mb-2">
                <div className="flex flex-col gap-2">
                  <h3 className="text-sm font-bold text-center text-purple-300">Arsenal de Armas</h3>
                  
                  <div className="flex justify-center gap-2 flex-wrap">
                    <button 
                      className={`px-2 py-1 rounded text-xs ${weapons.currentWeapon === 'bow' ? 'bg-blue-600' : 'bg-gray-700'} ${!weapons.bow && !isArsenalRoom ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700'}`}
                      onClick={() => {
                        if (weapons.bow || isArsenalRoom) {
                          useDungeon.getState().setCurrentWeapon('bow');
                        }
                      }}
                      disabled={!weapons.bow && !isArsenalRoom}
                    >
                      🏹 Arco
                      <div className="text-xs text-gray-300 mt-1">Ataque à distância</div>
                    </button>
                    
                    <button 
                      className={`px-2 py-1 rounded text-xs ${weapons.currentWeapon === 'bombs' ? 'bg-blue-600' : 'bg-gray-700'} ${!weapons.bombs && !isArsenalRoom ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700'}`}
                      onClick={() => {
                        if (weapons.bombs || isArsenalRoom) {
                          useDungeon.getState().setCurrentWeapon('bombs');
                        }
                      }}
                      disabled={!weapons.bombs && !isArsenalRoom}
                    >
                      💣 Bombas
                      <div className="text-xs text-gray-300 mt-1">Área de efeito</div>
                    </button>
                    
                    <button 
                      className={`px-2 py-1 rounded text-xs ${weapons.currentWeapon === 'axe' ? 'bg-blue-600' : 'bg-gray-700'} ${!weapons.axe && !isArsenalRoom ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-700'}`}
                      onClick={() => {
                        if (weapons.axe || isArsenalRoom) {
                          useDungeon.getState().setCurrentWeapon('axe');
                        }
                      }}
                      disabled={!weapons.axe && !isArsenalRoom}
                    >
                      🪓 Machado
                      <div className="text-xs text-gray-300 mt-1">Dano triplo</div>
                    </button>
                  </div>
                  
                  <button
                    className={`mt-1 px-3 py-1 rounded-lg font-bold text-xs ${isArsenalRoom ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'}`}
                    onClick={() => {
                      console.log("Attack attempt from button!");
                      
                      // Obter a arma atual e informações do jogador
                      const { weapons, playerPosition, playerOrientation } = useDungeon.getState();
                      const currentWeapon = weapons.currentWeapon;
                      
                      // Tocar som da arma atual ou som básico
                      useAudio.getState().playWeaponSound(currentWeapon || 'basic');
                      
                      // Calcular a posição alvo com base na orientação do jogador para efeitos visuais
                      let targetX = playerPosition.x;
                      let targetY = playerPosition.y;
                      
                      switch (playerOrientation) {
                        case 'up':
                          targetY -= 1;
                          break;
                        case 'right':
                          targetX += 1;
                          break;
                        case 'down':
                          targetY += 1;
                          break;
                        case 'left':
                          targetX -= 1;
                          break;
                      }
                      
                      // Disparar evento visual de arma antes do ataque real (incluindo básico)
                      const attackEvent = new CustomEvent("weaponAttack", {
                        detail: {
                          weaponType: currentWeapon || 'basic',
                          targetX,
                          targetY
                        }
                      });
                      window.dispatchEvent(attackEvent);
                      console.log(`Disparando evento visual para arma (botão): ${currentWeapon || 'basic'}`);

                      useDungeon.getState().attack();
                    }}
                  >
                    Atacar {weapons.currentWeapon ? selectedCharacter.attacks[weapons.currentWeapon as keyof typeof selectedCharacter.attacks] : selectedCharacter.attacks.basic}
                  </button>
                  
                  <div className="text-xs text-center text-gray-400 mt-1">
                    {isArsenalRoom ? "Colete e teste as armas nos inimigos" : "Ou use espaço/toque duplo para atacar"}
                  </div>
                  
                  {isArsenalRoom && (
                    <button
                      className="mt-2 bg-red-600 px-3 py-1 rounded-lg font-bold hover:bg-red-700 text-xs"
                      onClick={() => {
                        // Voltar para um nível normal
                        useDungeon.setState({
                          currentLevel: 1,
                          bossMode: false,
                        });
                        useDungeon.getState().generateDungeon();
                      }}
                    >
                      Sair do Modo de Treino
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
          
          {/* Game Over message */}
          {gameOver ? (
            <div className="bg-red-900 p-2 md:p-4 rounded-lg text-center border-2 border-red-700">
              <h2 className="text-lg md:text-2xl font-bold">💀 Fim de Jogo! 💀</h2>
              <p className="text-sm md:text-base mt-1 md:mt-2">
                {playerHealth <= 0 
                  ? "Perdeste todos os teus pontos de vida!" 
                  : "Moveste-te para um inimigo e morreste!"}
              </p>
              <p className="text-xs text-red-300 mt-1">
                {playerHealth <= 0 
                  ? "Cuidado com os inimigos e especialmente com o boss!" 
                  : "Usa espaço/toque duplo para atacar inimigos à distância."}
              </p>
              <button 
                className="mt-2 md:mt-4 bg-blue-600 px-3 md:px-6 py-1 md:py-2 rounded-lg font-bold hover:bg-blue-700 text-sm md:text-base"
                onClick={() => {
                  setGameOver(false);
                  generateDungeon();
                }}
              >
                Tentar Novamente
              </button>
            </div>
          ) : levelComplete ? (
            <div className="bg-green-800 p-2 md:p-4 rounded-lg text-center border-2 border-green-600">
              <h2 className="text-lg md:text-2xl font-bold">
                {bossMode && enemiesDefeated === 1 ? 
                  `🏆 Boss (Dificuldade ${Math.ceil(currentLevel/3)}) Derrotado! 🏆` : 
                  "🎉 Nível Completo! 🎉"
                }
              </h2>
              <p className="text-sm md:text-base mt-1 md:mt-2">
                Tesouros: {treasuresCollected}/{totalTreasures} • Inimigos: {enemiesDefeated}/{totalEnemies}
              </p>
              <p className="text-xs text-green-300 mt-1">
                {bossMode && enemiesDefeated === 1 ? 
                  `Derrotaste o Boss (Dificuldade ${Math.ceil(currentLevel/3)})! Continua a explorar masmorras mais difíceis!` : 
                  `Completaste o nível ${currentLevel}!`
                }
              </p>
              
              {/* Different buttons based on game state */}
              {bossMode && enemiesDefeated === 1 ? (
                // Boss level completed - player can continue to higher levels or restart
                <div className="flex flex-col md:flex-row gap-2 justify-center mt-2 md:mt-4">
                  {/* Seletor de dificuldade do boss para o próximo nível */}
                  <div className="mt-2 md:mt-4 flex flex-col gap-2">
                    <p className="text-yellow-300 font-bold">Escolha a dificuldade do próximo boss:</p>
                    <div className="flex flex-wrap gap-2 justify-center max-w-md">
                      {/* Dificuldades 1-5 (Fácil) */}
                      {[1, 2, 3, 4, 5].map(difficulty => (
                        <button 
                          key={difficulty}
                          className="bg-green-600 px-3 py-1 rounded-lg font-bold hover:bg-green-700 text-sm"
                          onClick={() => {
                            // Definir nível do próximo boss
                            const newLevel = difficulty * 3; // Level 3, 6, 9, 12, 15 (bosses)
                            useDungeon.setState({
                              currentLevel: newLevel,
                              bossMode: true,
                              bossHealth: 5 + difficulty,
                              maxBossHealth: 5 + difficulty,
                            });
                            advanceToNextLevel();
                          }}
                        >
                          {difficulty}
                        </button>
                      ))}
                      
                      {/* Dificuldades 6-10 (Médio) */}
                      {[6, 7, 8, 9, 10].map(difficulty => (
                        <button 
                          key={difficulty}
                          className="bg-yellow-600 px-3 py-1 rounded-lg font-bold hover:bg-yellow-700 text-sm"
                          onClick={() => {
                            // Definir nível do próximo boss
                            const newLevel = difficulty * 3; // Level 18, 21, 24, 27, 30 (bosses)
                            useDungeon.setState({
                              currentLevel: newLevel,
                              bossMode: true,
                              bossHealth: 5 + difficulty,
                              maxBossHealth: 5 + difficulty,
                            });
                            advanceToNextLevel();
                          }}
                        >
                          {difficulty}
                        </button>
                      ))}
                      
                      {/* Dificuldades 11-15 (Difícil) */}
                      {[11, 12, 13, 14, 15].map(difficulty => (
                        <button 
                          key={difficulty}
                          className="bg-red-600 px-3 py-1 rounded-lg font-bold hover:bg-red-700 text-sm"
                          onClick={() => {
                            // Definir nível do próximo boss
                            const newLevel = difficulty * 3; // Level 33, 36, 39, 42, 45 (bosses)
                            useDungeon.setState({
                              currentLevel: newLevel,
                              bossMode: true,
                              bossHealth: 5 + difficulty,
                              maxBossHealth: 5 + difficulty,
                            });
                            advanceToNextLevel();
                          }}
                        >
                          {difficulty}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button 
                    className="bg-gray-600 px-3 md:px-6 py-1 md:py-2 rounded-lg font-bold hover:bg-gray-700 text-sm md:text-base"
                    onClick={() => {
                      // Reset to level 1
                      generateDungeon();
                    }}
                  >
                    Reiniciar
                  </button>
                </div>
              ) : !bossMode ? (
                // Regular level completed, but not final level
                <div className="flex flex-col md:flex-row gap-2 justify-center mt-2 md:mt-4">
                  <button 
                    className="bg-blue-600 px-3 md:px-6 py-1 md:py-2 rounded-lg font-bold hover:bg-blue-700 text-sm md:text-base"
                    onClick={() => {
                      // Advance to next level
                      advanceToNextLevel();
                    }}
                  >
                    Próximo Nível
                  </button>
                  <button 
                    className="bg-gray-600 px-3 md:px-6 py-1 md:py-2 rounded-lg font-bold hover:bg-gray-700 text-sm md:text-base"
                    onClick={() => {
                      // Reset to level 1
                      generateDungeon();
                    }}
                  >
                    Reiniciar
                  </button>
                </div>
              ) : (
                // Something went wrong - fallback
                <button 
                  className="mt-2 md:mt-4 bg-blue-600 px-3 md:px-6 py-1 md:py-2 rounded-lg font-bold hover:bg-blue-700 text-sm md:text-base"
                  onClick={() => {
                    generateDungeon();
                  }}
                >
                  Jogar Novamente
                </button>
              )}
            </div>
          ) : allTreasuresCollected && !allEnemiesDefeated ? (
            <div className="bg-amber-800 p-2 md:p-3 rounded-lg text-center text-sm">
              <p>Encontraste todos os tesouros! Agora derrota os inimigos restantes.</p>
            </div>
          ) : null}
          
          {/* Mobile-specific swipe instructions */}
          {isMobile && (
            <div className="bg-blue-900 p-1 md:p-2 rounded-lg text-center text-xs">
              <p>Deslize para mover • Toque duplo para atacar na direção em que estás virado</p>
            </div>
          )}
          
          {/* Legend */}
          <div className="text-xs md:text-sm bg-gray-800 p-1 md:p-3 rounded-lg">
            <div className="flex flex-wrap gap-1 md:gap-2">
              <span><span className="text-sm md:text-lg">■</span>=Parede</span>
              <span><span className="text-sm md:text-lg">·</span>=Chão</span>
              <span><span className="text-sm md:text-lg text-yellow-200">□</span>=Porta</span>
            </div>
            <div className="flex flex-wrap gap-1 md:gap-2 mt-1 items-center">
              <span><span className="text-sm md:text-lg">{selectedCharacter.emoji.right}</span>=Tu ({selectedCharacter.name})</span>
              <button
                onClick={() => setShowCharacterSelect(true)}
                className="px-2 py-0.5 bg-purple-600 hover:bg-purple-500 rounded text-xs"
              >
                Mudar
              </button>
              <span><span className="text-sm md:text-lg text-yellow-400 font-bold">T</span>=Tesouro</span>
            </div>
            <div className="flex flex-wrap gap-1 md:gap-2 mt-1">
              <span><span className="text-sm md:text-lg text-red-400 font-bold">G</span>=Goblin</span>
              <span><span className="text-sm md:text-lg text-red-400 font-bold">S</span>=Esqueleto</span>
              {bossMode && <span><span className="text-sm md:text-lg text-yellow-300 font-bold bg-red-700 px-1">B</span>=Boss (Dificuldade {Math.ceil(currentLevel/3)})</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

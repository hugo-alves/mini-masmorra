import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { useAudio } from "./useAudio";

// Tile types
export enum TileType {
  WALL = 0,
  FLOOR = 1,
  DOOR = 2,
}

// Position interface
export interface Position {
  x: number;
  y: number;
}

export type Orientation = 'up' | 'right' | 'down' | 'left';

// Treasure interface
export interface Treasure extends Position {
  id: number;
  collected: boolean;
}

export interface Enemy extends Position {
  id: number;
  type: 'goblin' | 'skeleton'; // Simple enemy types
  defeated: boolean;
}

export interface Weapon extends Position {
  id: number;
  type: WeaponType;
  collected: boolean;
}

export interface Key extends Position {
  id: number;
  collected: boolean;
}

export interface Bomb extends Position {
  id: number;
  exploded: boolean;
  placedAt: number; // timestamp quando foi colocada
}

export type WeaponType = 'bow' | 'bombs' | 'axe' | null;

export interface Weapons {
  bow: boolean;      // Arco e flecha - desbloqueado após derrotar o 1° boss
  bombs: boolean;    // Bombas - desbloqueado após derrotar o 5° boss
  axe: boolean;      // Machado - desbloqueado após derrotar o 10° boss
  currentWeapon: WeaponType; // Arma atualmente selecionada
}

// Dungeon state interface
interface DungeonState {
  mapWidth: number;
  mapHeight: number;
  grid: TileType[][];
  playerPosition: Position;
  playerOrientation: Orientation;
  attacksRemaining: number;
  treasures: Treasure[];
  enemies: Enemy[];
  weapons: Weapons; // Armas especiais do jogador
  weaponItems: Weapon[]; // Itens de armas para coletar no mapa
  keys: Key[]; // Chaves para coletar
  keysCollected: number; // Quantidade de chaves coletadas
  bombs: Bomb[]; // Lista de bombas colocadas
  treasuresCollected: number;
  totalTreasures: number;
  enemiesDefeated: number;
  totalEnemies: number;
  currentLevel: number;
  bossMode: boolean;
  bossHealth: number;
  maxBossHealth: number;
  playerHealth: number; // Vida do jogador
  maxPlayerHealth: number; // Vida máxima do jogador
  lastBossMoveTime: number; // Último momento em que o boss se moveu
  
  // Actions
  generateDungeon: (nextLevel?: boolean) => void;
  movePlayer: (dx: number, dy: number) => boolean;
  collectTreasure: (x: number, y: number) => boolean;
  collectKey: (x: number, y: number) => boolean; // Nova função para coletar chaves
  collectWeapon: (x: number, y: number) => boolean; // Nova função para coletar armas
  fightEnemy: (x: number, y: number) => boolean;
  attack: () => boolean;
  reset: () => void;
  advanceToNextLevel: () => void;
  moveBoss: () => void; // Nova função para mover o boss
  takeDamage: (amount: number) => void; // Nova função para o jogador tomar dano
  
  // Ações específicas para armas
  useWeapon: (weaponType: WeaponType) => boolean; // Usar a arma equipada
  setCurrentWeapon: (weaponType: WeaponType) => void; // Equipar uma arma
  placeBomb: (x: number, y: number) => void; // Colocar uma bomba
  explodeBomb: (bombId: number) => void; // Explodir uma bomba específica
  generateArsenal: () => void; // Gerar sala de arsenal para testar armas
}

// Função para lidar com a derrota do boss
const handleBossDefeat = (
  enemy: Enemy, 
  set: (fn: (state: DungeonState) => Partial<DungeonState>) => void, 
  get: () => DungeonState
) => {
  console.log("Boss defeated!");
  
  // Tocar som de derrota do boss
  try {
    if (useAudio && useAudio.getState) {
      const audioState = useAudio.getState();
      if (audioState && audioState.playBossDefeat) {
        audioState.playBossDefeat();
      }
    }
  } catch (e) {
    console.error("Error playing boss defeat sound:", e);
  }
  
  // Derrotar o inimigo boss
  set(state => ({
    enemies: state.enemies.map(e => 
      e.id === enemy.id ? { ...e, defeated: true } : e
    ),
    enemiesDefeated: state.enemiesDefeated + 1
  }));
  
  // Desbloquear armas especiais com base no nível do boss
  const currentLevel = get().currentLevel;
  let unlockedWeapon: WeaponType = null;
  
  if (currentLevel === 3) {
    // Nível 3 (1° boss) - Desbloquear o arco
    unlockedWeapon = 'bow';
  } else if (currentLevel === 15) {
    // Nível 15 (5° boss) - Desbloquear bombas
    unlockedWeapon = 'bombs';
  } else if (currentLevel === 30) {
    // Nível 30 (10° boss) - Desbloquear machado
    unlockedWeapon = 'axe';
  }
  
  if (unlockedWeapon) {
    set(state => ({
      weapons: {
        ...state.weapons,
        [unlockedWeapon]: true,
        currentWeapon: unlockedWeapon
      }
    }));
    console.log(`Você desbloqueou uma nova arma: ${unlockedWeapon}!`);
  }
};

export const useDungeon = create<DungeonState>((set, get) => ({
    mapWidth: 15,
    mapHeight: 15,
    grid: [],
    playerPosition: { x: 1, y: 1 },
    playerOrientation: 'right',
    attacksRemaining: 5,
    treasures: [],
    enemies: [],
    weapons: {
      bow: false,
      bombs: false,
      axe: false,
      currentWeapon: null
    },
    weaponItems: [], // Lista de itens de armas para coletar
    keys: [], // Lista de chaves para coletar
    keysCollected: 0,
    bombs: [], // Lista de bombas colocadas
    treasuresCollected: 0,
    totalTreasures: 0,
    enemiesDefeated: 0,
    totalEnemies: 0,
    currentLevel: 1,
    bossMode: false,
    bossHealth: 5,
    maxBossHealth: 5,
    playerHealth: 3,
    maxPlayerHealth: 3,
    lastBossMoveTime: 0,
    
    // Funções que precisam ser implementadas para atender à interface
    useWeapon: (weaponType: WeaponType) => {
      console.log(`Usando arma: ${weaponType}`);
      
      // Tocar efeito sonoro correspondente à arma usada
      try {
        if (useAudio && useAudio.getState) {
          const audioState = useAudio.getState();
          if (audioState && audioState.playWeaponSound && weaponType) {
            audioState.playWeaponSound(weaponType);
          }
        }
      } catch (e) {
        console.error("Error playing weapon sound:", e);
      }
      
      return true;
    },
    
    setCurrentWeapon: (weaponType: WeaponType) => {
      set(state => ({
        weapons: {
          ...state.weapons,
          currentWeapon: weaponType
        }
      }));
      console.log(`Arma atual definida para: ${weaponType}`);
    },
    
    placeBomb: (x: number, y: number) => {
      const newBomb: Bomb = {
        id: Date.now(),
        x,
        y,
        exploded: false,
        placedAt: Date.now()
      };
      
      set(state => ({
        bombs: [...state.bombs, newBomb]
      }));
      
      console.log(`Bomba colocada em (${x}, ${y})`);
    },
    
    explodeBomb: (bombId: number) => {
      const { bombs, enemies, grid } = get();
      const bomb = bombs.find(b => b.id === bombId && !b.exploded);
      
      if (!bomb) return;
      
      // Marcar a bomba como explodida
      const updatedBombs = bombs.map(b => {
        if (b.id === bombId) {
          return { ...b, exploded: true };
        }
        return b;
      });
      
      // Definir área de explosão (4 quadrados adjacentes)
      const explosionArea = [
        { x: bomb.x, y: bomb.y - 1 }, // Acima
        { x: bomb.x + 1, y: bomb.y }, // Direita
        { x: bomb.x, y: bomb.y + 1 }, // Abaixo
        { x: bomb.x - 1, y: bomb.y }, // Esquerda
      ];
      
      // Verificar inimigos na área de explosão
      let updatedEnemies = [...enemies];
      let enemiesKilled = 0;
      
      explosionArea.forEach(pos => {
        // Verificar se a posição está dentro dos limites
        if (pos.x < 0 || pos.x >= get().mapWidth || pos.y < 0 || pos.y >= get().mapHeight) {
          return;
        }
        
        // Verificar se há uma parede
        if (grid[pos.y][pos.x] === TileType.WALL) {
          return;
        }
        
        // Verificar se há inimigos
        enemies.forEach(enemy => {
          if (!enemy.defeated && enemy.x === pos.x && enemy.y === pos.y) {
            // Derrotar o inimigo
            updatedEnemies = updatedEnemies.map(e => {
              if (e.id === enemy.id) {
                return { ...e, defeated: true };
              }
              return e;
            });
            enemiesKilled++;
          }
        });
      });
      
      // Atualizar o estado
      set(state => ({
        bombs: updatedBombs,
        enemies: updatedEnemies,
        enemiesDefeated: state.enemiesDefeated + enemiesKilled
      }));
      
      console.log(`Bomba ${bombId} explodiu! ${enemiesKilled} inimigos derrotados.`);
    },
    
    collectKey: (x: number, y: number) => {
      const { keys } = get();
      let keyFound = false;
      
      const updatedKeys = keys.map(key => {
        if (key.x === x && key.y === y && !key.collected) {
          keyFound = true;
          return { ...key, collected: true };
        }
        return key;
      });
      
      if (keyFound) {
        set(state => ({
          keys: updatedKeys,
          keysCollected: state.keysCollected + 1
        }));
        
        console.log(`Chave coletada em (${x}, ${y})! Total: ${get().keysCollected + 1}`);
        
        // Tocar som de sucesso
        try {
          if (useAudio && useAudio.getState) {
            const audioState = useAudio.getState();
            if (audioState && audioState.playSuccess) {
              audioState.playSuccess();
            }
          }
        } catch (e) {
          console.error("Error playing sound:", e);
        }
        
        return true;
      }
      
      return false;
    },
    
    collectWeapon: (x: number, y: number) => {
      const { weaponItems, weapons } = get();
      let weaponFound = false;
      let weaponType: WeaponType = null;
      
      const updatedWeaponItems = weaponItems.map(weapon => {
        if (weapon.x === x && weapon.y === y && !weapon.collected) {
          weaponFound = true;
          weaponType = weapon.type;
          return { ...weapon, collected: true };
        }
        return weapon;
      });
      
      if (weaponFound && weaponType) {
        // Atualizar o inventário de armas do jogador
        const updatedWeapons = { ...weapons };
        // Aqui estamos fazendo um cast explícito para evitar erros de tipagem
        (updatedWeapons[weaponType as keyof Omit<Weapons, 'currentWeapon'>] as boolean) = true;
        updatedWeapons.currentWeapon = weaponType;
        
        set({
          weaponItems: updatedWeaponItems,
          weapons: updatedWeapons
        });
        
        console.log(`Arma coletada: ${weaponType}`);
        
        // Tocar som de sucesso
        try {
          if (useAudio && useAudio.getState) {
            const audioState = useAudio.getState();
            if (audioState && audioState.playSuccess) {
              audioState.playSuccess();
            }
          }
        } catch (e) {
          console.error("Error playing sound:", e);
        }
        
        return true;
      }
      
      return false;
    },
    
    generateDungeon: (nextLevel = false) => {
      const { mapWidth, mapHeight, currentLevel: prevLevel } = get();
      
      // Set the level (increment if nextLevel is true)
      let currentLevel = nextLevel ? prevLevel + 1 : prevLevel;
      
      // Initialize with walls
      let newGrid: TileType[][] = Array(mapHeight)
        .fill(null)
        .map(() => Array(mapWidth).fill(TileType.WALL));
      
      // Function to create a room
      const createRoom = (x: number, y: number, width: number, height: number) => {
        for (let j = y; j < y + height; j++) {
          for (let i = x; i < x + width; i++) {
            if (i > 0 && i < mapWidth - 1 && j > 0 && j < mapHeight - 1) {
              newGrid[j][i] = TileType.FLOOR;
            }
          }
        }
      };
      
      // Function to create a horizontal corridor
      const createHorizontalCorridor = (y: number, startX: number, endX: number) => {
        const min = Math.min(startX, endX);
        const max = Math.max(startX, endX);
        
        for (let i = min; i <= max; i++) {
          if (i > 0 && i < mapWidth - 1 && y > 0 && y < mapHeight - 1) {
            newGrid[y][i] = TileType.FLOOR;
          }
        }
      };
      
      // Function to create a vertical corridor
      const createVerticalCorridor = (x: number, startY: number, endY: number) => {
        const min = Math.min(startY, endY);
        const max = Math.max(startY, endY);
        
        for (let j = min; j <= max; j++) {
          if (x > 0 && x < mapWidth - 1 && j > 0 && j < mapHeight - 1) {
            newGrid[j][x] = TileType.FLOOR;
          }
        }
      };
      
      // Check if we're on a boss level (every 3rd level: 3, 6, 9, etc.)
      const isBossLevel = currentLevel % 3 === 0 && currentLevel > 0;
      
      if (isBossLevel) {
        // Create a special boss room with open space in the middle
        console.log("Generating boss level!");
        
        // Create a large central room for the boss
        createRoom(5, 5, 6, 6);
        
        // Create entrance room
        createRoom(1, 1, 4, 4);
        
        // Create a clear corridor connecting the entrance to the boss room
        createRoom(3, 3, 2, 7); // Vertical corridor room
        
        // Connect rooms with corridors
        createHorizontalCorridor(3, 3, 7);
        
        // Add doors to provide transition points
        newGrid[3][3] = TileType.DOOR; // Door at the entrance room exit
        newGrid[5][7] = TileType.DOOR; // Door at the boss room
        
        // Place the boss in the center of the room
        let enemiesList: Enemy[] = [{
          id: 1,
          x: 8,
          y: 8,
          type: 'goblin', // We'll display this differently in the UI
          defeated: false
        }];
        
        // Add some treasures around the room
        let treasuresList: Treasure[] = [];
        let treasureId = 1;
        
        // Place treasures in fixed positions around the boss room
        const treasurePositions = [
          { x: 6, y: 6 },
          { x: 10, y: 6 },
          { x: 6, y: 10 },
          { x: 10, y: 10 }
        ];
        
        treasurePositions.forEach(pos => {
          treasuresList.push({
            id: treasureId++,
            x: pos.x,
            y: pos.y,
            collected: false
          });
        });
        
        // Calcular a dificuldade do boss com base no nível
        // O boss fica progressivamente mais forte nos níveis mais altos
        const bossMaxHealth = 5 + Math.floor(currentLevel / 3) * 2; // 5 HP no nível 3, 7 HP no nível 6, 9 HP no nível 9, etc.
        const playerMaxHealth = 3 + Math.min(Math.floor(currentLevel / 6), 2); // Máximo de 5 de vida para o jogador em níveis altos
        const bossAttacks = 10 + Math.floor(currentLevel / 3) * 5; // Mais ataques nos níveis mais altos
        
        // Set the state for the boss level
        set({
          grid: newGrid,
          playerPosition: { x: 1, y: 1 },
          playerOrientation: 'right',
          attacksRemaining: bossAttacks,
          treasures: treasuresList,
          enemies: enemiesList,
          treasuresCollected: 0,
          totalTreasures: treasuresList.length,
          enemiesDefeated: 0,
          totalEnemies: enemiesList.length,
          currentLevel,
          bossMode: true,
          bossHealth: bossMaxHealth,
          maxBossHealth: bossMaxHealth,
          playerHealth: playerMaxHealth,
          maxPlayerHealth: playerMaxHealth,
          lastBossMoveTime: Date.now()
        });
        
        console.log("Boss level generated!");
        console.log("Grid dimensions:", mapWidth, "x", mapHeight);
        console.log("Player starting at position:", { x: 1, y: 1 });
        console.log("Boss position:", { x: 8, y: 8 });
        
        return;
      }
      
      // Regular level generation (mais complexo em níveis mais altos)
      let numRooms = 4;
      let numEnemies = 4 + (currentLevel - 1) * 2; // Mais inimigos por nível
      let numTreasures = 5 + Math.floor(currentLevel / 2); // Mais tesouros em níveis altos
      
      // Níveis não-boss têm dificuldade crescente
      if (!isBossLevel && currentLevel > 2) {
        console.log(`Generating post-boss level ${currentLevel}!`);
        
        // Aumentar inimigos e tesouros em níveis pós-boss
        // Calcula o número de inimigos, mas limitado a no máximo (attacks - 2) para sempre ter uma margem
        numEnemies = Math.min(8 + (currentLevel - 3) * 2, 18); // Máximo de 18 inimigos 
        numTreasures = Math.min(7 + (currentLevel - 3), 15); // Máximo de 15 tesouros
        
        // Gerar layout dinâmico para níveis pós-boss
        // Mais salas e mais complexas
        const numRoomsPostBoss = Math.min(4 + Math.floor((currentLevel - 3) / 2), 8);
        
        // Gerar salas aleatórias espalhadas pelo mapa
        for (let i = 0; i < numRoomsPostBoss; i++) {
          const roomWidth = 3 + Math.floor(Math.random() * 4);
          const roomHeight = 3 + Math.floor(Math.random() * 4);
          const roomX = 1 + Math.floor(Math.random() * (mapWidth - roomWidth - 2));
          const roomY = 1 + Math.floor(Math.random() * (mapHeight - roomHeight - 2));
          
          // Não gerar sala na posição inicial do jogador
          if (!(roomX <= 2 && roomY <= 2)) {
            createRoom(roomX, roomY, roomWidth, roomHeight);
            
            // Conectar a sala anterior com a nova sala
            if (i > 0) {
              const corridorX = roomX + Math.floor(roomWidth / 2);
              const corridorY = roomY + Math.floor(roomHeight / 2);
              
              // Criar um cruzamento no centro do mapa
              createVerticalCorridor(corridorX, 1, corridorY);
              createHorizontalCorridor(corridorY, 1, corridorX);
              
              // Adicionar portas aleatórias
              if (Math.random() > 0.5) {
                newGrid[corridorY][1 + Math.floor(Math.random() * 5)] = TileType.DOOR;
              }
            }
          }
        }
        
        // Garantir que a sala inicial do jogador esteja presente
        createRoom(1, 1, 4, 4);
        
        // Conectar a sala inicial com o resto do mapa
        createHorizontalCorridor(3, 4, mapWidth - 2);
        createVerticalCorridor(4, 3, mapHeight - 2);
        
        // Colocar portas aleatórias
        for (let i = 0; i < 3 + (currentLevel % 5); i++) {
          const doorX = 3 + Math.floor(Math.random() * (mapWidth - 6));
          const doorY = 3 + Math.floor(Math.random() * (mapHeight - 6));
          
          if (newGrid[doorY][doorX] === TileType.FLOOR) {
            newGrid[doorY][doorX] = TileType.DOOR;
          }
        }
      }
      // Níveis iniciais (1 e 2) com layouts predefinidos
      else if (currentLevel === 1) {
        // Level 1 layout
        createRoom(1, 1, 4, 4);
        createRoom(8, 2, 5, 4);
        createRoom(3, 9, 4, 4);
        createRoom(9, 10, 4, 3);
        
        // Connect rooms with corridors
        createHorizontalCorridor(3, 5, 8);
        createVerticalCorridor(4, 5, 9);
        createHorizontalCorridor(10, 7, 9);
        
        // Add doors between rooms and corridors
        newGrid[3][5] = TileType.DOOR;
        newGrid[5][4] = TileType.DOOR;
        newGrid[10][7] = TileType.DOOR;
      } else if (currentLevel === 2) {
        // Level 2 layout - more complex
        createRoom(1, 1, 4, 4);
        createRoom(8, 2, 5, 4);
        createRoom(3, 8, 4, 4);
        createRoom(9, 8, 4, 4);
        createRoom(4, 4, 3, 3); // Additional central room
        
        // Connect rooms with corridors
        createHorizontalCorridor(3, 5, 8);
        createVerticalCorridor(10, 4, 8);
        createHorizontalCorridor(9, 7, 9);
        createVerticalCorridor(5, 4, 8);
        
        // Add doors
        newGrid[3][5] = TileType.DOOR;
        newGrid[5][4] = TileType.DOOR;
        newGrid[9][7] = TileType.DOOR;
        newGrid[4][5] = TileType.DOOR;
        newGrid[5][10] = TileType.DOOR;
      }
      
      // Place treasures throughout the dungeon
      let treasuresList: Treasure[] = [];
      let treasureId = 1;
      
      // Helper to place treasures randomly on floor tiles
      const placeTreasure = () => {
        for (let attempt = 0; attempt < 100; attempt++) {
          const tx = Math.floor(Math.random() * (mapWidth - 2)) + 1;
          const ty = Math.floor(Math.random() * (mapHeight - 2)) + 1;
          
          // Only place on floor tiles and not where player starts
          if (newGrid[ty][tx] === TileType.FLOOR && !(tx === 1 && ty === 1)) {
            // Check if treasure already exists at this position
            if (!treasuresList.some(t => t.x === tx && t.y === ty)) {
              treasuresList.push({
                id: treasureId++,
                x: tx,
                y: ty,
                collected: false
              });
              return true;
            }
          }
        }
        return false;
      };
      
      // Place treasures
      let treasuresPlaced = 0;
      for (let i = 0; i < numTreasures; i++) {
        if (placeTreasure()) {
          treasuresPlaced++;
        }
      }
      
      // Place enemies throughout the dungeon
      let enemiesList: Enemy[] = [];
      let enemyId = 1;
      
      // Helper to place enemies randomly on floor tiles
      const placeEnemy = () => {
        for (let attempt = 0; attempt < 100; attempt++) {
          const ex = Math.floor(Math.random() * (mapWidth - 2)) + 1;
          const ey = Math.floor(Math.random() * (mapHeight - 2)) + 1;
          
          // Only place on floor tiles, not where player starts, and not where treasures are
          if (newGrid[ey][ex] === TileType.FLOOR && 
              !(ex === 1 && ey === 1) &&
              !treasuresList.some(t => t.x === ex && t.y === ey)) {
            
            // Check if enemy already exists at this position
            if (!enemiesList.some(e => e.x === ex && e.y === ey)) {
              // Randomly choose enemy type
              const enemyType = Math.random() < 0.5 ? 'goblin' : 'skeleton';
              
              enemiesList.push({
                id: enemyId++,
                x: ex,
                y: ey,
                type: enemyType,
                defeated: false
              });
              return true;
            }
          }
        }
        return false;
      };
      
      // Place enemies
      let enemiesPlaced = 0;
      for (let i = 0; i < numEnemies; i++) {
        if (placeEnemy()) {
          enemiesPlaced++;
        }
      }
      
      // Print the grid to console as a visual representation for debugging
      console.log(`Dungeon Level ${currentLevel} Grid Map:`);
      let mapString = "";
      for (let y = 0; y < mapHeight; y++) {
        let row = "";
        for (let x = 0; x < mapWidth; x++) {
          if (x === 1 && y === 1) {
            row += "P "; // Player
          } else if (treasuresList.some(t => t.x === x && t.y === y)) {
            row += "T "; // Treasure
          } else if (enemiesList.some(e => e.x === x && e.y === y)) {
            // Use E for enemies in the console representation
            row += "E "; // Enemy
          } else if (newGrid[y][x] === TileType.WALL) {
            row += "# "; // Wall
          } else if (newGrid[y][x] === TileType.FLOOR) {
            row += ". "; // Floor
          } else if (newGrid[y][x] === TileType.DOOR) {
            row += "D "; // Door
          }
        }
        mapString += row + "\n";
      }
      console.log(mapString);
      
      // Gerar chaves e armas para o mapa
      let keysList: Key[] = [];
      let keyId = 1;
      
      // Adicionar uma chave a cada 2 níveis, mas no máximo 3 chaves por mapa
      const maxKeys = Math.min(Math.floor(currentLevel / 2), 3);
      
      const placeKey = () => {
        for (let attempt = 0; attempt < 100; attempt++) {
          const kx = Math.floor(Math.random() * (mapWidth - 2)) + 1;
          const ky = Math.floor(Math.random() * (mapHeight - 2)) + 1;
          
          // Só colocar em tiles de chão e não onde o jogador começa ou tesouros/inimigos estão
          if (newGrid[ky][kx] === TileType.FLOOR && 
              !(kx === 1 && ky === 1) && 
              !treasuresList.some(t => t.x === kx && t.y === ky) &&
              !enemiesList.some(e => e.x === kx && e.y === ky) &&
              !keysList.some(k => k.x === kx && k.y === ky)) {
            
            keysList.push({
              id: keyId++,
              x: kx,
              y: ky,
              collected: false
            });
            return true;
          }
        }
        return false;
      };
      
      // Colocar chaves no mapa
      let keysPlaced = 0;
      for (let i = 0; i < maxKeys; i++) {
        if (placeKey()) {
          keysPlaced++;
        }
      }
      
      // Lista de itens de arma no mapa
      let weaponItemsList: Weapon[] = [];
      let weaponId = 1;
      
      // Verificar se precisamos adicionar uma arma específica ao mapa
      // depois de derrotar um boss (verificando o nível atual e se a arma já foi obtida)
      const bossNumber = Math.ceil(currentLevel / 3);  // Qual número de boss corresponde a esse nível
      const previousBoss = bossNumber - 1; // Boss anterior que já derrotamos
      const { weapons } = get();
      
      console.log(`Nível atual: ${currentLevel}, número do boss: ${bossNumber}, boss anterior: ${previousBoss}`);
      
      // Adicionar arma com base no boss anterior que foi derrotado
      // Se estamos no nível 4 (após derrotar o boss do nível 3), adicionar o arco e flecha
      if (previousBoss === 1 && !weapons.bow) {
        // 1° boss (nível 3) - Adicionar arco e flecha no próximo nível (4)
        console.log("Adicionando Arco e Flecha ao mapa! (B)");
        
        // Garantir que uma posição seja encontrada, colocando perto do jogador se necessário
        let bowPlaced = false;
        
        // Primeira tentativa: a 5-7 blocos à direita do jogador (caminho fácil)
        const easyX = 6; // 5 blocos à direita do início
        const easyY = 1; // Mesma linha que o jogador começa
        
        if (newGrid[easyY][easyX] === TileType.FLOOR) {
          weaponItemsList.push({
            id: weaponId++,
            x: easyX,
            y: easyY,
            type: 'bow',
            collected: false
          });
          bowPlaced = true;
          console.log(`Arco colocado em posição fácil: (${easyX}, ${easyY})`);
        }
        
        // Segunda tentativa: tentar várias posições aleatórias
        if (!bowPlaced) {
          for (let attempt = 0; attempt < 100; attempt++) {
            const wx = Math.floor(Math.random() * (mapWidth - 4)) + 3;
            const wy = Math.floor(Math.random() * (mapHeight - 4)) + 3;
            
            if (newGrid[wy][wx] === TileType.FLOOR && 
                !treasuresList.some(t => t.x === wx && t.y === wy) &&
                !enemiesList.some(e => e.x === wx && e.y === wy) &&
                !keysList.some(k => k.x === wx && k.y === wy)) {
              
              weaponItemsList.push({
                id: weaponId++,
                x: wx,
                y: wy,
                type: 'bow',
                collected: false
              });
              bowPlaced = true;
              console.log(`Arco colocado em posição aleatória: (${wx}, ${wy})`);
              break;
            }
          }
        }
        
        // Terceira tentativa: forçar uma posição perto do jogador
        if (!bowPlaced) {
          // Colocar na posição (3,1) que deve ser acessível na maioria dos casos
          weaponItemsList.push({
            id: weaponId++,
            x: 3,
            y: 1,
            type: 'bow',
            collected: false
          });
          console.log("Arco colocado forçadamente perto do jogador: (3, 1)");
        }
      }
      else if (previousBoss === 5 && !weapons.bombs) {
        // 5° boss (nível 15) - Adicionar bombas no próximo nível (16)
        console.log("Adicionando Bombas ao mapa! (O)");
        
        // Usar o mesmo padrão que o arco para garantir que seja colocado
        let bombsPlaced = false;
        
        // Primeira tentativa: posição fácil
        const easyX = 6;
        const easyY = 1;
        
        if (newGrid[easyY][easyX] === TileType.FLOOR) {
          weaponItemsList.push({
            id: weaponId++,
            x: easyX,
            y: easyY,
            type: 'bombs',
            collected: false
          });
          bombsPlaced = true;
          console.log(`Bombas colocadas em posição fácil: (${easyX}, ${easyY})`);
        }
        
        // Segunda tentativa: várias posições aleatórias
        if (!bombsPlaced) {
          for (let attempt = 0; attempt < 100; attempt++) {
            const wx = Math.floor(Math.random() * (mapWidth - 4)) + 3;
            const wy = Math.floor(Math.random() * (mapHeight - 4)) + 3;
            
            if (newGrid[wy][wx] === TileType.FLOOR && 
                !treasuresList.some(t => t.x === wx && t.y === wy) &&
                !enemiesList.some(e => e.x === wx && e.y === wy) &&
                !keysList.some(k => k.x === wx && k.y === wy)) {
              
              weaponItemsList.push({
                id: weaponId++,
                x: wx,
                y: wy,
                type: 'bombs',
                collected: false
              });
              bombsPlaced = true;
              console.log(`Bombas colocadas em posição aleatória: (${wx}, ${wy})`);
              break;
            }
          }
        }
        
        // Terceira tentativa: posição forçada
        if (!bombsPlaced) {
          weaponItemsList.push({
            id: weaponId++,
            x: 3,
            y: 1,
            type: 'bombs',
            collected: false
          });
          console.log("Bombas colocadas forçadamente perto do jogador: (3, 1)");
        }
      }
      else if (previousBoss === 10 && !weapons.axe) {
        // 10° boss (nível 30) - Adicionar machado no próximo nível (31)
        console.log("Adicionando Machado ao mapa! (X)");
        
        // Garantir a mesma colocação confiável
        let axePlaced = false;
        
        // Primeira tentativa: posição fácil
        const easyX = 6;
        const easyY = 1;
        
        if (newGrid[easyY][easyX] === TileType.FLOOR) {
          weaponItemsList.push({
            id: weaponId++,
            x: easyX,
            y: easyY,
            type: 'axe',
            collected: false
          });
          axePlaced = true;
          console.log(`Machado colocado em posição fácil: (${easyX}, ${easyY})`);
        }
        
        // Segunda tentativa: várias posições aleatórias
        if (!axePlaced) {
          for (let attempt = 0; attempt < 100; attempt++) {
            const wx = Math.floor(Math.random() * (mapWidth - 4)) + 3;
            const wy = Math.floor(Math.random() * (mapHeight - 4)) + 3;
            
            if (newGrid[wy][wx] === TileType.FLOOR && 
                !treasuresList.some(t => t.x === wx && t.y === wy) &&
                !enemiesList.some(e => e.x === wx && e.y === wy) &&
                !keysList.some(k => k.x === wx && k.y === wy)) {
              
              weaponItemsList.push({
                id: weaponId++,
                x: wx,
                y: wy,
                type: 'axe',
                collected: false
              });
              axePlaced = true;
              console.log(`Machado colocado em posição aleatória: (${wx}, ${wy})`);
              break;
            }
          }
        }
        
        // Terceira tentativa: posição forçada
        if (!axePlaced) {
          weaponItemsList.push({
            id: weaponId++,
            x: 3,
            y: 1,
            type: 'axe',
            collected: false
          });
          console.log("Machado colocado forçadamente perto do jogador: (3, 1)");
        }
      }
      
      // Atualizar a string do mapa para incluir armas e chaves no log
      console.log("Mapa atualizado com armas e chaves:");
      let updatedMapString = "";
      for (let y = 0; y < mapHeight; y++) {
        let row = "";
        for (let x = 0; x < mapWidth; x++) {
          if (x === 1 && y === 1) {
            row += "P "; // Jogador
          } else if (weaponItemsList.some(w => w.x === x && w.y === y)) {
            // Mostrar uma letra específica para cada tipo de arma
            const weapon = weaponItemsList.find(w => w.x === x && w.y === y);
            if (weapon) {
              switch (weapon.type) {
                case 'bow':
                  row += "B "; // Arco e flecha (Bow)
                  break;
                case 'bombs':
                  row += "O "; // Bombas (bOmbs)
                  break;
                case 'axe':
                  row += "X "; // Machado (aXe)
                  break;
                default:
                  row += "A "; // Arma genérica (caso adicione outras no futuro)
              }
            } else {
              row += "A "; // Fallback (não deve acontecer)
            }
          } else if (keysList.some(k => k.x === x && k.y === y)) {
            row += "K "; // Chave
          } else if (treasuresList.some(t => t.x === x && t.y === y)) {
            row += "T "; // Tesouro
          } else if (enemiesList.some(e => e.x === x && e.y === y)) {
            row += "E "; // Inimigo
          } else if (newGrid[y][x] === TileType.WALL) {
            row += "# "; // Parede
          } else if (newGrid[y][x] === TileType.FLOOR) {
            row += ". "; // Chão
          } else if (newGrid[y][x] === TileType.DOOR) {
            row += "D "; // Porta
          }
        }
        updatedMapString += row + "\n";
      }
      console.log(updatedMapString);
      
      // Set the state for the regular level
      set({
        grid: newGrid,
        playerPosition: { x: 1, y: 1 },
        playerOrientation: 'right',
        // Garantir que sempre temos ataques suficientes para todos os inimigos + margem extra
        attacksRemaining: Math.max(enemiesPlaced + 2, 5 + (currentLevel * 2)), // Pelo menos enemiesPlaced + 2 ataques
        treasures: treasuresList,
        enemies: enemiesList,
        keys: keysList,
        keysCollected: 0,
        weaponItems: weaponItemsList,
        bombs: [], // Sem bombas no início do nível
        treasuresCollected: 0,
        totalTreasures: treasuresPlaced,
        enemiesDefeated: 0,
        totalEnemies: enemiesPlaced,
        currentLevel,
        bossMode: false,
        playerHealth: 3,
        maxPlayerHealth: 3,
        lastBossMoveTime: 0,
        // Manter os upgrades de armas entre níveis
        weapons: get().weapons
      });
      
      console.log(`Level ${currentLevel} dungeon generated with`, treasuresPlaced, "treasures and", enemiesPlaced, "enemies");
      console.log("Grid dimensions:", mapWidth, "x", mapHeight);
      console.log("Player starting at position:", { x: 1, y: 1 });
      console.log("Treasure positions:", treasuresList.map(t => ({ x: t.x, y: t.y })));
      console.log("Enemy positions:", enemiesList.map(e => ({ type: e.type, x: e.x, y: e.y })));
    },
    
    movePlayer: (dx: number, dy: number) => {
      const { playerPosition, grid, enemies } = get();
      const newX = playerPosition.x + dx;
      const newY = playerPosition.y + dy;
      
      // Determine new player orientation based on movement
      let newOrientation: Orientation = get().playerOrientation;
      if (dx > 0) newOrientation = 'right';
      else if (dx < 0) newOrientation = 'left';
      else if (dy > 0) newOrientation = 'down';
      else if (dy < 0) newOrientation = 'up';
      
      // Always update orientation, even if we don't move
      set({ playerOrientation: newOrientation });
      
      // Check if the new position is within bounds
      if (newX < 0 || newX >= get().mapWidth || newY < 0 || newY >= get().mapHeight) {
        return false;
      }
      
      // Check for collision with walls
      if (grid[newY][newX] === TileType.WALL) {
        return false;
      }
      
      // Check if there's an enemy at the target position
      const enemy = enemies.find(e => e.x === newX && e.y === newY && !e.defeated);
      if (enemy) {
        // If player tries to move into enemy cell, player dies (game over)
        console.log("You died! Moving into an enemy is fatal. Use spacebar to attack from a distance.");
        // Signal game over (through a custom event) so App can show game over screen
        const gameOverEvent = new CustomEvent("gameOver");
        window.dispatchEvent(gameOverEvent);
        return false;
      }
      
      // Update player position
      set({ playerPosition: { x: newX, y: newY } });
      
      // Check if player moved onto a treasure, weapon or key
      get().collectTreasure(newX, newY);
      get().collectWeapon(newX, newY);
      get().collectKey(newX, newY);
      
      return true;
    },
    
    collectTreasure: (x: number, y: number) => {
      const { treasures } = get();
      let treasureFound = false;
      
      const updatedTreasures = treasures.map(treasure => {
        if (treasure.x === x && treasure.y === y && !treasure.collected) {
          treasureFound = true;
          return { ...treasure, collected: true };
        }
        return treasure;
      });
      
      if (treasureFound) {
        set(state => ({
          treasures: updatedTreasures,
          treasuresCollected: state.treasuresCollected + 1
        }));
        
        // Play sound effect - using a try/catch to handle potential issues with the audio store
        try {
          if (useAudio && useAudio.getState) {
            const audioState = useAudio.getState();
            if (audioState && audioState.playTreasure) {
              audioState.playTreasure();
            }
          }
        } catch (e) {
          console.error("Error playing sound:", e);
        }
        
        return true;
      }
      
      return false;
    },
    
    fightEnemy: (x: number, y: number) => {
      const { enemies, currentLevel, bossMode, weapons } = get();
      let enemyFound = false;
      
      // Verificar se estamos usando o machado (axe) para aplicar dano especial no modo arsenal
      const damageDealt = weapons.currentWeapon === 'axe' ? 3 : 1;
      console.log(`Ataque com dano: ${damageDealt} - Arma atual: ${weapons.currentWeapon}`);
      
      const updatedEnemies = enemies.map(enemy => {
        if (enemy.x === x && enemy.y === y && !enemy.defeated) {
          enemyFound = true;
          return { ...enemy, defeated: true };
        }
        return enemy;
      });
      
      if (enemyFound) {
        set(state => ({
          enemies: updatedEnemies,
          enemiesDefeated: state.enemiesDefeated + 1
        }));
        
        // Verificar se acabou de derrotar um boss
        if (bossMode && enemies.length === 1 && enemies[0].id === 1) {
          // Acabamos de derrotar um boss!
          console.log(`Derrotando boss no nível ${currentLevel}!`);
          
          // Calcular qual boss foi derrotado (1°, 5° ou 10°)
          const bossNumber = Math.ceil(currentLevel / 3);
          
          // Conceder armas especiais com base no boss derrotado
          const updatedWeapons = {...weapons};
          
          if (bossNumber === 1 && !weapons.bow) {
            // 1° boss (nível 3) - Arco e flecha
            updatedWeapons.bow = true;
            updatedWeapons.currentWeapon = 'bow';
            console.log("Parabéns! Você ganhou um Arco e Flecha! Dá tiros à distância em linha reta.");
          } 
          else if (bossNumber === 5 && !weapons.bombs) {
            // 5° boss (nível 15) - Bombas
            updatedWeapons.bombs = true;
            updatedWeapons.currentWeapon = 'bombs';
            console.log("Parabéns! Você ganhou Bombas! Explodem em 4 quadrados ao redor.");
          }
          else if (bossNumber === 10 && !weapons.axe) {
            // 10° boss (nível 30) - Machado
            updatedWeapons.axe = true;
            updatedWeapons.currentWeapon = 'axe';
            console.log("Parabéns! Você ganhou um Machado! Causa 3 de dano em um único golpe.");
          }
          
          // Atualizar as armas do jogador
          set({ weapons: updatedWeapons });
          
          // Reproduzir som de sucesso
          try {
            if (useAudio && useAudio.getState) {
              const audioState = useAudio.getState();
              if (audioState && audioState.playSuccess) {
                audioState.playSuccess();
              }
            }
          } catch (e) {
            console.error("Error playing success sound:", e);
          }
        } else {
          // Reproduzir som de acerto normal
          try {
            if (useAudio && useAudio.getState) {
              const audioState = useAudio.getState();
              if (audioState && audioState.playHit) {
                audioState.playHit();
              }
            }
          } catch (e) {
            console.error("Error playing sound:", e);
          }
        }
        
        return true;
      }
      
      return false;
    },
    
    // New attack method that supports ranged attacks
    attack: () => {
      console.log("Attack attempt!");
      const { 
        playerPosition, 
        playerOrientation, 
        attacksRemaining, 
        enemies, 
        bossMode, 
        bossHealth,
        weapons,
        grid
      } = get();
      
      // If no attacks left, can't attack
      if (attacksRemaining <= 0) {
        console.log("No attacks remaining");
        return false;
      }
      
      // Verificar qual arma está equipada para definir alcance e comportamento
      const { currentWeapon } = weapons;
      let maxRange = 1; // Ataque básico (apenas adjacente)
      
      // Aumentar alcance se tiver arco equipado
      if (currentWeapon === 'bow') {
        maxRange = 5; // Ataque com o arco pode ir até 5 casas de distância
        console.log("Usando o arco para ataque à distância!");
      }
      
      // Obter alvos baseado no tipo de arma e orientação
      let targets: {x: number, y: number}[] = [];
      
      // Primeiro verificamos se é um ataque com bomba (área 2x2)
      if (currentWeapon === 'bombs') {
        console.log("Usando bombas para ataque em área!");
        // Bomba afeta 4 quadrados ao redor da posição alvo
        const bombX = playerPosition.x + (playerOrientation === 'right' ? 1 : playerOrientation === 'left' ? -1 : 0);
        const bombY = playerPosition.y + (playerOrientation === 'down' ? 1 : playerOrientation === 'up' ? -1 : 0);
        
        // Verificar se a posição da bomba é válida
        if (bombX >= 0 && bombX < get().mapWidth && bombY >= 0 && bombY < get().mapHeight &&
            grid[bombY][bombX] !== TileType.WALL) {
          // Adicionar as 4 posições ao redor da bomba
          targets = [
            {x: bombX, y: bombY},        // Posição central
            {x: bombX + 1, y: bombY},    // Direita
            {x: bombX - 1, y: bombY},    // Esquerda
            {x: bombX, y: bombY + 1},    // Abaixo
            {x: bombX, y: bombY - 1}     // Acima
          ];
          
          // Filtrar apenas alvos válidos (dentro do mapa e não em paredes)
          targets = targets.filter(pos => 
            pos.x >= 0 && pos.x < get().mapWidth && 
            pos.y >= 0 && pos.y < get().mapHeight &&
            grid[pos.y][pos.x] !== TileType.WALL
          );
        }
      } 
      // Ataque normal em linha reta (básico ou arco)
      else {
        // Determine possíveis alvos na direção do jogador
        for (let distance = 1; distance <= maxRange; distance++) {
          let targetX = playerPosition.x;
          let targetY = playerPosition.y;
          
          switch (playerOrientation) {
            case 'up':
              targetY -= distance;
              break;
            case 'right':
              targetX += distance;
              break;
            case 'down':
              targetY += distance;
              break;
            case 'left':
              targetX -= distance;
              break;
          }
          
          // Verificar se o alvo está dentro dos limites
          if (targetX < 0 || targetX >= get().mapWidth || targetY < 0 || targetY >= get().mapHeight) {
            break; // Parar de procurar nesta direção se sair do mapa
          }
          
          // Parar na primeira parede encontrada
          if (grid[targetY][targetX] === TileType.WALL) {
            break;
          }
          
          targets.push({ x: targetX, y: targetY });
          
          // Se for um ataque normal (não arco), apenas verifica o primeiro alvo
          // ou se encontramos um inimigo, parar a busca nessa direção (o ataque para no primeiro inimigo)
          if (currentWeapon !== 'bow' || enemies.some(e => e.x === targetX && e.y === targetY && !e.defeated)) {
            break;
          }
        }
      }
      
      // Verificar se temos alvos disponíveis
      if (targets.length === 0) {
        console.log("Nenhum alvo válido na direção do ataque");
        return false;
      }
      
      // Verificar se há inimigos nos alvos
      let hitEnemy = false;
      let damageDealt = currentWeapon === 'axe' ? 3 : 1; // Machado causa 3 de dano

      // Processar ataques pelo tipo de arma
      if (currentWeapon === 'bombs') {
        // Bombas afetam múltiplos inimigos na área
        let enemiesHit = 0;
        
        // Diminuir ataques apenas uma vez, independente do número de inimigos atingidos
        set(state => ({
          attacksRemaining: state.attacksRemaining - 1
        }));
        
        // Verificar cada posição alvo da bomba
        for (const target of targets) {
          const enemyAtPosition = enemies.find(e => 
            e.x === target.x && e.y === target.y && !e.defeated
          );
          
          if (enemyAtPosition) {
            console.log(`Bomba atingiu inimigo em (${target.x}, ${target.y})!`);
            get().fightEnemy(target.x, target.y);
            enemiesHit++;
            hitEnemy = true;
          }
        }
        
        if (enemiesHit > 0) {
          console.log(`Bomba atingiu ${enemiesHit} inimigos no total!`);
          return true;
        }
      } 
      // Ataque com arco ou ataque básico
      else {
        // Para cada alvo na direção do ataque
        for (const target of targets) {
          // Verificar se há um inimigo nessa posição
          const enemyAtPosition = enemies.find(e => 
            e.x === target.x && e.y === target.y && !e.defeated
          );
          
          if (enemyAtPosition) {
            // Encontramos um inimigo
            console.log(`Ataque atingiu inimigo em (${target.x}, ${target.y})!`);
            hitEnemy = true;
            
            // Diminuir ataques restantes (uma vez por ataque, não por inimigo)
            set(state => ({
              attacksRemaining: state.attacksRemaining - 1
            }));
            
            // Tratamento especial para o boss
            if (bossMode && enemyAtPosition.id === 1) {
              // Boss recebe dano baseado na arma (machado = 3, outros = 1)
              if (bossHealth > damageDealt) {
                // Damage the boss but don't kill it yet
                const newHealth = bossHealth - damageDealt;
                set({ bossHealth: newHealth });
                
                console.log(`Boss hit! Boss health: ${newHealth}/${get().maxBossHealth}`);
                
                // Disparar evento visual para dano no boss (especialmente útil no arsenal)
                const bossHitEvent = new CustomEvent("bossHit", {
                  detail: {
                    x: target.x,
                    y: target.y,
                    damage: damageDealt,
                    remainingHealth: newHealth,
                    maxHealth: get().maxBossHealth,
                    isArsenal: get().currentLevel === 99
                  }
                });
                window.dispatchEvent(bossHitEvent);
                
                // Play sound effect
                try {
                  if (useAudio && useAudio.getState) {
                    const audioState = useAudio.getState();
                    if (get().currentLevel === 99) {
                      // Som especial para boss no arsenal
                      if (audioState && audioState.playBossHit) {
                        audioState.playBossHit();
                      }
                    } else if (audioState && audioState.playHit) {
                      audioState.playHit();
                    }
                  }
                } catch (e) {
                  console.error("Error playing sound:", e);
                }
                
                return true;
              } else {
                // Este é o golpe final no boss
                console.log("Boss defeated!");
                
                // Definir vida do boss para 0 para garantir que a UI atualize corretamente
                set({ bossHealth: 0 });
                
                // Derrotar o boss
                return get().fightEnemy(target.x, target.y);
              }
            } else {
              // Inimigo normal
              return get().fightEnemy(target.x, target.y);
            }
          }
        }
      }
      
      // Se chegamos aqui, não encontramos inimigos para atacar
      if (!hitEnemy) {
        console.log("No enemy found in attack direction");
      }
      
      return hitEnemy;
    },
    
    advanceToNextLevel: () => {
      // This function is called when a level is completed
      const { currentLevel } = get();
      const nextLevel = currentLevel + 1;
      
      console.log(`Advancing from level ${currentLevel} to level ${nextLevel}`);
      
      // Restaurar a vida do jogador ao avançar para o próximo nível
      set({
        playerHealth: 3, // Restaurar para o máximo
        maxPlayerHealth: 3
      });
      
      // Generate the next level
      get().generateDungeon(true);
    },
    
    reset: () => {
      set({
        grid: [],
        playerPosition: { x: 1, y: 1 },
        playerOrientation: 'right',
        attacksRemaining: 5,
        treasures: [],
        enemies: [],
        weaponItems: [],
        keys: [],
        keysCollected: 0,
        bombs: [],
        weapons: {
          bow: false,
          bombs: false,
          axe: false,
          currentWeapon: null
        },
        treasuresCollected: 0,
        totalTreasures: 0,
        enemiesDefeated: 0,
        totalEnemies: 0,
        currentLevel: 1,
        bossMode: false,
        bossHealth: 5,
        maxBossHealth: 5,
        playerHealth: 3,
        maxPlayerHealth: 3,
        lastBossMoveTime: 0
      });
      get().generateDungeon();
    },
    
    // Nova função para mover o boss em direção ao jogador
    moveBoss: () => {
      const { 
        enemies, 
        bossMode, 
        playerPosition, 
        grid, 
        lastBossMoveTime,
        currentLevel
      } = get();
      
      // Só move o boss no modo boss e se ele não estiver derrotado
      if (!bossMode) return;
      
      // Não movimentar o boss no arsenal de armas (nível 99)
      if (currentLevel === 99) {
        console.log("Boss de treino não se move no arsenal de armas");
        return;
      }
      
      // Taxa de movimento do boss (em milissegundos)
      const bossMoveRate = 2000; // 2 segundos entre movimentos
      
      // Verificar se passou tempo suficiente desde o último movimento
      const now = Date.now();
      if (now - lastBossMoveTime < bossMoveRate) return;
      
      // Encontrar o boss
      const boss = enemies.find(e => e.id === 1 && !e.defeated);
      if (!boss) return;
      
      // Calcular a direção para o jogador (movimento simples)
      let dx = 0;
      let dy = 0;
      
      // Determinar o movimento na direção do jogador
      if (boss.x < playerPosition.x) dx = 1;
      else if (boss.x > playerPosition.x) dx = -1;
      else if (boss.y < playerPosition.y) dy = 1;
      else if (boss.y > playerPosition.y) dy = -1;
      
      // Calcular a nova posição
      const newX = boss.x + dx;
      const newY = boss.y + dy;
      
      // Verificar se a nova posição é válida (não é parede e está dentro dos limites)
      if (
        newX >= 0 && 
        newX < get().mapWidth && 
        newY >= 0 && 
        newY < get().mapHeight &&
        grid[newY][newX] !== TileType.WALL
      ) {
        // Verificar se a nova posição contém o jogador
        if (newX === playerPosition.x && newY === playerPosition.y) {
          // Boss atacou o jogador
          console.log("O boss atacou o jogador!");
          get().takeDamage(1);
        } else {
          // Mover o boss
          const updatedEnemies = enemies.map(e => {
            if (e.id === 1 && !e.defeated) {
              return { ...e, x: newX, y: newY };
            }
            return e;
          });
          
          set({ 
            enemies: updatedEnemies,
            lastBossMoveTime: now
          });
          
          console.log("Boss moveu-se para", { x: newX, y: newY });
        }
      }
    },
    
    // Nova função para o jogador tomar dano
    takeDamage: (amount: number) => {
      const { playerHealth } = get();
      const newHealth = Math.max(0, playerHealth - amount);
      
      set({ playerHealth: newHealth });
      console.log(`Jogador sofreu ${amount} de dano! Vida restante: ${newHealth}/${get().maxPlayerHealth}`);
      
      // Verificar se o jogador morreu
      if (newHealth <= 0) {
        console.log("Jogador morreu!");
        const gameOverEvent = new CustomEvent("gameOver");
        window.dispatchEvent(gameOverEvent);
      }
      
      // Tocar som de dano
      try {
        if (useAudio && useAudio.getState) {
          const audioState = useAudio.getState();
          if (audioState && audioState.playPlayerDamage) {
            audioState.playPlayerDamage();
          }
        }
      } catch (e) {
        console.error("Error playing sound:", e);
      }
    },
    
    // Função para gerar o "arsenal" - uma sala especial para testar armas
    generateArsenal: () => {
      // Inicializar grid com paredes
      let newGrid: TileType[][] = Array(get().mapHeight)
        .fill(null)
        .map(() => Array(get().mapWidth).fill(TileType.WALL));
      
      // Criar uma sala grande para testar armas
      const createRoom = (x: number, y: number, width: number, height: number) => {
        for (let j = y; j < y + height; j++) {
          for (let i = x; i < x + width; i++) {
            if (i > 0 && i < get().mapWidth - 1 && j > 0 && j < get().mapHeight - 1) {
              newGrid[j][i] = TileType.FLOOR;
            }
          }
        }
      };
      
      // Criar uma sala de treinamento grande
      createRoom(1, 1, 13, 13);
      
      // Criar alguns alvos (inimigos) para testar as armas
      let enemiesList: Enemy[] = [];
      let enemyId = 1;
      
      // Adicionar um Boss de treinamento com 999 HP para treinar o machado
      // (Eles são mais eficientes contra bosses)
      enemiesList.push({
        id: 1, // ID 1 sempre é reconhecido como boss
        x: 7,
        y: 7,
        type: 'goblin', // O tipo não importa para o boss
        defeated: false
      });
      
      // Colocar alguns inimigos para testar as armas
      // Goblin para teste do arco
      enemiesList.push({
        id: enemyId++,
        x: 10,
        y: 2,
        type: 'goblin',
        defeated: false
      });
      
      // Goblin para teste das bombas
      enemiesList.push({
        id: enemyId++,
        x: 10,
        y: 7,
        type: 'goblin',
        defeated: false
      });
      
      // Goblin para teste do machado
      enemiesList.push({
        id: enemyId++,
        x: 10,
        y: 12,
        type: 'goblin',
        defeated: false
      });
      
      // Esqueletos para ajudar a testar bombas
      enemiesList.push({
        id: enemyId++,
        x: 9,
        y: 7,
        type: 'skeleton',
        defeated: false
      });
      
      enemiesList.push({
        id: enemyId++,
        x: 11,
        y: 7,
        type: 'skeleton',
        defeated: false
      });
      
      // Dar ao jogador todas as armas disponíveis para testar
      const weapons = {
        bow: true,
        bombs: true,
        axe: true,
        currentWeapon: null as WeaponType
      };
      
      // Definir o estado para o modo arsenal
      set({
        grid: newGrid,
        playerPosition: { x: 2, y: 7 },
        playerOrientation: 'right',
        attacksRemaining: 999, // Ataques ilimitados no arsenal
        treasures: [], // Sem tesouros no arsenal
        enemiesDefeated: 0,
        enemies: enemiesList,
        totalEnemies: enemiesList.length,
        currentLevel: 99, // Usar o nível 99 como identificador do arsenal
        bossMode: true, // Ativar modo boss para que o boss apareça
        bossHealth: 999, // Boss com 999 HP para treino do machado
        maxBossHealth: 999, // Valor máximo de HP para o boss
        playerHealth: 999, // Vida ilimitada no arsenal
        maxPlayerHealth: 999,
        lastBossMoveTime: 0,
        weapons: weapons
      });
      
      console.log("Arsenal de armas gerado! Teste todas as armas especiais.");
      console.log("Use os números 1-3 para alternar entre as armas (1: arco, 2: bombas, 3: machado)");
    }
  }))

import { create } from "zustand";

interface AudioState {
  // Música e sons ambientes
  backgroundMusic: HTMLAudioElement | null;
  ambienceDungeon: HTMLAudioElement | null;
  ambienceBoss: HTMLAudioElement | null;
  
  // Efeitos sonoros
  hitSound: HTMLAudioElement | null;
  successSound: HTMLAudioElement | null;
  playerWalkSound: HTMLAudioElement | null;
  playerDamageSound: HTMLAudioElement | null;
  playerDeathSound: HTMLAudioElement | null;
  enemyHitSound: HTMLAudioElement | null;
  enemyDeathSound: HTMLAudioElement | null;
  treasureSound: HTMLAudioElement | null;
  doorSound: HTMLAudioElement | null;
  bossRoarSound: HTMLAudioElement | null;
  bossHitSound: HTMLAudioElement | null;
  bossDeathSound: HTMLAudioElement | null;
  weaponSounds: {
    bow: HTMLAudioElement | null;
    bombs: HTMLAudioElement | null;
    axe: HTMLAudioElement | null;
    basic: HTMLAudioElement | null;
  };
  
  currentAmbience: 'dungeon' | 'boss' | null;
  isMuted: boolean;
  masterVolume: number;
  
  // Setter functions
  setBackgroundMusic: (music: HTMLAudioElement) => void;
  setAmbienceDungeon: (sound: HTMLAudioElement) => void;
  setAmbienceBoss: (sound: HTMLAudioElement) => void;
  setHitSound: (sound: HTMLAudioElement) => void;
  setSuccessSound: (sound: HTMLAudioElement) => void;
  setPlayerWalkSound: (sound: HTMLAudioElement) => void;
  setPlayerDamageSound: (sound: HTMLAudioElement) => void;
  setPlayerDeathSound: (sound: HTMLAudioElement) => void;
  setEnemyHitSound: (sound: HTMLAudioElement) => void;
  setEnemyDeathSound: (sound: HTMLAudioElement) => void;
  setTreasureSound: (sound: HTMLAudioElement) => void;
  setDoorSound: (sound: HTMLAudioElement) => void;
  setBossRoarSound: (sound: HTMLAudioElement) => void;
  setBossHitSound: (sound: HTMLAudioElement) => void;
  setBossDeathSound: (sound: HTMLAudioElement) => void;
  setWeaponSound: (type: keyof AudioState['weaponSounds'], sound: HTMLAudioElement) => void;
  
  // Control functions
  toggleMute: () => void;
  setMasterVolume: (volume: number) => void;
  playAmbience: (type: 'dungeon' | 'boss') => void;
  stopAmbience: () => void;
  playHit: () => void;
  playSuccess: () => void;
  playPlayerWalk: () => void;
  playPlayerDamage: () => void;
  playPlayerDeath: () => void;
  playEnemyHit: () => void;
  playEnemyDeath: () => void;
  playTreasure: () => void;
  playDoor: () => void;
  playBossRoar: () => void;
  playBossHit: () => void;
  playBossDefeat: () => void;
  playWeaponSound: (type: keyof AudioState['weaponSounds']) => void;
  
  // Inicialização
  initAudioAssets: () => void;
}

export const useAudio = create<AudioState>((set, get) => ({
  // Estados iniciais
  backgroundMusic: null,
  ambienceDungeon: null,
  ambienceBoss: null,
  hitSound: null,
  successSound: null,
  playerWalkSound: null,
  playerDamageSound: null,
  playerDeathSound: null,
  enemyHitSound: null,
  enemyDeathSound: null,
  treasureSound: null,
  doorSound: null,
  bossRoarSound: null,
  bossHitSound: null,
  bossDeathSound: null,
  weaponSounds: {
    bow: null,
    bombs: null,
    axe: null,
    basic: null
  },
  currentAmbience: null,
  isMuted: false, // Começar com som ativado para melhor experiência
  masterVolume: 0.5, // Volume principal em 50%
  
  // Setters para os sons
  setBackgroundMusic: (music) => set({ backgroundMusic: music }),
  setAmbienceDungeon: (sound) => set({ ambienceDungeon: sound }),
  setAmbienceBoss: (sound) => set({ ambienceBoss: sound }),
  setHitSound: (sound) => set({ hitSound: sound }),
  setSuccessSound: (sound) => set({ successSound: sound }),
  setPlayerWalkSound: (sound) => set({ playerWalkSound: sound }),
  setPlayerDamageSound: (sound) => set({ playerDamageSound: sound }),
  setPlayerDeathSound: (sound) => set({ playerDeathSound: sound }),
  setEnemyHitSound: (sound) => set({ enemyHitSound: sound }),
  setEnemyDeathSound: (sound) => set({ enemyDeathSound: sound }),
  setTreasureSound: (sound) => set({ treasureSound: sound }),
  setDoorSound: (sound) => set({ doorSound: sound }),
  setBossRoarSound: (sound) => set({ bossRoarSound: sound }),
  setBossHitSound: (sound) => set({ bossHitSound: sound }),
  setBossDeathSound: (sound) => set({ bossDeathSound: sound }),
  setWeaponSound: (type, sound) => {
    const { weaponSounds } = get();
    set({
      weaponSounds: {
        ...weaponSounds,
        [type]: sound
      }
    });
  },
  
  // Controle de volume e mudo
  toggleMute: () => {
    const { isMuted, currentAmbience, ambienceDungeon, ambienceBoss } = get();
    const newMutedState = !isMuted;
    
    // Atualizar estado de mudo
    set({ isMuted: newMutedState });
    
    // Pausar ou retomar o som ambiente atual
    if (currentAmbience) {
      const ambience = currentAmbience === 'dungeon' ? ambienceDungeon : ambienceBoss;
      if (ambience) {
        if (newMutedState) {
          ambience.pause();
        } else {
          ambience.play().catch(e => console.log("Não foi possível tocar o som ambiente:", e));
        }
      }
    }
    
    console.log(`Som ${newMutedState ? 'silenciado' : 'ativado'}`);
  },
  
  setMasterVolume: (volume) => {
    set({ masterVolume: Math.max(0, Math.min(1, volume)) });
    console.log(`Volume principal ajustado para ${volume * 100}%`);
  },
  
  // Controle do som ambiente
  playAmbience: (type) => {
    const { 
      isMuted, 
      currentAmbience, 
      masterVolume,
      ambienceDungeon, 
      ambienceBoss 
    } = get();
    
    // Não fazer nada se já estiver tocando o mesmo ambiente
    if (type === currentAmbience) return;
    
    // Parar o ambiente atual
    const currentSound = currentAmbience === 'dungeon' ? ambienceDungeon : ambienceBoss;
    if (currentSound) {
      currentSound.pause();
      currentSound.currentTime = 0;
    }
    
    // Iniciar o novo ambiente
    const newSound = type === 'dungeon' ? ambienceDungeon : ambienceBoss;
    if (newSound && !isMuted) {
      newSound.loop = true;
      newSound.volume = type === 'dungeon' ? masterVolume * 0.3 : masterVolume * 0.4;
      newSound.play().catch(e => console.log(`Não foi possível tocar o som ambiente ${type}:`, e));
    }
    
    set({ currentAmbience: type });
    console.log(`Ambiente sonoro alterado para: ${type}`);
  },
  
  stopAmbience: () => {
    const { currentAmbience, ambienceDungeon, ambienceBoss } = get();
    
    if (!currentAmbience) return;
    
    const ambience = currentAmbience === 'dungeon' ? ambienceDungeon : ambienceBoss;
    if (ambience) {
      ambience.pause();
      ambience.currentTime = 0;
    }
    
    set({ currentAmbience: null });
    console.log("Som ambiente parado");
  },
  
  // Funções para tocar efeitos sonoros
  playHit: () => {
    const { hitSound, isMuted, masterVolume } = get();
    if (hitSound && !isMuted) {
      const soundClone = hitSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = masterVolume * 0.4;
      soundClone.play().catch(error => {
        console.log("Erro ao tocar som de golpe:", error);
      });
    }
  },
  
  playSuccess: () => {
    const { successSound, isMuted, masterVolume } = get();
    if (successSound && !isMuted) {
      successSound.currentTime = 0;
      successSound.volume = masterVolume * 0.5;
      successSound.play().catch(error => {
        console.log("Erro ao tocar som de sucesso:", error);
      });
    }
  },
  
  playPlayerWalk: () => {
    const { playerWalkSound, isMuted, masterVolume } = get();
    if (playerWalkSound && !isMuted) {
      const soundClone = playerWalkSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = masterVolume * 0.2;
      soundClone.play().catch(e => console.log("Erro ao tocar som de passos:", e));
    }
  },
  
  playPlayerDamage: () => {
    const { playerDamageSound, isMuted, masterVolume } = get();
    if (playerDamageSound && !isMuted) {
      playerDamageSound.currentTime = 0;
      playerDamageSound.volume = masterVolume * 0.6;
      playerDamageSound.play().catch(e => console.log("Erro ao tocar som de dano:", e));
    }
  },
  
  playPlayerDeath: () => {
    const { playerDeathSound, isMuted, masterVolume } = get();
    if (playerDeathSound && !isMuted) {
      playerDeathSound.currentTime = 0;
      playerDeathSound.volume = masterVolume * 0.7;
      playerDeathSound.play().catch(e => console.log("Erro ao tocar som de morte:", e));
    }
  },
  
  playEnemyHit: () => {
    const { enemyHitSound, isMuted, masterVolume } = get();
    if (enemyHitSound && !isMuted) {
      const soundClone = enemyHitSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = masterVolume * 0.4;
      soundClone.play().catch(e => console.log("Erro ao tocar som de golpe no inimigo:", e));
    }
  },
  
  playEnemyDeath: () => {
    const { enemyDeathSound, isMuted, masterVolume } = get();
    if (enemyDeathSound && !isMuted) {
      const soundClone = enemyDeathSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = masterVolume * 0.5;
      soundClone.play().catch(e => console.log("Erro ao tocar som de morte do inimigo:", e));
    }
  },
  
  playTreasure: () => {
    const { treasureSound, isMuted, masterVolume } = get();
    if (treasureSound && !isMuted) {
      treasureSound.currentTime = 0;
      treasureSound.volume = masterVolume * 0.6;
      treasureSound.play().catch(e => console.log("Erro ao tocar som de tesouro:", e));
    }
  },
  
  playDoor: () => {
    const { doorSound, isMuted, masterVolume } = get();
    if (doorSound && !isMuted) {
      doorSound.currentTime = 0;
      doorSound.volume = masterVolume * 0.5;
      doorSound.play().catch(e => console.log("Erro ao tocar som de porta:", e));
    }
  },
  
  playBossRoar: () => {
    const { bossRoarSound, isMuted, masterVolume } = get();
    if (bossRoarSound && !isMuted) {
      bossRoarSound.currentTime = 0;
      bossRoarSound.volume = masterVolume * 0.7;
      bossRoarSound.play().catch(e => console.log("Erro ao tocar rugido do boss:", e));
    }
  },
  
  playBossHit: () => {
    const { bossHitSound, isMuted, masterVolume } = get();
    if (bossHitSound && !isMuted) {
      const soundClone = bossHitSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = masterVolume * 0.6;
      soundClone.play().catch(e => console.log("Erro ao tocar som de golpe no boss:", e));
    }
  },
  
  playBossDefeat: () => {
    const { bossDeathSound, isMuted, masterVolume } = get();
    if (bossDeathSound && !isMuted) {
      bossDeathSound.currentTime = 0;
      bossDeathSound.volume = masterVolume * 0.8;
      bossDeathSound.play().catch(e => console.log("Erro ao tocar som de derrota do boss:", e));
    }
  },
  
  playWeaponSound: (type) => {
    const { weaponSounds, isMuted, masterVolume } = get();
    const sound = weaponSounds[type];
    
    if (sound && !isMuted) {
      const soundClone = sound.cloneNode() as HTMLAudioElement;
      soundClone.volume = masterVolume * 0.5;
      soundClone.play().catch(e => console.log(`Erro ao tocar som da arma ${type}:`, e));
    }
  },
  
  // Inicialização dos sons
  initAudioAssets: () => {
    // Função para criar e carregar um som com tratamento de erro
    const createAudio = (src: string, volume: number = 0.5): HTMLAudioElement | null => {
      try {
        const audio = new Audio(src);
        audio.volume = volume * get().masterVolume;
        // Handle missing files gracefully
        audio.onerror = () => {
          console.log(`Audio file not found: ${src} (this is OK)`);
        };
        return audio;
      } catch (e) {
        console.log(`Failed to create audio for ${src}`);
        return null;
      }
    };
    
    // Configurar ambientes
    const dungeon = createAudio('/sounds/dungeon_ambience.mp3', 0.3);
    if (dungeon) dungeon.loop = true;

    const boss = createAudio('/sounds/boss_ambience.mp3', 0.4);
    if (boss) boss.loop = true;
    
    // Configurar sons
    set({
      ambienceDungeon: dungeon,
      ambienceBoss: boss,
      hitSound: createAudio('/sounds/hit.mp3', 0.4),
      successSound: createAudio('/sounds/success.mp3', 0.5),
      playerWalkSound: createAudio('/sounds/footstep.mp3', 0.2),
      playerDamageSound: createAudio('/sounds/player_hurt.mp3', 0.6),
      playerDeathSound: createAudio('/sounds/player_death.mp3', 0.7),
      enemyHitSound: createAudio('/sounds/enemy_hit.mp3', 0.4),
      enemyDeathSound: createAudio('/sounds/enemy_death.mp3', 0.5),
      treasureSound: createAudio('/sounds/treasure.mp3', 0.6),
      doorSound: createAudio('/sounds/door.mp3', 0.5),
      bossRoarSound: createAudio('/sounds/boss_roar.mp3', 0.7),
      bossHitSound: createAudio('/sounds/boss_hit.mp3', 0.6),
      bossDeathSound: createAudio('/sounds/boss_death.mp3', 0.8),
      weaponSounds: {
        bow: createAudio('/sounds/bow.mp3', 0.5),
        bombs: createAudio('/sounds/bomb.mp3', 0.6),
        axe: createAudio('/sounds/axe.mp3', 0.5),
        basic: createAudio('/sounds/sword.mp3', 0.4)
      }
    });
    
    console.log("Sistema de áudio inicializado");
  }
}));

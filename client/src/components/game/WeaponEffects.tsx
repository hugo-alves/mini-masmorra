import React, { useEffect, useState } from 'react';
import { useDungeon, WeaponType } from '../../lib/stores/useDungeon';

// Interface para a visualização de projéteis
interface Projectile {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  progress: number; // 0-100
  type: WeaponType;
}

// Interface para efeitos do machado
interface AxeEffect {
  id: number;
  x: number;
  y: number;
  time: number;
  angle: number;
}

// Interface para ataques de personagem
interface CharacterAttacks {
  basic: string;
  bow: string;
  bombs: string;
  axe: string;
  hit: string;
}

// Props do componente
interface WeaponEffectsProps {
  characterAttacks?: CharacterAttacks;
}

// Ataques padrão (cavaleiro)
const DEFAULT_ATTACKS: CharacterAttacks = {
  basic: '🗡️',
  bow: '🏹',
  bombs: '💣',
  axe: '🪓',
  hit: '💥'
};

// Componente para visualizar os efeitos das armas
export const WeaponEffects: React.FC<WeaponEffectsProps> = ({ characterAttacks = DEFAULT_ATTACKS }) => {
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [bombAreas, setBombAreas] = useState<{x: number, y: number, time: number}[]>([]);
  const [axeEffects, setAxeEffects] = useState<AxeEffect[]>([]);
  const [basicAttacks, setBasicAttacks] = useState<{id: number, x: number, y: number, time: number}[]>([]);
  const { playerPosition, playerOrientation, weapons } = useDungeon();
  
  // Adicionar um listener para eventos de ataque
  useEffect(() => {
    const handleAttack = (e: CustomEvent) => {
      if (!e.detail) return;
      
      const { weaponType, targetX, targetY } = e.detail;
      console.log(`Processando efeito visual para arma: ${weaponType}`);
      
      if (weaponType === 'bow') {
        // Criar um novo projétil para o arco
        const newProjectile: Projectile = {
          id: Date.now(),
          x: playerPosition.x,
          y: playerPosition.y,
          targetX,
          targetY,
          progress: 0,
          type: 'bow'
        };
        
        setProjectiles(prev => [...prev, newProjectile]);
      } else if (weaponType === 'bombs') {
        // Adicionar visualização da área de explosão da bomba
        setBombAreas(prev => [...prev, { 
          x: targetX, 
          y: targetY, 
          time: Date.now() 
        }]);
      } else if (weaponType === 'axe') {
        // Adicionar efeito visual do machado
        const newAxeEffect: AxeEffect = {
          id: Date.now(),
          x: targetX,
          y: targetY,
          time: Date.now(),
          angle: Math.random() * 360 // Ângulo aleatório para rotação
        };

        setAxeEffects(prev => [...prev, newAxeEffect]);
      } else if (weaponType === 'basic') {
        // Adicionar efeito visual do ataque básico
        setBasicAttacks(prev => [...prev, {
          id: Date.now(),
          x: targetX,
          y: targetY,
          time: Date.now()
        }]);
      }
    };
    
    // Registrar para o evento customizado "weaponAttack"
    window.addEventListener("weaponAttack" as any, handleAttack as any);
    
    return () => {
      window.removeEventListener("weaponAttack" as any, handleAttack as any);
    };
  }, [playerPosition]);
  
  // Atualizar a animação dos projéteis
  useEffect(() => {
    if (projectiles.length === 0) return;
    
    const animationInterval = setInterval(() => {
      setProjectiles(prev => 
        prev.map(p => ({
          ...p,
          progress: p.progress + 10 // Velocidade aumentada
        })).filter(p => p.progress < 100) // Remover projéteis que chegaram ao destino
      );
    }, 33); // ~30fps
    
    return () => clearInterval(animationInterval);
  }, [projectiles]);
  
  // Remover áreas de bomba após um tempo
  useEffect(() => {
    if (bombAreas.length === 0) return;
    
    const bombTimeout = setTimeout(() => {
      setBombAreas(prev => 
        prev.filter(b => Date.now() - b.time < 1000) // Remover bombas após 1 segundo
      );
    }, 1000);
    
    return () => clearTimeout(bombTimeout);
  }, [bombAreas]);
  
  // Remover efeitos de machado após um tempo
  useEffect(() => {
    if (axeEffects.length === 0) return;
    
    const axeTimeout = setTimeout(() => {
      setAxeEffects(prev => 
        prev.filter(a => Date.now() - a.time < 600) // Remover efeitos de machado após 600ms
      );
    }, 600);
    
    return () => clearTimeout(axeTimeout);
  }, [axeEffects]);

  // Remover efeitos de ataque básico após um tempo
  useEffect(() => {
    if (basicAttacks.length === 0) return;

    const basicTimeout = setTimeout(() => {
      setBasicAttacks(prev =>
        prev.filter(a => Date.now() - a.time < 400) // Remover após 400ms
      );
    }, 400);

    return () => clearTimeout(basicTimeout);
  }, [basicAttacks]);

  // Não renderizar nada se não houver efeitos ativos
  if (projectiles.length === 0 && bombAreas.length === 0 && axeEffects.length === 0 && basicAttacks.length === 0) {
    return null;
  }
  
  // Ajustar o tamanho da célula com base no tamanho da tela
  const cellSize = window.innerWidth < 768 ? 16 : 24;
  
  return (
    // Camada absoluta para desenhar os efeitos sobre o grid do jogo
    <div className="absolute inset-0 pointer-events-none z-10">
      {/* Projéteis de arco - agora usa emoji do personagem */}
      {projectiles.map(projectile => {
        // Calcular a posição atual com base no progresso da animação
        const currentX = projectile.x + (projectile.targetX - projectile.x) * (projectile.progress / 100);
        const currentY = projectile.y + (projectile.targetY - projectile.y) * (projectile.progress / 100);

        // Escala baseada no progresso (cresce e depois diminui)
        const scale = 1 + Math.sin((projectile.progress / 100) * Math.PI) * 0.3;

        return (
          <div
            key={projectile.id}
            className="absolute flex items-center justify-center"
            style={{
              left: `${currentX * cellSize}px`,
              top: `${currentY * cellSize}px`,
              transform: `translate(-50%, -50%) scale(${scale})`,
              zIndex: 20,
              fontSize: `${cellSize * 1.2}px`,
              filter: 'drop-shadow(0 0 8px rgba(255, 200, 0, 0.8))',
              transition: 'transform 0.1s ease-out'
            }}
          >
            {characterAttacks.bow}
          </div>
        );
      })}
      
      {/* Áreas de explosão de bombas - SUPER ESPETACULAR! */}
      {bombAreas.map((bomb, index) => {
        const elapsed = Date.now() - bomb.time;
        const progress = Math.min(elapsed / 1000, 1); // 0 a 1

        // Fases da explosão
        const phase1 = Math.min(progress * 3, 1); // 0-0.33s: explosão inicial
        const phase2 = Math.max(0, Math.min((progress - 0.2) * 2, 1)); // 0.2-0.7s: partículas
        const phase3 = Math.max(0, Math.min((progress - 0.1) * 1.5, 1)); // 0.1-0.8s: onda de choque

        // Partículas a voar em 8 direções
        const particles = [
          { angle: 0, distance: phase2 * 2.5 },
          { angle: 45, distance: phase2 * 2 },
          { angle: 90, distance: phase2 * 2.5 },
          { angle: 135, distance: phase2 * 2 },
          { angle: 180, distance: phase2 * 2.5 },
          { angle: 225, distance: phase2 * 2 },
          { angle: 270, distance: phase2 * 2.5 },
          { angle: 315, distance: phase2 * 2 },
        ];

        // Área de dano (cruz)
        const damageArea = [
          { x: 0, y: 0 },   // Centro
          { x: 1, y: 0 },   // Direita
          { x: -1, y: 0 },  // Esquerda
          { x: 0, y: 1 },   // Baixo
          { x: 0, y: -1 },  // Cima
        ];

        return (
          <div key={`bomb-${index}`}>
            {/* ONDA DE CHOQUE - círculo que expande */}
            <div
              className="absolute rounded-full"
              style={{
                left: `${bomb.x * cellSize}px`,
                top: `${bomb.y * cellSize}px`,
                width: `${cellSize * 4 * phase3}px`,
                height: `${cellSize * 4 * phase3}px`,
                transform: 'translate(-50%, -50%)',
                border: `3px solid rgba(255, 200, 50, ${(1 - phase3) * 0.8})`,
                boxShadow: `0 0 ${20 * (1 - phase3)}px rgba(255, 150, 0, ${(1 - phase3) * 0.6})`,
                zIndex: 29,
              }}
            />

            {/* FLASH INICIAL - luz brilhante */}
            {progress < 0.3 && (
              <div
                className="absolute rounded-full"
                style={{
                  left: `${bomb.x * cellSize}px`,
                  top: `${bomb.y * cellSize}px`,
                  width: `${cellSize * 3 * phase1}px`,
                  height: `${cellSize * 3 * phase1}px`,
                  transform: 'translate(-50%, -50%)',
                  background: `radial-gradient(circle, rgba(255,255,255,${(1 - phase1) * 0.9}) 0%, rgba(255,200,0,${(1 - phase1) * 0.7}) 50%, transparent 100%)`,
                  zIndex: 35,
                }}
              />
            )}

            {/* EMOJI PRINCIPAL no centro - grande e rotativo */}
            <div
              className="absolute flex items-center justify-center"
              style={{
                left: `${bomb.x * cellSize}px`,
                top: `${bomb.y * cellSize}px`,
                transform: `translate(-50%, -50%) scale(${1.5 + Math.sin(progress * Math.PI) * 0.5}) rotate(${progress * 360}deg)`,
                zIndex: 32,
              }}
            >
              <span
                style={{
                  fontSize: `${cellSize * 1.8}px`,
                  opacity: 1 - progress,
                  filter: `drop-shadow(0 0 ${15 - progress * 10}px rgba(255, 100, 0, 1))`,
                }}
              >
                {characterAttacks.bombs}
              </span>
            </div>

            {/* PARTÍCULAS a voar - emojis pequenos */}
            {particles.map((particle, pIdx) => {
              const radians = (particle.angle * Math.PI) / 180;
              const px = bomb.x + Math.cos(radians) * particle.distance;
              const py = bomb.y + Math.sin(radians) * particle.distance;

              return (
                <div
                  key={`particle-${index}-${pIdx}`}
                  className="absolute flex items-center justify-center"
                  style={{
                    left: `${px * cellSize}px`,
                    top: `${py * cellSize}px`,
                    transform: `translate(-50%, -50%) rotate(${particle.angle + progress * 180}deg)`,
                    zIndex: 31,
                  }}
                >
                  <span
                    style={{
                      fontSize: `${cellSize * 0.7}px`,
                      opacity: (1 - phase2) * 0.9,
                      filter: 'drop-shadow(0 0 5px rgba(255, 150, 0, 0.8))',
                    }}
                  >
                    {characterAttacks.hit}
                  </span>
                </div>
              );
            })}

            {/* ÁREA DE DANO - mostra onde o dano acontece */}
            {damageArea.map((pos, dIdx) => {
              const scale = 1.2 - progress * 0.4;
              const delay = dIdx * 0.05; // Pequeno atraso para cada posição
              const localProgress = Math.max(0, Math.min((progress - delay) * 1.2, 1));

              return (
                <div
                  key={`damage-${index}-${dIdx}`}
                  className="absolute rounded-lg flex items-center justify-center"
                  style={{
                    left: `${(bomb.x + pos.x) * cellSize}px`,
                    top: `${(bomb.y + pos.y) * cellSize}px`,
                    width: `${cellSize * scale}px`,
                    height: `${cellSize * scale}px`,
                    transform: 'translate(-50%, -50%)',
                    background: `radial-gradient(circle, rgba(255,100,0,${(1 - localProgress) * 0.6}) 0%, rgba(255,50,0,${(1 - localProgress) * 0.3}) 70%, transparent 100%)`,
                    boxShadow: `0 0 ${8 * (1 - localProgress)}px rgba(255, 69, 0, ${(1 - localProgress) * 0.7})`,
                    zIndex: 28,
                  }}
                >
                  {/* Mini emoji de impacto */}
                  {dIdx !== 0 && (
                    <span
                      style={{
                        fontSize: `${cellSize * 0.5}px`,
                        opacity: (1 - localProgress) * 0.8,
                      }}
                    >
                      {characterAttacks.hit}
                    </span>
                  )}
                </div>
              );
            })}

            {/* FAÍSCAS extras - pequenos pontos brilhantes */}
            {[...Array(6)].map((_, sIdx) => {
              const sparkAngle = sIdx * 60 + progress * 120;
              const sparkDist = phase2 * 1.8 + Math.sin(sIdx) * 0.5;
              const radians = (sparkAngle * Math.PI) / 180;
              const sx = bomb.x + Math.cos(radians) * sparkDist;
              const sy = bomb.y + Math.sin(radians) * sparkDist;

              return (
                <div
                  key={`spark-${index}-${sIdx}`}
                  className="absolute rounded-full"
                  style={{
                    left: `${sx * cellSize}px`,
                    top: `${sy * cellSize}px`,
                    width: `${cellSize * 0.2}px`,
                    height: `${cellSize * 0.2}px`,
                    transform: 'translate(-50%, -50%)',
                    background: 'rgba(255, 255, 200, 0.9)',
                    boxShadow: '0 0 6px rgba(255, 200, 100, 0.8)',
                    opacity: (1 - phase2) * 0.9,
                    zIndex: 33,
                  }}
                />
              );
            })}
          </div>
        );
      })}
      
      {/* Efeitos de machado/ataque forte - agora usa emoji do personagem */}
      {axeEffects.map(axe => {
        const elapsed = Date.now() - axe.time;
        const progress = Math.min(elapsed / 600, 1); // 0 a 1

        // Animação de balanço
        const swingAngle = 45 * Math.sin(progress * Math.PI) + axe.angle;
        const scale = 1 + Math.sin(progress * Math.PI) * 0.5; // Cresce e diminui

        return (
          <div
            key={axe.id}
            className="absolute flex items-center justify-center"
            style={{
              left: `${axe.x * cellSize}px`,
              top: `${axe.y * cellSize}px`,
              width: `${cellSize * 1.5}px`,
              height: `${cellSize * 1.5}px`,
              transform: `translate(-50%, -50%) rotate(${swingAngle}deg) scale(${scale})`,
              zIndex: 25
            }}
          >
            {/* Emoji do personagem */}
            <span
              style={{
                fontSize: `${cellSize * 1.3}px`,
                opacity: 1 - progress,
                filter: 'drop-shadow(0 0 10px rgba(255, 255, 255, 0.8))'
              }}
            >
              {characterAttacks.axe}
            </span>

            {/* Corte visual */}
            <div
              style={{
                position: 'absolute',
                width: `${cellSize * 2}px`,
                height: '3px',
                background: 'linear-gradient(90deg, transparent, rgb(255, 255, 255), transparent)',
                transform: `rotate(${progress * 180}deg)`,
                opacity: progress < 0.5 ? progress * 2 : (1 - progress) * 2
              }}
            />
          </div>
        );
      })}

      {/* Efeitos de ataque básico - usa emoji do personagem */}
      {basicAttacks.map(attack => {
        const elapsed = Date.now() - attack.time;
        const progress = Math.min(elapsed / 400, 1); // 0 a 1

        // Animação: cresce rápido, depois diminui
        const scale = progress < 0.3
          ? 0.5 + (progress / 0.3) * 1.0  // Cresce de 0.5 para 1.5
          : 1.5 - ((progress - 0.3) / 0.7) * 1.0; // Diminui de 1.5 para 0.5

        return (
          <div
            key={attack.id}
            className="absolute flex items-center justify-center"
            style={{
              left: `${attack.x * cellSize}px`,
              top: `${attack.y * cellSize}px`,
              transform: `translate(-50%, -50%) scale(${scale}) rotate(${progress * 45}deg)`,
              zIndex: 25
            }}
          >
            <span
              style={{
                fontSize: `${cellSize * 1.2}px`,
                opacity: 1 - progress * 0.8,
                filter: 'drop-shadow(0 0 8px rgba(255, 200, 100, 0.9))'
              }}
            >
              {characterAttacks.basic}
            </span>
          </div>
        );
      })}
    </div>
  );
};
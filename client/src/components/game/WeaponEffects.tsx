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

// Componente para visualizar os efeitos das armas
export const WeaponEffects: React.FC = () => {
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [bombAreas, setBombAreas] = useState<{x: number, y: number, time: number}[]>([]);
  const [axeEffects, setAxeEffects] = useState<AxeEffect[]>([]);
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
  
  // Não renderizar nada se não houver efeitos ativos
  if (projectiles.length === 0 && bombAreas.length === 0 && axeEffects.length === 0) {
    return null;
  }
  
  // Ajustar o tamanho da célula com base no tamanho da tela
  const cellSize = window.innerWidth < 768 ? 16 : 24;
  
  return (
    // Camada absoluta para desenhar os efeitos sobre o grid do jogo
    <div className="absolute inset-0 pointer-events-none z-10">
      {/* Projéteis de arco (flechas) */}
      {projectiles.map(projectile => {
        // Calcular a posição atual com base no progresso da animação
        const currentX = projectile.x + (projectile.targetX - projectile.x) * (projectile.progress / 100);
        const currentY = projectile.y + (projectile.targetY - projectile.y) * (projectile.progress / 100);
        
        // Calcular o ângulo da flecha
        const dx = projectile.targetX - projectile.x;
        const dy = projectile.targetY - projectile.y;
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        
        return (
          <div 
            key={projectile.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${currentX * cellSize}px`,
              top: `${currentY * cellSize}px`,
              width: `${cellSize * 0.8}px`,
              height: `${cellSize * 0.2}px`,
              backgroundColor: '#ffb400',
              borderRadius: '2px',
              boxShadow: '0 0 5px rgba(255, 180, 0, 0.7)',
              transform: `translate(-50%, -50%) rotate(${angle}deg)`,
              zIndex: 20
            }}
          >
            {/* Ponta da flecha */}
            <div 
              style={{
                position: 'absolute',
                right: '-4px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '0',
                height: '0',
                borderTop: '4px solid transparent',
                borderBottom: '4px solid transparent',
                borderLeft: '8px solid #ffb400'
              }}
            />
          </div>
        );
      })}
      
      {/* Áreas de explosão de bombas */}
      {bombAreas.map((bomb, index) => {
        // Mostrar área de explosão em cruz (centro + 4 direções)
        const explosionArea = [
          { x: bomb.x, y: bomb.y },      // Centro
          { x: bomb.x + 1, y: bomb.y },  // Direita
          { x: bomb.x - 1, y: bomb.y },  // Esquerda
          { x: bomb.x, y: bomb.y + 1 },  // Abaixo
          { x: bomb.x, y: bomb.y - 1 }   // Acima
        ];
        
        // Calcular quanto tempo passou desde a explosão (para animação)
        const elapsed = Date.now() - bomb.time;
        const explosionProgress = Math.min(elapsed / 1000, 1); // 0 a 1
        const scale = 1.5 - (explosionProgress * 0.5); // Começa grande e diminui
        const opacity = 1 - explosionProgress; // Desaparece gradualmente
        
        return explosionArea.map((pos, idx) => (
          <div 
            key={`bomb-${index}-${idx}`}
            className="absolute rounded-full overflow-hidden flex items-center justify-center"
            style={{
              left: `${pos.x * cellSize}px`,
              top: `${pos.y * cellSize}px`,
              width: `${cellSize * scale}px`,
              height: `${cellSize * scale}px`,
              transform: 'translate(-50%, -50%)',
              zIndex: 30,
              background: `radial-gradient(circle, rgba(255,69,0,${opacity}) 0%, rgba(255,140,0,${opacity * 0.8}) 70%, rgba(255,165,0,${opacity * 0.5}) 100%)`,
              boxShadow: `0 0 ${10 * scale}px rgba(255, 69, 0, ${opacity * 0.8})`,
            }}
          >
            {idx === 0 && ( // Emoji de explosão só no centro
              <span style={{ fontSize: `${cellSize * 0.7}px`, opacity: opacity }}>
                💥
              </span>
            )}
          </div>
        ));
      })}
      
      {/* Efeitos de machado */}
      {axeEffects.map(axe => {
        const elapsed = Date.now() - axe.time;
        const progress = Math.min(elapsed / 600, 1); // 0 a 1
        
        // Animação de balanço do machado
        const swingAngle = 45 * Math.sin(progress * Math.PI) + axe.angle;
        
        return (
          <div 
            key={axe.id}
            className="absolute flex items-center justify-center"
            style={{
              left: `${axe.x * cellSize}px`,
              top: `${axe.y * cellSize}px`,
              width: `${cellSize * 1.2}px`,
              height: `${cellSize * 1.2}px`,
              transform: `translate(-50%, -50%) rotate(${swingAngle}deg)`,
              zIndex: 25
            }}
          >
            {/* Imagem do machado ou emoji */}
            <div className="text-2xl" style={{ opacity: 1 - progress }}>
              🪓
            </div>
            
            {/* Corte visual */}
            <div 
              style={{
                position: 'absolute',
                width: `${cellSize * 1.5}px`,
                height: '2px',
                background: 'linear-gradient(90deg, transparent, rgb(255, 255, 255), transparent)',
                transform: `rotate(${progress * 90}deg)`,
                opacity: progress < 0.5 ? progress * 2 : (1 - progress) * 2
              }}
            />
          </div>
        );
      })}
    </div>
  );
};
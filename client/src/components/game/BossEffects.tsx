import React, { useState, useEffect, useRef } from 'react';

interface DamageNumber {
  id: number;
  x: number;
  y: number;
  value: number;
  time: number;
}

export const BossEffects: React.FC = () => {
  const [damageNumbers, setDamageNumbers] = useState<DamageNumber[]>([]);
  const damageIdRef = useRef(0);
  
  useEffect(() => {
    // Escutar o evento de dano no boss
    const handleBossHit = (e: CustomEvent) => {
      const { x, y, damage, isArsenal } = e.detail;
      
      // Só mostrar efeitos especiais para o boss no arsenal
      if (isArsenal) {
        // Criar um novo número de dano flutuante
        const newDamageNumber: DamageNumber = {
          id: damageIdRef.current++,
          x,
          y,
          value: damage,
          time: 0, // Tempo de vida do efeito
        };
        
        setDamageNumbers(prev => [...prev, newDamageNumber]);
        
        // Disparar efeito de tremor na tela
        document.body.classList.add('screen-shake');
        setTimeout(() => {
          document.body.classList.remove('screen-shake');
        }, 300);
        
        console.log(`Efeito visual para hit no boss: ${damage} de dano`);
      }
    };
    
    // Registrar ouvinte para o evento
    window.addEventListener('bossHit', handleBossHit as EventListener);
    
    // Configurar atualização da animação
    const animationInterval = setInterval(() => {
      setDamageNumbers(prevNumbers => {
        // Atualizar o tempo de vida dos números e remover os que expiraram
        return prevNumbers
          .map(number => ({
            ...number,
            time: number.time + 1
          }))
          .filter(number => number.time < 60); // 60 frames = ~1s em 60fps
      });
    }, 16); // ~60fps
    
    return () => {
      window.removeEventListener('bossHit', handleBossHit as EventListener);
      clearInterval(animationInterval);
    };
  }, []);
  
  // Não renderizar nada se não houver números de dano para mostrar
  if (damageNumbers.length === 0) return null;
  
  return (
    <div className="damage-numbers absolute top-0 left-0 w-full h-full pointer-events-none">
      {damageNumbers.map((damage) => {
        // Calcular a posição baseada na grade do jogo
        const cellSize = window.innerWidth > 768 ? 24 : 16; // 24px para desktop, 16px para mobile
        const posX = damage.x * cellSize;
        const posY = damage.y * cellSize;
        
        // Animação: mover para cima e desvanecer
        const translateY = -damage.time * 0.6; // Move para cima 
        const opacity = Math.max(0, 1 - damage.time / 60); // Desvanecer ao longo do tempo
        const scale = Math.max(1, 2 - damage.time / 15); // Começar maior e encolher
        
        return (
          <div
            key={damage.id}
            className="absolute font-bold z-50"
            style={{
              left: `${posX}px`,
              top: `${posY}px`,
              transform: `translateY(${translateY}px) scale(${scale})`,
              opacity,
              color: damage.value > 1 ? '#ff9500' : '#ffffff', // Dano maior = laranja, normal = branco
              textShadow: damage.value > 1 
                ? '0 0 3px #ff4500, 0 0 6px #ff7300, 0 0 9px #ff0000' 
                : '0 0 3px #000, 0 0 6px #700',
              fontSize: damage.value > 1 ? '1.3rem' : '1rem',
            }}
          >
            {damage.value > 1 ? `${damage.value}!` : damage.value}
          </div>
        );
      })}
    </div>
  );
};

export default BossEffects;
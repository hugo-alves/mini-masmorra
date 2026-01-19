import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../tabs';
import { Button } from '../button';
import { HelpCircle } from 'lucide-react';

export function GameHelpDialog() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="bg-blue-950 hover:bg-blue-900 text-white border-blue-800 rounded-full p-1 absolute top-2 right-2 z-50"
        >
          <HelpCircle className="h-6 w-6" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md max-h-[80vh] overflow-y-auto bg-gray-900 text-white border-gray-700">
        <DialogHeader className="pb-2">
          <DialogTitle className="text-center text-xl font-bold text-yellow-300">Regras do Mini Masmorra 📜</DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="gameplay" className="w-full">
          <TabsList className="grid grid-cols-3 mb-4 bg-gray-700">
            <TabsTrigger value="gameplay" className="data-[state=active]:bg-blue-700">Jogabilidade</TabsTrigger>
            <TabsTrigger value="weapons" className="data-[state=active]:bg-purple-700">Arsenal</TabsTrigger>
            <TabsTrigger value="progression" className="data-[state=active]:bg-green-700">Progressão</TabsTrigger>
          </TabsList>
          
          <TabsContent value="gameplay" className="space-y-4">
            <div className="space-y-2 p-3 border rounded-md border-blue-500 bg-gray-800">
              <h3 className="font-bold text-lg text-blue-300">Controles 🎮</h3>
              <p>Use as setas ou deslize na tela (dispositivos touch) para mover o personagem.</p>
              <p>Toque duplo ou pressione espaço para atacar na direção que está olhando.</p>
            </div>
            
            <div className="space-y-2 p-3 border rounded-md border-red-500 bg-gray-800">
              <h3 className="font-bold text-lg text-red-300">Combate ⚔️</h3>
              <p>Você tem um número limitado de ataques por nível. Use-os com sabedoria!</p>
              <p>Ataque inimigos das células adjacentes, nunca entre na célula de um inimigo.</p>
              <p>Cada nível de boss tem mais ataques disponíveis para facilitar o combate.</p>
            </div>
            
            <div className="space-y-2 p-3 border rounded-md border-yellow-500 bg-gray-800">
              <h3 className="font-bold text-lg text-yellow-300">Mapa 🗺️</h3>
              <p>Explore o mapa para encontrar tesouros (T), derrotar inimigos (G, S) e avançar no jogo.</p>
              <p>As portas (□) conectam diferentes áreas do mapa.</p>
              <p>Colete todos os tesouros antes de avançar para maximizar seus pontos.</p>
            </div>
          </TabsContent>
          
          <TabsContent value="weapons" className="space-y-4">
            <div className="space-y-2 p-3 border rounded-md border-indigo-500 bg-gray-800 mb-3">
              <h3 className="font-bold text-lg text-indigo-300">Armas Especiais ⚔️</h3>
              <p>Derrote bosses para ganhar armas especiais com habilidades únicas.</p>
            </div>
            
            <div className="p-3 border rounded-md border-blue-500 bg-gray-800">
              <h4 className="font-bold text-blue-300">Arco e Flecha 🏹</h4>
              <p className="text-sm mb-2 text-gray-300">Desbloqueado após derrotar o 1° boss (nível 3)</p>
              <p>Permite atacar inimigos à distância em linha reta (até 5 células).</p>
              <p>O ataque para no primeiro inimigo atingido ou parede.</p>
            </div>
            
            <div className="p-3 border rounded-md border-yellow-500 bg-gray-800">
              <h4 className="font-bold text-yellow-300">Bombas 💣</h4>
              <p className="text-sm mb-2 text-gray-300">Desbloqueado após derrotar o 5° boss (nível 15)</p>
              <p>Explode afetando 5 células: centro + 4 células adjacentes.</p>
              <p>Pode atingir múltiplos inimigos em uma única explosão.</p>
              <p>Não atravessa paredes.</p>
            </div>
            
            <div className="p-3 border rounded-md border-red-500 bg-gray-800">
              <h4 className="font-bold text-red-300">Machado 🪓</h4>
              <p className="text-sm mb-2 text-gray-300">Desbloqueado após derrotar o 10° boss (nível 30)</p>
              <p>Causa 3 de dano em um único golpe (em vez de 1).</p>
              <p>Especialmente eficaz contra bosses, derrotando-os mais rapidamente.</p>
            </div>
            
            <div className="space-y-2 mt-3 p-3 border rounded-md border-purple-500 bg-gray-800">
              <h3 className="font-bold text-lg text-purple-300">Arsenal de Armas 🎯</h3>
              <p>Use o botão "Arsenal de Armas" para acessar uma área de treinamento.</p>
              <p>No arsenal, você pode testar todas as armas sem limites de ataques.</p>
              <p>Clique nas armas para alternar entre elas e depois use o botão Atacar.</p>
            </div>
          </TabsContent>
          
          <TabsContent value="progression" className="space-y-4">
            <div className="space-y-2 p-3 border rounded-md border-purple-500 bg-gray-800">
              <h3 className="font-bold text-lg text-purple-300">Níveis e Dificuldade 🏆</h3>
              <p>Cada nível aumenta em dificuldade, com mais inimigos e tesouros.</p>
              <p>A cada 3 níveis (3, 6, 9, etc.) você enfrenta um boss.</p>
            </div>
            
            <div className="space-y-2 p-3 border rounded-md border-green-500 bg-gray-800">
              <h3 className="font-bold text-lg text-green-300">Sistema de Vida ❤️</h3>
              <p>Você começa com 3 pontos de vida.</p>
              <p>Tomar dano de inimigos ou entrar na célula de um inimigo causa dano.</p>
              <p>Se sua vida chegar a zero, é game over e você precisa recomeçar do nível 1.</p>
            </div>
            
            <div className="space-y-2 p-3 border rounded-md border-red-500 bg-gray-800">
              <h3 className="font-bold text-lg text-red-300">Bosses 🔥</h3>
              <p>Os bosses ficam mais fortes a cada 3 níveis.</p>
              <p>Bosses têm mais vida (5 + nível de dificuldade).</p>
              <p>A estratégia é essencial para derrotar bosses nos níveis mais altos.</p>
            </div>
            
            <div className="space-y-2 p-3 border rounded-md border-yellow-500 bg-gray-800">
              <h3 className="font-bold text-lg text-yellow-300">Armas Permanentes 🔧</h3>
              <p>Armas especiais são permanentes! Mesmo após morrer, você as manterá.</p>
              <p>Use as armas estrategicamente para progredir nos níveis mais difíceis.</p>
            </div>
          </TabsContent>
        </Tabs>
        
        <div className="flex justify-center mt-4">
          <Button onClick={() => setOpen(false)} className="bg-yellow-600 hover:bg-yellow-700 text-white">
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
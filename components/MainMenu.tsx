import React from 'react';
import { Difficulty } from '../types';

interface MainMenuProps {
  onStart: (difficulty: Difficulty) => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onStart }) => {
  const difficulties: Difficulty[] = [
    { label: 'Fácil (Tablas 1-5)', maxNumber: 5, speed: 4 },
    { label: 'Normal (Tablas 1-10)', maxNumber: 10, speed: 6 },
    { label: 'Experto (Tablas 1-12)', maxNumber: 12, speed: 9 },
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#5c94fc] text-white relative overflow-hidden font-[Press Start 2P]">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
          <div className="absolute bottom-0 w-full h-[60px] bg-[#c84c0c] border-t-4 border-[#000] z-10">
             <div className="w-full h-full opacity-50" style={{ backgroundImage: 'linear-gradient(335deg, rgba(0,0,0,0.3) 23px, transparent 23px), linear-gradient(155deg, rgba(0,0,0,0.3) 23px, transparent 23px)', backgroundSize: '58px 58px' }}></div>
          </div>
          <div className="absolute top-10 left-10 text-white/20 text-9xl select-none animate-pulse">x</div>
          <div className="absolute bottom-40 right-10 text-white/20 text-9xl select-none animate-pulse">+</div>
      </div>

      <div className="z-20 flex flex-col items-center max-w-2xl w-full px-4">
        {/* Title Logo Style */}
        <div className="mb-10 text-center transform hover:scale-105 transition-transform duration-500">
            <h1 className="text-4xl md:text-6xl font-black text-[#ff0000] drop-shadow-[4px_4px_0_#000] tracking-tighter mb-2" 
                style={{ WebkitTextStroke: '2px white' }}>
            SUPER
            </h1>
            <h1 className="text-4xl md:text-6xl font-black text-[#22b14c] drop-shadow-[4px_4px_0_#000] tracking-tighter"
                style={{ WebkitTextStroke: '2px white' }}>
            MATE BROS
            </h1>
        </div>
        
        <div className="bg-black/60 border-4 border-white p-6 rounded-xl w-full max-w-md shadow-2xl backdrop-blur-sm">
            <p className="mb-6 text-center text-xs md:text-sm leading-relaxed text-yellow-300 uppercase">
            ¡El Reino Champiñón necesita tus matemáticas!
            <br/><br/>
            Salta sobre la respuesta correcta.
            </p>

            <div className="space-y-4">
            {difficulties.map((diff) => (
                <button
                key={diff.label}
                onClick={() => onStart(diff)}
                className="w-full py-4 text-xs md:text-sm bg-[#e99c34] hover:bg-[#ffb04f] border-b-4 border-[#8b4513] active:border-b-0 active:translate-y-1 text-black font-bold rounded shadow-lg transition-all uppercase"
                >
                {diff.label}
                </button>
            ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default MainMenu;

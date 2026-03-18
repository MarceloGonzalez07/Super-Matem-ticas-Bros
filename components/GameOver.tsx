
import React, { useEffect, useState } from 'react';
import { getMarioFeedback } from '../services/geminiService';

interface GameOverProps {
  score: number;
  mistakes: string[];
  onRestart: () => void;
  onMenu: () => void;
  isWin: boolean;
}

const GameOver: React.FC<GameOverProps> = ({ score, mistakes, onRestart, onMenu, isWin }) => {
  const [feedback, setFeedback] = useState<string>("Generando mensaje de Mario...");

  useEffect(() => {
    let isMounted = true;
    getMarioFeedback(score, mistakes).then(msg => {
      if (isMounted) setFeedback(msg);
    });
    return () => { isMounted = false; };
  }, [score, mistakes]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black/90 text-white z-50 p-4 font-[Press Start 2P]">
      <div className={`bg-white text-black p-8 rounded-xl shadow-2xl max-w-lg w-full text-center border-8 ${isWin ? 'border-green-500' : 'border-red-600'}`}>
        <h2 className={`text-2xl md:text-3xl font-black mb-4 uppercase ${isWin ? 'text-green-600' : 'text-red-600'}`}>
          {isWin ? '¡NIVEL COMPLETADO!' : '¡GAME OVER!'}
        </h2>
        
        {isWin && <div className="text-4xl mb-4">🏰 🎆 🎇</div>}

        <div className="mb-6">
          <p className="text-sm font-bold text-gray-500">PUNTUACIÓN FINAL</p>
          <p className="text-4xl text-yellow-500 drop-shadow-md mt-2">{score}</p>
        </div>

        <div className="bg-sky-100 p-4 rounded-lg border-2 border-sky-300 mb-6">
          <h3 className="text-sky-800 text-[10px] font-bold mb-2 flex items-center justify-center gap-2">
            <span className="text-xl">🍄</span> MARIO DICE:
          </h3>
          <p className="text-sky-900 italic text-sm leading-relaxed">
            "{feedback}"
          </p>
        </div>

        {mistakes.length > 0 && (
          <div className="mb-6 text-left bg-gray-100 p-4 rounded text-[10px] max-h-32 overflow-y-auto">
            <p className="font-bold text-gray-700 mb-1 uppercase">Repasar:</p>
            <ul className="list-disc pl-5 text-red-600 space-y-1">
              {mistakes.map((m, i) => <li key={i}>{m}</li>)}
            </ul>
          </div>
        )}

        <div className="flex flex-col gap-4 justify-center">
          <button 
            onClick={onRestart}
            className="w-full py-4 bg-green-500 hover:bg-green-600 text-white text-[10px] font-bold rounded shadow-lg transition-transform active:scale-95 uppercase"
          >
            {isWin ? 'Jugar de nuevo' : 'Intentar de nuevo'}
          </button>
          <button 
            onClick={onMenu}
            className="w-full py-4 bg-gray-500 hover:bg-gray-600 text-white text-[10px] font-bold rounded shadow-lg transition-transform active:scale-95 uppercase"
          >
            Menú Principal
          </button>
        </div>
      </div>
    </div>
  );
};

export default GameOver;

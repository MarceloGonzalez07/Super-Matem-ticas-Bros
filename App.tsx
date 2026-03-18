
import React, { useState } from 'react';
import MainMenu from './components/MainMenu';
import GameEngine from './components/GameEngine';
import GameOver from './components/GameOver';
import { GameState, Difficulty } from './types';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [finalScore, setFinalScore] = useState(0);
  const [mistakes, setMistakes] = useState<string[]>([]);
  const [isWin, setIsWin] = useState(false);

  const startGame = (selectedDifficulty: Difficulty) => {
    setDifficulty(selectedDifficulty);
    setIsWin(false);
    setGameState(GameState.PLAYING);
  };

  const handleGameOver = (score: number, gameMistakes: string[], won: boolean = false) => {
    setFinalScore(score);
    setMistakes(gameMistakes);
    setIsWin(won);
    setGameState(GameState.GAME_OVER);
  };

  const restartGame = () => {
    if (difficulty) {
      setIsWin(false);
      setGameState(GameState.PLAYING);
    } else {
      setGameState(GameState.MENU);
    }
  };

  const goToMenu = () => {
    setGameState(GameState.MENU);
    setDifficulty(null);
  };

  return (
    <div className="w-full h-screen font-sans">
      {gameState === GameState.MENU && (
        <MainMenu onStart={startGame} />
      )}
      
      {gameState === GameState.PLAYING && difficulty && (
        <GameEngine 
          difficulty={difficulty} 
          onGameOver={handleGameOver} 
        />
      )}

      {gameState === GameState.GAME_OVER && (
        <GameOver 
          score={finalScore} 
          mistakes={mistakes} 
          onRestart={restartGame} 
          onMenu={goToMenu}
          isWin={isWin}
        />
      )}
    </div>
  );
};

export default App;

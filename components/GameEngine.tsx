
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Difficulty, Player, Enemy, Question } from '../types';

interface GameEngineProps {
  difficulty: Difficulty;
  onGameOver: (score: number, mistakes: string[], isWin?: boolean) => void;
}

interface VisualEffect {
  id: number;
  x: number;
  y: number;
  vy: number;
  opacity: number;
  color?: string;
  type?: 'star' | 'firework';
}

interface Cloud {
    id: number;
    x: number;
    y: number;
    scale: number;
}

interface Decoration {
    id: number;
    x: number;
    y: number;
    type: 'bush' | 'hill';
    scale: number;
}

// Constants
const GRAVITY = -1.2; 
const JUMP_FORCE = 16;
const DOUBLE_JUMP_FORCE = 14;
const MOVE_SPEED = 0.8; 
const MAX_SPEED = 8;
const FRICTION = 0.85;
const GROUND_Y = 60;
const SPAWN_DISTANCE = 800; 
const QUESTIONS_TO_WIN = 10;
const INITIAL_TIME = 200; 

const GameEngine: React.FC<GameEngineProps> = ({ difficulty, onGameOver }) => {
  const requestRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);
  
  const playerRef = useRef<Player>({
    y: GROUND_Y,
    vy: 0,
    vx: 0,
    isGrounded: true,
    width: 40,
    height: 40,
    x: 100,
    facingRight: true,
    jumpsLeft: 2
  });
  
  const keysRef = useRef<Set<string>>(new Set());
  const enemiesRef = useRef<Enemy[]>([]);
  const effectsRef = useRef<VisualEffect[]>([]); 
  const cloudsRef = useRef<Cloud[]>([]);
  const decorationsRef = useRef<Decoration[]>([]);

  const scoreRef = useRef(0);
  const mistakesRef = useRef<string[]>([]);
  const isRunningRef = useRef(true);
  const isWinningRef = useRef(false);
  
  const cameraXRef = useRef(0);
  const nextSpawnXRef = useRef(500);
  const currentQuestionRef = useRef<Question>({ factorA: 2, factorB: 2, answer: 4 });
  const questionsAnsweredRef = useRef(0);
  const castleXRef = useRef<number | null>(null);

  const [uiScore, setUiScore] = useState(0);
  const [uiTime, setUiTime] = useState(INITIAL_TIME);
  const [uiQuestion, setUiQuestion] = useState<Question>(currentQuestionRef.current);
  const [enemiesState, setEnemiesState] = useState<Enemy[]>([]); 
  const [effectsState, setEffectsState] = useState<VisualEffect[]>([]);
  const [cloudsState, setCloudsState] = useState<Cloud[]>([]);
  const [decorationsState, setDecorationsState] = useState<Decoration[]>([]);

  const playerDivRef = useRef<HTMLDivElement>(null);
  const groundRef = useRef<HTMLDivElement>(null);

  // Timer interval
  useEffect(() => {
    const timer = setInterval(() => {
      if (isRunningRef.current && !isWinningRef.current) {
        setUiTime(prev => {
          if (prev <= 0) {
            isRunningRef.current = false;
            onGameOver(scoreRef.current, ["¡Se acabó el tiempo!"], false);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [onGameOver]);

  const generateClouds = useCallback((startX: number, endX: number) => {
      const newClouds: Cloud[] = [];
      const count = Math.ceil((endX - startX) / 350); 
      for(let i=0; i<count; i++) {
          newClouds.push({
              id: Math.random(),
              x: startX + (Math.random() * (endX - startX)),
              y: 280 + Math.random() * 150,
              scale: 0.6 + Math.random() * 0.7
          });
      }
      return newClouds;
  }, []);

  const generateDecorations = useCallback((startX: number, endX: number) => {
      const newDecors: Decoration[] = [];
      const count = Math.ceil((endX - startX) / 450);
      for(let i=0; i<count; i++) {
          newDecors.push({
              id: Math.random(),
              x: startX + (Math.random() * (endX - startX)),
              y: GROUND_Y, 
              type: Math.random() > 0.4 ? 'bush' : 'hill',
              scale: 0.8 + Math.random() * 0.5
          });
      }
      return newDecors;
  }, []);

  const generateNewQuestion = useCallback(() => {
    if (questionsAnsweredRef.current >= QUESTIONS_TO_WIN) {
        // Prepare for castle
        if (castleXRef.current === null) {
            castleXRef.current = playerRef.current.x + 1200;
        }
        return;
    }
    const factorA = Math.floor(Math.random() * difficulty.maxNumber) + 1;
    const factorB = Math.floor(Math.random() * 9) + 1; 
    const answer = factorA * factorB;
    currentQuestionRef.current = { factorA, factorB, answer };
    setUiQuestion({ factorA, factorB, answer });
  }, [difficulty.maxNumber]);

  const spawnEnemies = useCallback((spawnX: number) => {
    // Stop spawning challenge blocks if level ending
    if (questionsAnsweredRef.current >= QUESTIONS_TO_WIN) return;

    const { answer } = currentQuestionRef.current;
    const wrong1 = answer + Math.floor(Math.random() * 5) + 1;
    const wrong2 = Math.max(1, answer - Math.floor(Math.random() * 5) - 1);
    const answerValues = [answer, wrong1, wrong2].sort(() => Math.random() - 0.5);

    const newEntities: Enemy[] = [];
    const BOX_HEIGHT = 160; 

    answerValues.forEach((val, index) => {
        newEntities.push({
            id: Math.random(),
            x: spawnX + (index * 240) + 150,
            initialX: spawnX + (index * 240) + 150,
            y: GROUND_Y + BOX_HEIGHT, 
            width: 50,
            height: 50,
            value: val,
            isCorrect: val === answer,
            type: 'coin_box',
            vx: 0,
            patrolRange: 0
        });
    });

    const obstacleCount = Math.floor(Math.random() * 2) + 1; 
    for (let i = 0; i < obstacleCount; i++) {
        const type = Math.random() > 0.6 ? 'koopa' : 'goomba';
        const offsetX = Math.random() * 600; 
        newEntities.push({
            id: Math.random(),
            x: spawnX + offsetX,
            initialX: spawnX + offsetX,
            y: GROUND_Y,
            width: 40,
            height: 40,
            value: 0,
            isCorrect: false,
            type: type,
            vx: type === 'goomba' ? 0.8 : 1.5,
            patrolRange: 150
        });
    }

    enemiesRef.current = [...enemiesRef.current, ...newEntities];
    cloudsRef.current = [...cloudsRef.current, ...generateClouds(spawnX, spawnX + SPAWN_DISTANCE)];
    decorationsRef.current = [...decorationsRef.current, ...generateDecorations(spawnX, spawnX + SPAWN_DISTANCE)];
  }, [generateClouds, generateDecorations]);

  const handleJump = useCallback(() => {
    const player = playerRef.current;
    if (player.jumpsLeft > 0) {
      if (player.isGrounded) {
        player.vy = JUMP_FORCE;
        player.isGrounded = false;
        player.jumpsLeft = 1;
      } else {
        player.vy = DOUBLE_JUMP_FORCE;
        player.jumpsLeft = 0;
      }
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current.add(e.code);
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        handleJump();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    generateNewQuestion();
    spawnEnemies(300); 
    nextSpawnXRef.current = 300 + SPAWN_DISTANCE;

    cloudsRef.current = generateClouds(0, 2000);
    decorationsRef.current = generateDecorations(0, 2000);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleJump, generateNewQuestion, spawnEnemies, generateClouds, generateDecorations]);

  const triggerWin = useCallback(() => {
    if (isWinningRef.current) return;
    isWinningRef.current = true;
    
    // Launch fireworks
    const colors = ['#f00', '#ff0', '#0f0', '#00f', '#f0f', '#0ff'];
    for(let i=0; i<30; i++) {
        setTimeout(() => {
            effectsRef.current.push({
                id: Math.random(),
                x: (castleXRef.current || 0) + 100 + (Math.random() * 100 - 50),
                y: 150 + Math.random() * 100,
                vy: -Math.random() * 2,
                opacity: 1.5,
                color: colors[Math.floor(Math.random() * colors.length)],
                type: 'firework'
            });
        }, i * 150);
    }

    setTimeout(() => {
        onGameOver(scoreRef.current, [], true);
    }, 5000);
  }, [onGameOver]);

  const animate = useCallback((time: number) => {
    if (!isRunningRef.current) return;
    if (lastTimeRef.current === 0) lastTimeRef.current = time;
    
    const player = playerRef.current;

    // Movement
    if (!isWinningRef.current) {
        if (keysRef.current.has('ArrowRight') || keysRef.current.has('KeyD')) {
            player.vx += MOVE_SPEED;
            player.facingRight = true;
        }
        if (keysRef.current.has('ArrowLeft') || keysRef.current.has('KeyA')) {
            player.vx -= MOVE_SPEED;
            player.facingRight = false;
        }
    } else {
        // Slow move into castle
        player.vx = 2;
        player.facingRight = true;
    }

    player.vx *= FRICTION;
    if (Math.abs(player.vx) < 0.1) player.vx = 0;
    player.x += player.vx;
    if (player.x < 0) { player.x = 0; player.vx = 0; }

    // Win collision check
    if (castleXRef.current !== null && player.x > castleXRef.current + 80) {
        triggerWin();
    }

    cameraXRef.current = Math.max(0, player.x - (window.innerWidth * 0.3)); 

    player.vy += GRAVITY;
    player.y += player.vy;

    if (player.y <= GROUND_Y) {
      player.y = GROUND_Y;
      player.vy = 0;
      player.isGrounded = true;
      player.jumpsLeft = 2;
    }

    if (player.x + 1200 > nextSpawnXRef.current) {
        spawnEnemies(nextSpawnXRef.current);
        nextSpawnXRef.current += SPAWN_DISTANCE;
    }

    const playerRect = {
        l: player.x,
        r: player.x + player.width,
        t: player.y + player.height,
        b: player.y
    };

    let solvedThisFrame = false;
    const nextEnemies: Enemy[] = [];

    enemiesRef.current.forEach(enemy => {
        if (enemy.type !== 'coin_box' && enemy.vx !== 0) {
            enemy.x += enemy.vx;
            if (enemy.x > enemy.initialX + enemy.patrolRange) enemy.vx = -Math.abs(enemy.vx);
            else if (enemy.x < enemy.initialX - enemy.patrolRange) enemy.vx = Math.abs(enemy.vx);
        }

        if (enemy.x < cameraXRef.current - 600) return;

        const enemyRect = {
            l: enemy.x,
            r: enemy.x + enemy.width,
            t: enemy.y + enemy.height,
            b: enemy.y
        };

        const isColliding = 
            playerRect.l < enemyRect.r &&
            playerRect.r > enemyRect.l &&
            playerRect.b < enemyRect.t &&
            playerRect.t > enemyRect.b;

        if (isColliding && !isWinningRef.current) {
            if (enemy.type === 'coin_box') {
                if (enemy.isCorrect) {
                    solvedThisFrame = true;
                    scoreRef.current += 100;
                    questionsAnsweredRef.current += 1;
                    setUiScore(scoreRef.current);
                    player.vy = 10; 
                    effectsRef.current.push({
                        id: Math.random(),
                        x: enemy.x + 25,
                        y: enemy.y + 50,
                        vy: 6,
                        opacity: 1,
                        type: 'star'
                    });
                    generateNewQuestion();
                } else {
                    mistakesRef.current.push(`${currentQuestionRef.current.factorA} x ${currentQuestionRef.current.factorB} = ${currentQuestionRef.current.answer} (Elegiste ${enemy.value})`);
                    isRunningRef.current = false;
                    onGameOver(scoreRef.current, mistakesRef.current);
                }
            } else {
                const isStomp = player.vy < 0 && player.y > enemy.y + 20;
                if (isStomp) {
                    player.vy = 12; 
                    scoreRef.current += 50;
                    setUiScore(scoreRef.current);
                } else {
                    mistakesRef.current.push("Un enemigo te ha derrotado.");
                    isRunningRef.current = false;
                    onGameOver(scoreRef.current, mistakesRef.current);
                }
            }
        } else {
            nextEnemies.push(enemy);
        }
    });

    if (solvedThisFrame) {
        enemiesRef.current = nextEnemies.filter(e => e.type !== 'coin_box');
    } else {
        enemiesRef.current = nextEnemies;
    }

    if (groundRef.current) {
        groundRef.current.style.backgroundPositionX = `${-cameraXRef.current}px`;
    }

    effectsRef.current.forEach(effect => {
        effect.y += effect.vy;
        if (effect.type === 'star') {
            effect.vy *= 0.92;
            effect.opacity -= 0.03;
        } else {
            effect.opacity -= 0.015;
        }
    });
    effectsRef.current = effectsRef.current.filter(e => e.opacity > 0);

    setEnemiesState([...enemiesRef.current]);
    setEffectsState([...effectsRef.current]);
    setCloudsState([...cloudsRef.current]);
    setDecorationsState([...decorationsRef.current]);

    if (playerDivRef.current) {
        playerDivRef.current.style.bottom = `${player.y}px`;
        playerDivRef.current.style.left = `${player.x - cameraXRef.current}px`;
        const scaleX = player.facingRight ? 1 : -1;
        let rot = 0;
        if (!player.isGrounded) {
            if (player.jumpsLeft === 0) rot = (time % 500) * 0.72;
            else rot = player.vy > 0 ? -15 : 15;
        } else if (player.vx !== 0) {
            rot = Math.sin(time / 50) * 10;
        }
        playerDivRef.current.style.transform = `scaleX(${scaleX}) rotate(${rot}deg)`;
    }

    requestRef.current = requestAnimationFrame(animate);
  }, [difficulty.speed, generateNewQuestion, spawnEnemies, onGameOver, triggerWin]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [animate]);

  const cameraX = cameraXRef.current;

  return (
    <div className="relative w-full h-full bg-[#5c94fc] overflow-hidden select-none font-[Press Start 2P]">
      {/* HUD */}
      <div className="absolute top-4 left-4 z-20 flex flex-col text-white drop-shadow-[2px_2px_0_#000]">
        <span className="text-yellow-300 text-[10px]">PUNTUACIÓN</span>
        <span className="text-xl">{uiScore.toString().padStart(6, '0')}</span>
      </div>

      <div className="absolute top-4 right-4 z-20 flex flex-col text-white drop-shadow-[2px_2px_0_#000] text-right">
        <span className="text-yellow-300 text-[10px]">TIEMPO</span>
        <span className="text-xl">{uiTime.toString().padStart(3, '0')}</span>
      </div>

      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex flex-col text-white drop-shadow-[2px_2px_0_#000] text-center">
        <span className="text-yellow-300 text-[10px]">RETO {questionsAnsweredRef.current}/{QUESTIONS_TO_WIN}</span>
      </div>

      {questionsAnsweredRef.current < QUESTIONS_TO_WIN && (
        <div className="absolute top-16 left-0 right-0 z-20 flex justify-center pointer-events-none">
            <div className="bg-[#e99c34] border-4 border-[#8b4513] px-6 py-3 rounded shadow-[4px_4px_0_rgba(0,0,0,0.5)] flex items-center gap-4 animate-bounce">
                <span className="text-2xl text-black">?</span>
                <h2 className="text-2xl text-white font-black drop-shadow-[2px_2px_0_#000]">
                    {uiQuestion.factorA} x {uiQuestion.factorB}
                </h2>
            </div>
        </div>
      )}

      <div className="absolute inset-0">
        <div className="absolute inset-0 w-full h-full opacity-20 pointer-events-none" style={{ background: 'linear-gradient(to bottom, transparent 0%, #000 100%)' }}></div>

        {cloudsState.map(cloud => (
            <div key={cloud.id} className="absolute text-white opacity-80" style={{ left: `${cloud.x - (cameraX * 0.4)}px`, top: `${cloud.y}px`, transform: `scale(${cloud.scale})` }}>
                <svg width="100" height="60" viewBox="0 0 100 60" fill="currentColor">
                    <path d="M25,50 C10,50 0,40 0,25 C0,10 15,0 30,0 C40,0 45,5 50,10 C55,5 60,0 70,0 C85,0 100,10 100,25 C100,40 90,50 75,50 Z" />
                </svg>
            </div>
        ))}

        {decorationsState.map(decor => (
            <div key={decor.id} className="absolute" style={{ left: `${decor.x - cameraX}px`, bottom: '60px', transform: `scale(${decor.scale})`, zIndex: 5 }}>
                {decor.type === 'hill' ? (
                   <div className="w-64 h-32 bg-[#00a800] rounded-t-full border-t-4 border-r-4 border-l-4 border-[#006400] opacity-80"></div>
                ) : (
                   <div className="flex items-end">
                       <div className="w-16 h-8 bg-[#00d000] rounded-t-full border-2 border-[#004000]"></div>
                       <div className="w-16 h-12 bg-[#00d000] rounded-t-full border-2 border-[#004000] -ml-4"></div>
                   </div>
                )}
            </div>
        ))}

        {/* Castle */}
        {castleXRef.current !== null && (
            <div className="absolute" style={{ left: `${castleXRef.current - cameraX}px`, bottom: '60px', zIndex: 6 }}>
                <div className="relative w-[200px] h-[180px] bg-gray-400 border-x-4 border-t-4 border-gray-600">
                    <div className="absolute -top-10 left-0 w-10 h-10 bg-gray-500 border-4 border-gray-700"></div>
                    <div className="absolute -top-10 right-0 w-10 h-10 bg-gray-500 border-4 border-gray-700"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-16 bg-black rounded-t-full"></div>
                    <div className="absolute -top-14 left-4 w-1 h-10 bg-black">
                        <div className="w-6 h-4 bg-red-600 border border-black"></div>
                    </div>
                </div>
            </div>
        )}

        <div ref={groundRef} className="absolute bottom-0 w-[300%] h-[60px] bg-[#c84c0c] border-t-4 border-[#000] z-10">
             <div className="w-full h-full opacity-40" style={{ backgroundImage: 'linear-gradient(335deg, rgba(0,0,0,0.3) 23px, transparent 23px), linear-gradient(155deg, rgba(0,0,0,0.3) 23px, transparent 23px)', backgroundSize: '58px 58px', backgroundColor: '#e55b15' }}></div>
             <div className="absolute top-0 w-full h-4 bg-[#00a800] border-b-4 border-[#006400]"></div>
        </div>

        <div ref={playerDivRef} className="absolute z-10 transition-transform origin-bottom" style={{ width: '40px', height: '40px', left: '0px', bottom: '60px' }}>
            <svg viewBox="0 0 16 16" className="w-full h-full drop-shadow-[2px_2px_0_rgba(0,0,0,0.3)] pixel-art" shapeRendering="crispEdges">
                 <rect x="3" y="0" width="10" height="2" fill="#f00" />
                 <rect x="2" y="1" width="12" height="1" fill="#f00" />
                 <rect x="2" y="2" width="9" height="1" fill="#ffdab9" />
                 <rect x="2" y="3" width="10" height="3" fill="#ffdab9" />
                 <rect x="3" y="2" width="1" height="2" fill="#4d2c08" />
                 <rect x="2" y="3" width="1" height="1" fill="#4d2c08" />
                 <rect x="9" y="4" width="4" height="1" fill="#4d2c08" />
                 <rect x="8" y="3" width="1" height="1" fill="#4d2c08" />
                 <rect x="3" y="6" width="7" height="4" fill="#f00" />
                 <rect x="2" y="7" width="3" height="3" fill="#f00" />
                 <rect x="10" y="7" width="3" height="2" fill="#f00" />
                 <path d="M5 9 h3 v4 h-3 z" fill="#0039bd" />
                 <rect x="2" y="10" width="3" height="3" fill="#0039bd" />
                 <rect x="8" y="10" width="3" height="3" fill="#0039bd" />
                 <rect x="4" y="12" width="5" height="1" fill="#0039bd" />
                 <rect x="1" y="12" width="11" height="1" fill="#0039bd" />
                 <rect x="1" y="13" width="4" height="3" fill="#4d2c08" />
                 <rect x="8" y="13" width="4" height="3" fill="#4d2c08" />
            </svg>
        </div>

        {enemiesState.map((enemy) => (
            <div key={enemy.id} className="absolute flex flex-col items-center justify-end"
                style={{
                    left: `${enemy.x - cameraX}px`,
                    bottom: `${enemy.y}px`,
                    width: `${enemy.width}px`,
                    height: `${enemy.height}px`,
                    transform: `scaleX(${enemy.vx > 0 ? -1 : 1})`,
                    zIndex: 20
                }}>
                {enemy.type === 'coin_box' ? (
                    <div className="w-full h-full flex items-center justify-center border-4 shadow-lg text-xl font-bold bg-[#e99c34] border-[#8b4513] text-white relative">
                        <span className="drop-shadow-[2px_2px_0_#000] z-10">{enemy.value}</span>
                    </div>
                ) : (
                    <div className="w-full h-full relative">
                        <div className="absolute top-[20%] left-[10%] w-[80%] h-[60%] bg-[#8b4513] rounded-t-xl rounded-b-md border border-black"></div>
                        <div className="absolute bottom-0 left-[10%] w-[30%] h-[25%] bg-black rounded-full"></div>
                        <div className="absolute bottom-0 right-[10%] w-[30%] h-[25%] bg-black rounded-full"></div>
                    </div>
                )}
            </div>
        ))}

        {effectsState.map((effect) => (
            <div key={effect.id} className="absolute z-30 pointer-events-none"
                style={{ 
                    left: `${effect.x - cameraX}px`, 
                    bottom: `${effect.y}px`, 
                    opacity: effect.opacity, 
                    transform: 'translateX(-50%)',
                    color: effect.color || 'yellow',
                    fontSize: effect.type === 'firework' ? '2rem' : '1.5rem'
                }}>
                {effect.type === 'firework' ? '✦' : '⭐'}
            </div>
        ))}
      </div>

      <div className="absolute bottom-4 left-4 z-40 flex gap-4">
        <div className="flex gap-2">
            <button className="w-16 h-16 bg-white/20 rounded-full border-4 border-white text-white active:bg-white/40 flex items-center justify-center text-3xl"
                onPointerDown={() => keysRef.current.add('ArrowLeft')}
                onPointerUp={() => keysRef.current.delete('ArrowLeft')}> ← </button>
            <button className="w-16 h-16 bg-white/20 rounded-full border-4 border-white text-white active:bg-white/40 flex items-center justify-center text-3xl"
                onPointerDown={() => keysRef.current.add('ArrowRight')}
                onPointerUp={() => keysRef.current.delete('ArrowRight')}> → </button>
        </div>
      </div>

      <div className="absolute bottom-4 right-4 z-40">
        <button className="w-24 h-24 bg-red-600/90 rounded-full border-4 border-white text-white font-black active:bg-red-700 flex items-center justify-center text-xs shadow-2xl"
            onPointerDown={(e) => { e.preventDefault(); handleJump(); }}>
            SALTO
        </button>
      </div>
    </div>
  );
};

export default GameEngine;

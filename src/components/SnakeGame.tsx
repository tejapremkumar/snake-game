import React, { useState, useEffect, useCallback, useRef } from 'react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 }; // Up
const GAME_SPEED = 70;

type Point = { x: number; y: number };

export default function SnakeGame({ onScoreChange }: { onScoreChange: (score: number) => void }) {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);

  const directionRef = useRef(direction);
  const snakeRef = useRef(snake);

  // Keep refs updated for the interval closure
  useEffect(() => { directionRef.current = direction; }, [direction]);
  useEffect(() => { snakeRef.current = snake; }, [snake]);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Check if food is on snake
      const isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const startGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    onScoreChange(0);
    setFood(generateFood(INITIAL_SNAKE));
    setIsGameOver(false);
    setIsPlaying(true);
  };

  const gameOver = () => {
    setIsPlaying(false);
    setIsGameOver(true);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      if (!isPlaying) {
        if (e.key === ' ' && isGameOver) {
          startGame();
        }
        return;
      }

      const currentDir = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isGameOver]);

  useEffect(() => {
    if (!isPlaying) return;

    const moveSnake = () => {
      const currentSnake = [...snakeRef.current];
      const head = { ...currentSnake[0] };
      const currentDir = directionRef.current;

      head.x += currentDir.x;
      head.y += currentDir.y;

      // Wall collision
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        gameOver();
        return;
      }

      // Self collision
      if (currentSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
      }

      currentSnake.unshift(head);

      // Food collision
      if (head.x === food.x && head.y === food.y) {
        const newScore = score + 10;
        setScore(newScore);
        onScoreChange(newScore);
        setFood(generateFood(currentSnake));
      } else {
        currentSnake.pop();
      }

      setSnake(currentSnake);
    };

    const gameLoop = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(gameLoop);
  }, [isPlaying, food, score, onScoreChange, generateFood]);

  return (
    <div className="relative w-full h-full bg-black grid"
      style={{
        gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
        gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
      }}
    >
      {/* Render Grid Cells */}
      {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
        const x = i % GRID_SIZE;
        const y = Math.floor(i / GRID_SIZE);
        
        const snakeIndex = snake.findIndex(segment => segment.x === x && segment.y === y);
        const isSnakeHead = snakeIndex === 0;
        const isSnakeBody = snakeIndex > 0;
        const isFood = food.x === x && food.y === y;
        
        // Calculate trail effect based on position in snake body
        const trailOpacity = isSnakeBody ? Math.max(0.2, 1 - (snakeIndex / snake.length)) : 1;

        return (
          <div
            key={i}
            className={`
              w-full h-full border-[1px] border-[#00FFFF]/20 flex items-center justify-center
              ${isSnakeHead ? 'bg-[#00FFFF] z-10' : ''}
              ${isFood ? 'bg-[#FF00FF] animate-[glitch-anim_0.2s_infinite]' : ''}
            `}
          >
            {isSnakeBody && (
              <div 
                className="w-full h-full bg-[#00FFFF]" 
                style={{ opacity: trailOpacity }} 
              />
            )}
            {isSnakeHead && <div className="w-2 h-2 bg-black"></div>}
          </div>
        );
      })}

      {/* Overlays */}
      {!isPlaying && !isGameOver && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20">
          <div className="border-4 border-[#FF00FF] p-8 bg-black text-center shadow-[8px_8px_0px_#00FFFF]">
            <h2 className="text-5xl text-[#00FFFF] mb-4 glitch-text" data-text="AWAITING_INPUT">AWAITING_INPUT</h2>
            <button
              onClick={startGame}
              className="px-8 py-4 bg-[#FF00FF] text-black text-3xl font-bold hover:bg-[#00FFFF] hover:text-black transition-none cursor-pointer uppercase"
            >
              [ EXECUTE_SEQUENCE ]
            </button>
            <p className="mt-6 text-[#00FFFF] text-xl">CTRL: ARROWS // WASD</p>
          </div>
        </div>
      )}

      {isGameOver && (
        <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20">
          <div className="border-4 border-[#00FFFF] p-8 bg-black text-center shadow-[8px_8px_0px_#FF00FF] screen-tear">
            <h2 className="text-6xl text-[#FF00FF] mb-2 glitch-text" data-text="FATAL_ERROR">FATAL_ERROR</h2>
            <p className="text-3xl text-[#00FFFF] mb-8">DATA_CORRUPTED: {score}</p>
            <button
              onClick={startGame}
              className="px-8 py-4 bg-[#00FFFF] text-black text-3xl font-bold hover:bg-[#FF00FF] hover:text-black transition-none cursor-pointer uppercase"
            >
              [ SYSTEM_REBOOT ]
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

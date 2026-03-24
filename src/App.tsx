/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);

  return (
    <div className="min-h-screen bg-black text-[#00FFFF] flex flex-col font-['VT323'] selection:bg-[#FF00FF] selection:text-black uppercase overflow-hidden">
      <div className="static-noise"></div>
      <div className="scanlines"></div>
      
      {/* Header */}
      <header className="p-4 border-b-4 border-[#FF00FF] flex justify-between items-center z-10 bg-black screen-tear">
        <div className="flex flex-col">
          <h1 
            className="text-4xl font-black tracking-tighter text-[#00FFFF] glitch-text"
            data-text="SYS.SNAKE_PROTOCOL // V.1.0.4"
          >
            SYS.SNAKE_PROTOCOL // V.1.0.4
          </h1>
          <span className="text-[#FF00FF] text-lg">STATUS: ONLINE // AWAITING_INPUT</span>
        </div>
        <div 
          className="text-5xl font-black text-[#FF00FF] glitch-text"
          data-text={`MEM_ALLOC: ${score.toString().padStart(4, '0')}`}
        >
          MEM_ALLOC: {score.toString().padStart(4, '0')}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4 relative z-10">
        <div className="relative w-full max-w-2xl aspect-square bg-black border-4 border-[#00FFFF] shadow-[8px_8px_0px_#FF00FF] flex items-center justify-center screen-tear p-1">
          <SnakeGame onScoreChange={setScore} />
        </div>
      </main>

      {/* Footer / Music Player */}
      <div className="z-10 border-t-4 border-[#00FFFF] bg-black screen-tear">
        <MusicPlayer />
      </div>
    </div>
  );
}

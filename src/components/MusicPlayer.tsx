import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Music } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: "Neon Dreams",
    artist: "AI Synthwave",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?q=80&w=200&h=200&auto=format&fit=crop"
  },
  {
    id: 2,
    title: "Cybernetic Pulse",
    artist: "Neon Grid",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=200&h=200&auto=format&fit=crop"
  },
  {
    id: 3,
    title: "Digital Horizon",
    artist: "The Algorithm",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://images.unsplash.com/photo-1550684376-efcbd6e3f031?q=80&w=200&h=200&auto=format&fit=crop"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => console.error("Audio play failed:", e));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleEnded = () => {
    handleNext();
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const percentage = x / bounds.width;
      audioRef.current.currentTime = percentage * audioRef.current.duration;
      setProgress(percentage * 100);
    }
  };

  return (
    <div className="w-full bg-gray-900/80 border-t border-fuchsia-500/30 backdrop-blur-xl p-4 shadow-[0_-5px_20px_rgba(217,70,239,0.1)] z-20">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />
      
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Track Info */}
        <div className="flex items-center gap-4 w-full md:w-1/3">
          <div className="relative w-14 h-14 rounded-md overflow-hidden border border-fuchsia-500/50 shadow-[0_0_10px_rgba(217,70,239,0.3)]">
            <img 
              src={currentTrack.cover} 
              alt={currentTrack.title} 
              className={`w-full h-full object-cover ${isPlaying ? 'animate-[spin_10s_linear_infinite]' : ''}`}
              style={{ borderRadius: isPlaying ? '50%' : '0', transition: 'border-radius 0.5s ease' }}
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-fuchsia-500/20 mix-blend-overlay"></div>
          </div>
          <div className="flex flex-col">
            <h3 className="text-fuchsia-400 font-bold truncate drop-shadow-[0_0_5px_rgba(217,70,239,0.5)]">
              {currentTrack.title}
            </h3>
            <p className="text-cyan-500/70 text-sm font-mono truncate">
              {currentTrack.artist}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col items-center w-full md:w-1/3 gap-2">
          <div className="flex items-center gap-6">
            <button 
              onClick={handlePrev}
              className="text-cyan-500 hover:text-fuchsia-400 transition-colors hover:drop-shadow-[0_0_8px_rgba(217,70,239,0.8)] cursor-pointer"
            >
              <SkipBack className="w-6 h-6" />
            </button>
            
            <button 
              onClick={togglePlay}
              className="w-12 h-12 flex items-center justify-center bg-cyan-500 text-black rounded-full hover:bg-fuchsia-500 transition-all duration-300 shadow-[0_0_15px_rgba(6,182,212,0.5)] hover:shadow-[0_0_20px_rgba(217,70,239,0.6)] hover:scale-105 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
            </button>
            
            <button 
              onClick={handleNext}
              className="text-cyan-500 hover:text-fuchsia-400 transition-colors hover:drop-shadow-[0_0_8px_rgba(217,70,239,0.8)] cursor-pointer"
            >
              <SkipForward className="w-6 h-6" />
            </button>
          </div>
          
          {/* Progress Bar */}
          <div 
            className="w-full h-1.5 bg-gray-800 rounded-full cursor-pointer overflow-hidden group"
            onClick={handleProgressClick}
          >
            <div 
              className="h-full bg-gradient-to-r from-cyan-500 to-fuchsia-500 relative group-hover:from-cyan-400 group-hover:to-fuchsia-400"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 bg-white rounded-full shadow-[0_0_5px_white] opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
          </div>
        </div>

        {/* Volume & Extras */}
        <div className="hidden md:flex items-center justify-end gap-4 w-full md:w-1/3">
          <button 
            onClick={toggleMute}
            className="text-cyan-500/70 hover:text-cyan-400 transition-colors cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <div className="flex items-center gap-2 text-fuchsia-500/50">
            <Music className="w-4 h-4" />
            <span className="text-xs font-mono tracking-widest uppercase">AI Radio</span>
          </div>
        </div>

      </div>
    </div>
  );
}

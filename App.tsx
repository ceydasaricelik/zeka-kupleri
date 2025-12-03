import React, { useState, useEffect, useRef } from 'react';
import { Screen, Character } from './types';
import { speak, stopSpeaking } from './services/geminiService';
import { resumeAudioContext } from './services/audioUtils';
import { Home } from './components/Home';
import { CharacterMaker } from './components/CharacterMaker';
import { Coloring } from './components/Coloring';
import { DrawingBoard } from './components/DrawingBoard';
import { LogicPuzzle } from './components/LogicPuzzle';
import { MemoryGame } from './components/MemoryGame';
import { PartMatching } from './components/PartMatching';
import { Settings, Volume2, VolumeX, Music } from 'lucide-react';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('HOME');
  const [characters, setCharacters] = useState<Character[]>([]);
  const [isMusicOn, setIsMusicOn] = useState(false);
  const [isSoundOn, setIsSoundOn] = useState(true);
  
  // Royalty-free playful background loop
  const musicRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    musicRef.current = new Audio('https://cdn.pixabay.com/audio/2022/01/18/audio_d0a13f69d2.mp3'); // Happy Day
    musicRef.current.loop = true;
    musicRef.current.volume = 0.15; // Low volume background
    
    return () => {
        if(musicRef.current) {
            musicRef.current.pause();
            musicRef.current = null;
        }
    }
  }, []);

  useEffect(() => {
    if (musicRef.current) {
        if (isMusicOn) {
            musicRef.current.play().catch(e => console.log("Autoplay blocked, waiting for interaction"));
        } else {
            musicRef.current.pause();
        }
    }
  }, [isMusicOn]);

  // Load characters from local storage on mount
  useEffect(() => {
    const savedChars = localStorage.getItem('zk_characters');
    if (savedChars) {
      setCharacters(JSON.parse(savedChars));
    }
    
    // Welcome message
    const timer = setTimeout(() => {
        if(isSoundOn) speak("Merhaba! Zeka Küpleri'ne hoş geldin! Hadi bir oyun seç!", true);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleScreenChange = (screen: Screen) => {
    stopSpeaking(); // Explicitly stop any previous TTS audio or pending requests
    resumeAudioContext(); // Ensure audio context is live on interaction
    setCurrentScreen(screen);
  };

  const handleSaveCharacter = (char: Character) => {
    const updated = [char, ...characters];
    setCharacters(updated);
    localStorage.setItem('zk_characters', JSON.stringify(updated));
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'HOME':
        return <Home onNavigate={handleScreenChange} characters={characters} isSoundOn={isSoundOn} />;
      case 'CHARACTER_MAKER':
        return <CharacterMaker onBack={() => handleScreenChange('HOME')} onSave={handleSaveCharacter} isSoundOn={isSoundOn} />;
      case 'COLORING':
        return <Coloring onBack={() => handleScreenChange('HOME')} isSoundOn={isSoundOn} />;
      case 'DRAWING':
        return <DrawingBoard onBack={() => handleScreenChange('HOME')} isSoundOn={isSoundOn} />;
      case 'PUZZLE':
        return <LogicPuzzle onBack={() => handleScreenChange('HOME')} isSoundOn={isSoundOn} />;
      case 'MEMORY':
        return <MemoryGame onBack={() => handleScreenChange('HOME')} isSoundOn={isSoundOn} />;
      case 'MATCHING':
        return <PartMatching onBack={() => handleScreenChange('HOME')} isSoundOn={isSoundOn} />;
      default:
        return <Home onNavigate={handleScreenChange} characters={characters} isSoundOn={isSoundOn} />;
    }
  };

  return (
    <div className="min-h-screen bg-brand-yellow font-sans overflow-hidden relative selection:bg-transparent">
      {/* Animated Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
         {/* Decorative Shapes */}
         <div className="absolute top-10 left-10 text-9xl text-brand-orange animate-wiggle opacity-20">★</div>
         <div className="absolute bottom-20 right-20 text-9xl text-brand-blue animate-bounce-slow opacity-20">●</div>
         <div className="absolute top-1/2 left-1/4 text-8xl text-brand-pink opacity-20">▲</div>
         
         {/* Animated Mascot Character */}
         <div className="absolute bottom-0 left-10 md:left-32 animate-float opacity-90 hidden md:block">
            <svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g id="mascot">
                    <circle cx="100" cy="100" r="80" fill="#AED581" />
                    <circle cx="70" cy="90" r="10" fill="white" />
                    <circle cx="130" cy="90" r="10" fill="white" />
                    <circle cx="70" cy="90" r="5" fill="black" />
                    <circle cx="130" cy="90" r="5" fill="black" />
                    <path d="M80 130 Q100 150 120 130" stroke="white" strokeWidth="5" strokeLinecap="round" />
                    <circle cx="40" cy="100" r="15" fill="#81C784" />
                    <circle cx="160" cy="100" r="15" fill="#81C784" />
                    <path d="M90 30 L100 5 L110 30" stroke="#AED581" strokeWidth="5" />
                    <circle cx="100" cy="5" r="8" fill="#FFB74D" />
                </g>
            </svg>
         </div>
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 w-full h-full max-w-6xl mx-auto p-4 flex flex-col min-h-screen">
        
        {/* Header */}
        <header className="flex justify-between items-center mb-4">
           {currentScreen === 'HOME' ? (
             <h1 className="text-4xl md:text-5xl font-extrabold text-brand-purple drop-shadow-white tracking-wider flex items-center gap-3">
               <span>Zeka Küpleri</span>
             </h1>
           ) : (
             <div /> // Spacer
           )}

           <div className="flex gap-3">
              <button 
                onClick={() => setIsSoundOn(!isSoundOn)}
                className="p-3 bg-white rounded-full shadow-lg border-2 border-brand-blue active:scale-95 transition-transform"
              >
                {isSoundOn ? <Volume2 className="text-brand-blue" /> : <VolumeX className="text-gray-400" />}
              </button>
              
              <button 
                onClick={() => setIsMusicOn(!isMusicOn)}
                className={`p-3 rounded-full shadow-lg border-2 active:scale-95 transition-transform ${isMusicOn ? 'bg-brand-green border-brand-green text-white' : 'bg-white border-brand-green text-brand-green'}`}
              >
                <Music />
              </button>
           </div>
        </header>

        {renderScreen()}

      </div>
    </div>
  );
}
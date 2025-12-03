import React, { useState, useEffect } from 'react';
import { speak } from '../services/geminiService';
import { ArrowLeft, CheckCircle, XCircle, Star, RefreshCw, Calculator, Shapes, Search } from 'lucide-react';

interface Props {
  onBack: () => void;
  isSoundOn: boolean;
}

type PuzzleType = 'PATTERN' | 'MATH' | 'CIPHER';

interface Puzzle {
    id: string;
    type: PuzzleType;
    level: 1 | 2 | 3;
    // For Math/Cipher: Legend showing what symbols mean
    legend?: { icon: string, value: string | number | React.ReactNode }[]; 
    // For Pattern: The sequence displayed
    sequence?: string[]; 
    // The main question display (can be equation or text)
    questionDisplay?: React.ReactNode;
    options: string[];
    answer: string;
    voiceInstruction: string;
}

const PUZZLE_DATA: Puzzle[] = [
    // --- LEVEL 1 (EASY - Patterns & Simple Counting) ---
    {
        id: 'l1_p1', type: 'PATTERN', level: 1,
        sequence: ['🍎', '🍌', '🍎', '🍌', '❓'],
        options: ['🍎', '🍌', '🍇'],
        answer: '🍎',
        voiceInstruction: 'Sıradaki meyve hangisi? Deseni tamamla.'
    },
    {
        id: 'l1_m1', type: 'MATH', level: 1,
        legend: [{ icon: '⭐', value: 1 }],
        questionDisplay: <span className="flex gap-2 items-center">⭐ + ⭐ = ❓</span>,
        options: ['1', '2', '3'],
        answer: '2',
        voiceInstruction: 'Yıldız bir demek. İki yıldız kaç eder?'
    },
    {
        id: 'l1_p2', type: 'PATTERN', level: 1,
        sequence: ['🔺', '🔵', '🔺', '🔵', '❓'],
        options: ['🔺', '🔵', '🟩'],
        answer: '🔺',
        voiceInstruction: 'Kırmızı üçgen, mavi daire. Sırada ne var?'
    },

    // --- LEVEL 2 (MEDIUM - Ciphers & Simple Logic) ---
    {
        id: 'l2_c1', type: 'CIPHER', level: 2,
        legend: [{ icon: '🟦', value: 'A' }, { icon: '🟧', value: 'B' }],
        questionDisplay: <span className="flex gap-2 items-center">🟦 🟧 🟦 = ❓</span>,
        options: ['ABA', 'BAB', 'AAA'],
        answer: 'ABA',
        voiceInstruction: 'Mavi kare A, turuncu kare B. Şifreyi çöz!'
    },
    {
        id: 'l2_m1', type: 'MATH', level: 2,
        legend: [{ icon: '🎈', value: 2 }, { icon: '🍬', value: 1 }],
        questionDisplay: <span className="flex gap-2 items-center">🎈 + 🍬 = ❓</span>,
        options: ['2', '3', '4'],
        answer: '3',
        voiceInstruction: 'Balon iki, şeker bir. Toplamı kaç?'
    },
    {
        id: 'l2_p1', type: 'PATTERN', level: 2,
        sequence: ['☀️', '☁️', '🌧️', '☀️', '☁️', '❓'],
        options: ['☀️', '☁️', '🌧️'],
        answer: '🌧️',
        voiceInstruction: 'Güneş, bulut, yağmur. Sırada hangisi var?'
    },

    // --- LEVEL 3 (HARD - Complex Logic & Math) ---
    {
        id: 'l3_m1', type: 'MATH', level: 3,
        legend: [{ icon: '💎', value: 3 }, { icon: '🪙', value: 2 }],
        questionDisplay: <span className="flex gap-2 items-center">💎 + 🪙 = ❓</span>,
        options: ['4', '5', '6'],
        answer: '5',
        voiceInstruction: 'Elmas üç, para iki. Topla bakalım!'
    },
    {
        id: 'l3_p1', type: 'PATTERN', level: 3,
        sequence: ['🔴', '🔵', '🔵', '🔴', '🔵', '❓'],
        options: ['🔴', '🔵', '🟢'],
        answer: '🔵',
        voiceInstruction: 'Dikkatli bak! Kırmızı, iki mavi... Sırada ne var?'
    },
    {
        id: 'l3_c1', type: 'CIPHER', level: 3,
        legend: [{ icon: '🐱', value: 'Mi' }, { icon: '🐶', value: 'Hav' }],
        questionDisplay: <span className="flex gap-2 items-center">🐶 + 🐱 = ❓</span>,
        options: ['HavMi', 'MiHav', 'HavHav'],
        answer: 'HavMi',
        voiceInstruction: 'Köpek Hav der, kedi Mi der. Yan yana ne derler?'
    }
];

const PRAISE_WORDS = ["Bravo!", "Süpersin!", "Tam oldu!", "Harika!", "Zekisin!"];

export const LogicPuzzle: React.FC<Props> = ({ onBack, isSoundOn }) => {
    const [currentLevel, setCurrentLevel] = useState(1);
    const [levelPuzzles, setLevelPuzzles] = useState<Puzzle[]>([]);
    const [puzzleIdx, setPuzzleIdx] = useState(0);
    const [isGameComplete, setIsGameComplete] = useState(false);
    const [feedback, setFeedback] = useState<'NONE' | 'CORRECT' | 'WRONG'>('NONE');

    // Initialize Level
    useEffect(() => {
        loadLevel(1);
    }, []);

    const loadLevel = (lvl: number) => {
        const puzzles = PUZZLE_DATA.filter(p => p.level === lvl);
        setLevelPuzzles(puzzles);
        setPuzzleIdx(0);
        setCurrentLevel(lvl);
        
        // Play intro for level
        if (isSoundOn) {
            setTimeout(() => {
                speak(puzzles[0].voiceInstruction, true);
            }, 500);
        }
    };

    const handleAnswer = (selected: string) => {
        if (feedback !== 'NONE') return;

        const currentPuzzle = levelPuzzles[puzzleIdx];
        
        if (selected === currentPuzzle.answer) {
            // Correct
            setFeedback('CORRECT');
            const praise = PRAISE_WORDS[Math.floor(Math.random() * PRAISE_WORDS.length)];
            if(isSoundOn) speak(praise, true);

            setTimeout(() => {
                setFeedback('NONE');
                if (puzzleIdx + 1 < levelPuzzles.length) {
                    // Next Puzzle in Level
                    setPuzzleIdx(prev => prev + 1);
                    if(isSoundOn) speak(levelPuzzles[puzzleIdx + 1].voiceInstruction, true);
                } else {
                    // Level Complete
                    if (currentLevel < 3) {
                        loadLevel(currentLevel + 1);
                    } else {
                        setIsGameComplete(true);
                        if(isSoundOn) speak("İnanılmaz! Bütün şifreleri çözdün! Tebrikler!", true);
                    }
                }
            }, 1500);
        } else {
            // Wrong
            setFeedback('WRONG');
            if(isSoundOn) speak("Tekrar dene, bulabilirsin!", true);
            setTimeout(() => setFeedback('NONE'), 1000);
        }
    };

    const restartGame = () => {
        setIsGameComplete(false);
        loadLevel(1);
    };

    if (isGameComplete) {
        return (
            <div className="flex flex-col h-full items-center justify-center gap-6 animate-in zoom-in duration-500">
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    {[...Array(20)].map((_, i) => (
                        <div key={i} className="absolute text-4xl animate-bounce-slow" 
                             style={{
                                 left: `${Math.random() * 100}%`,
                                 top: `${Math.random() * 100}%`,
                                 animationDelay: `${Math.random() * 2}s`
                             }}>
                            🧩
                        </div>
                    ))}
                </div>

                <Star size={120} className="text-brand-blue fill-brand-blue drop-shadow-2xl animate-spin-slow" />
                <h2 className="text-4xl font-bold text-brand-purple text-center">Şifre Uzmanı!</h2>
                <p className="text-xl text-brand-blue font-bold">Hepsini çözdün!</p>
                
                <div className="flex gap-4 mt-8">
                    <button onClick={onBack} className="p-4 bg-white rounded-full shadow-xl border-4 border-brand-purple text-brand-purple font-bold">
                        <ArrowLeft size={32} />
                    </button>
                    <button onClick={restartGame} className="p-4 bg-brand-green rounded-full shadow-xl border-4 border-green-600 text-white font-bold animate-bounce">
                        <RefreshCw size={32} />
                    </button>
                </div>
            </div>
        );
    }

    if (levelPuzzles.length === 0) return null;
    const puzzle = levelPuzzles[puzzleIdx];

    return (
        <div className="flex flex-col h-full items-center gap-4 relative">
            {/* Header */}
            <div className="w-full flex justify-between items-center z-10">
                <button onClick={onBack} className="p-3 bg-white rounded-full shadow border-2 border-brand-blue text-brand-blue">
                    <ArrowLeft size={24} />
                </button>
                <div className="flex items-center gap-2 px-4 py-2 bg-white/50 rounded-full border-2 border-white">
                    <span className="font-bold text-brand-blue">Seviye {currentLevel}</span>
                    <div className="w-1 h-4 bg-brand-blue/30"></div>
                    <span className="font-bold text-brand-blue">Soru {puzzleIdx + 1}/{levelPuzzles.length}</span>
                </div>
                <div className="w-12"></div>
            </div>

            {/* Main Content Card */}
            <div className="flex-1 w-full max-w-2xl bg-white rounded-3xl shadow-xl border-4 border-brand-blue flex flex-col items-center p-6 relative overflow-hidden transition-all duration-300">
                
                {/* Visual Feedback Overlay */}
                {feedback === 'CORRECT' && (
                    <div className="absolute inset-0 bg-green-100/90 z-20 flex items-center justify-center animate-in fade-in zoom-in duration-300">
                        <CheckCircle size={100} className="text-green-500 animate-bounce" />
                    </div>
                )}
                {feedback === 'WRONG' && (
                    <div className="absolute inset-0 bg-red-100/90 z-20 flex items-center justify-center animate-in fade-in zoom-in duration-300">
                        <XCircle size={100} className="text-red-500 animate-pulse" />
                    </div>
                )}

                {/* Legend Area (If Exists) */}
                {puzzle.legend && (
                    <div className="w-full mb-6 p-4 bg-brand-blue/10 rounded-2xl border-2 border-brand-blue/30 flex justify-center gap-8 flex-wrap">
                        {puzzle.legend.map((item, idx) => (
                            <div key={idx} className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl shadow-sm animate-in slide-in-from-top duration-500" style={{animationDelay: `${idx*100}ms`}}>
                                <span className="text-4xl">{item.icon}</span>
                                <span className="text-2xl font-bold text-gray-400">=</span>
                                <span className="text-3xl font-extrabold text-brand-blue">{item.value}</span>
                            </div>
                        ))}
                    </div>
                )}

                {/* Question Area */}
                <div className="flex-1 flex flex-col items-center justify-center w-full my-4">
                    {/* Pattern Display */}
                    {puzzle.type === 'PATTERN' && puzzle.sequence && (
                        <div className="flex gap-2 md:gap-4 items-center justify-center flex-wrap">
                            {puzzle.sequence.map((item, idx) => (
                                <div key={idx} className={`text-5xl md:text-7xl transition-all ${item === '❓' ? 'animate-pulse scale-110' : ''}`}>
                                    {item}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Math/Cipher Equation Display */}
                    {(puzzle.type === 'MATH' || puzzle.type === 'CIPHER') && puzzle.questionDisplay && (
                        <div className="text-5xl md:text-7xl font-extrabold text-gray-700 bg-gray-50 px-8 py-6 rounded-2xl shadow-inner border-2 border-gray-100">
                            {puzzle.questionDisplay}
                        </div>
                    )}
                </div>

                {/* Answer Options */}
                <div className="w-full grid grid-cols-3 gap-4 mt-auto">
                    {puzzle.options.map((opt, idx) => (
                        <button 
                            key={idx}
                            onClick={() => handleAnswer(opt)}
                            className="h-20 md:h-24 bg-brand-blue rounded-2xl text-3xl md:text-4xl font-bold text-white shadow-lg border-b-8 border-blue-700 active:border-b-0 active:translate-y-2 hover:bg-blue-400 transition-all flex items-center justify-center"
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            </div>
            
            {/* Decoration Icons */}
            <div className="absolute top-1/2 -left-4 text-brand-blue/20 -rotate-12 pointer-events-none">
                <Shapes size={100} />
            </div>
            <div className="absolute bottom-20 -right-4 text-brand-blue/20 rotate-12 pointer-events-none">
                <Search size={100} />
            </div>
        </div>
    );
};

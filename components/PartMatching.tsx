import React, { useState, useEffect } from 'react';
import { speak } from '../services/geminiService';
import { ArrowLeft, Star, RefreshCw } from 'lucide-react';

interface Props {
    onBack: () => void;
    isSoundOn: boolean;
}

// --- DATA: 50+ Object-Part Pairs ---
// Categories: Vehicles, Clothes, Music, Nature, Home, Food, Toys
const ALL_PAIRS = [
    // Araçlar
    { id: 'car', whole: '🚗', part: '🛞', name: 'Araba', correctMsg: 'Arabanın tekerleği olur!' },
    { id: 'bike', whole: '🚲', part: '⚙️', name: 'Bisiklet', correctMsg: 'Pedallar bisikleti hareket ettirir!' },
    { id: 'plane', whole: '✈️', part: '🪽', name: 'Uçak', correctMsg: 'Uçak kanatlarıyla uçar!' }, // Wing emoji or substitute
    { id: 'bus', whole: '🚌', part: '🪟', name: 'Otobüs', correctMsg: 'Otobüsün camları vardır.' },
    { id: 'train', whole: '🚂', part: '🛤️', name: 'Tren', correctMsg: 'Tren raylarda gider.' },
    { id: 'police', whole: '🚓', part: '🚨', name: 'Polis Arabası', correctMsg: 'Sirenler çalar!' },
    { id: 'rocket', whole: '🚀', part: '🔥', name: 'Roket', correctMsg: 'Roket ateşle uçar!' },
    { id: 'boat', whole: '⛵', part: '🌬️', name: 'Yelkenli', correctMsg: 'Rüzgar yelkeni şişirir.' },

    // Giysi & Aksesuar
    { id: 'shoe', whole: '👟', part: '➰', name: 'Ayakkabı', correctMsg: 'Ayakkabı bağcığı!' },
    { id: 'glasses', whole: '👓', part: '⚪', name: 'Gözlük', correctMsg: 'Gözlük camı!' },
    { id: 'shirt', whole: '👔', part: '🔘', name: 'Gömlek', correctMsg: 'Düğmeleri ilikleyelim.' },
    { id: 'hat', whole: '👒', part: '🎀', name: 'Şapka', correctMsg: 'Şapkanın süsü.' },
    { id: 'glove', whole: '🧤', part: '🖐️', name: 'Eldiven', correctMsg: 'Eldiven ele takılır.' },
    { id: 'crown', whole: '👑', part: '💎', name: 'Taç', correctMsg: 'Taçta elmaslar parlar.' },

    // Müzik
    { id: 'guitar', whole: '🎸', part: '🎵', name: 'Gitar', correctMsg: 'Gitar müzik yapar.' },
    { id: 'drum', whole: '🥁', part: '🥢', name: 'Davul', correctMsg: 'Bagetle davul çalınır.' },
    { id: 'piano', whole: '🎹', part: '🎹', name: 'Piyano', correctMsg: 'Tuşlara basınca ses çıkar.' }, // Using key emoji
    { id: 'mic', whole: '🎤', part: '🗣️', name: 'Mikrofon', correctMsg: 'Mikrofon sesi iletir.' },
    
    // Doğa
    { id: 'tree', whole: '🌳', part: '🌿', name: 'Ağaç', correctMsg: 'Ağacın yaprakları vardır.' },
    { id: 'flower', whole: '🌻', part: '🍃', name: 'Çiçek', correctMsg: 'Çiçeğin yaprağı.' },
    { id: 'sun', whole: '☀️', part: '✨', name: 'Güneş', correctMsg: 'Güneş ışınları!' },
    { id: 'rain', whole: '☁️', part: '💧', name: 'Yağmur', correctMsg: 'Buluttan yağmur damlar.' },
    { id: 'snow', whole: '☃️', part: '❄️', name: 'Kardan Adam', correctMsg: 'Kardan adam kardan yapılır.' },
    { id: 'night', whole: '🌙', part: '⭐', name: 'Gece', correctMsg: 'Gece yıldızlar çıkar.' },
    { id: 'nest', whole: '🪹', part: '🥚', name: 'Yuva', correctMsg: 'Yuvada yumurta olur.' },

    // Ev
    { id: 'lamp', whole: '💡', part: '🔌', name: 'Lamba', correctMsg: 'Fişi takınca çalışır.' },
    { id: 'key', whole: '🔑', part: '🚪', name: 'Anahtar', correctMsg: 'Anahtar kapıyı açar.' },
    { id: 'bed', whole: '🛏️', part: '💤', name: 'Yatak', correctMsg: 'Yatakta uyuruz.' },
    { id: 'bath', whole: '🛁', part: '🧼', name: 'Küvet', correctMsg: 'Banyoda sabun kullanırız.' },
    { id: 'present', whole: '🎁', part: '🎀', name: 'Hediye', correctMsg: 'Hediye paketi süslü.' },
    { id: 'letter', whole: '✉️', part: '📮', name: 'Mektup', correctMsg: 'Mektubu kutuya atarız.' },

    // Yiyecek
    { id: 'pizza', whole: '🍕', part: '🧀', name: 'Pizza', correctMsg: 'Peynirli pizza!' },
    { id: 'burger', whole: '🍔', part: '🥩', name: 'Burger', correctMsg: 'İçinde köfte var.' },
    { id: 'fries', whole: '🍟', part: '🥔', name: 'Patates', correctMsg: 'Kızartma patatesten yapılır.' },
    { id: 'egg', whole: '🍳', part: '🥚', name: 'Yumurta', correctMsg: 'Tavada yumurta.' },
    { id: 'honey', whole: '🍯', part: '🐝', name: 'Bal', correctMsg: 'Arılar bal yapar.' },
    { id: 'milk', whole: '🥛', part: '🐄', name: 'Süt', correctMsg: 'İnek bize süt verir.' },
    { id: 'birthday', whole: '🎂', part: '🕯️', name: 'Pasta', correctMsg: 'Pastanın mumu.' },

    // Oyuncak / Spor
    { id: 'soccer', whole: '🥅', part: '⚽', name: 'Futbol', correctMsg: 'Kaleye gol at!' },
    { id: 'basket', whole: '🏀', part: '🗑️', name: 'Basketbol', correctMsg: 'Topu potaya at.' },
    { id: 'tennis', whole: '🎾', part: '🏸', name: 'Tenis', correctMsg: 'Raketle vur.' },
    { id: 'puzzle', whole: '🧩', part: '🧩', name: 'Yapboz', correctMsg: 'Parçayı yerine koy.' },
    { id: 'paint', whole: '🎨', part: '🖌️', name: 'Boya', correctMsg: 'Fırça ile boya.' },
];

const WRONG_ANSWERS_POOL = [
    '👠', '🔨', '🎈', '🌵', '🚗', '🍉', '⏰', '📱', '✂️', '📎', 
    '🧸', '🔑', '🍌', '🍦', '🍩', '🥕', '⚓', '🗿', '🧨', '🧿'
];

const PRAISE_WORDS = ["Harika!", "Aferin sana!", "Süpersin!", "Tam oldu!", "Doğru bildin!", "Bravo!"];

export const PartMatching: React.FC<Props> = ({ onBack, isSoundOn }) => {
    const [queue, setQueue] = useState<typeof ALL_PAIRS>([]);
    const [currentIdx, setCurrentIdx] = useState(0);
    const [options, setOptions] = useState<string[]>([]);
    const [isCompleted, setIsCompleted] = useState(false);
    const [animatingId, setAnimatingId] = useState<string | null>(null); // For fly animation
    const [shakeId, setShakeId] = useState<string | null>(null); // For wrong shake

    // Initialize Game Session (Pick 10 random questions)
    useEffect(() => {
        startNewGame();
    }, []);

    const startNewGame = () => {
        const shuffled = [...ALL_PAIRS].sort(() => Math.random() - 0.5).slice(0, 10);
        setQueue(shuffled);
        setCurrentIdx(0);
        setIsCompleted(false);
        prepareOptions(shuffled[0]);
        if(isSoundOn) speak("Hangi parça bu eşyaya ait? Doğrusunu bul!", true);
    };

    // Prepare options based on difficulty logic
    // We shuffle 1 correct + 2 or 3 distractors
    const prepareOptions = (question: typeof ALL_PAIRS[0]) => {
        if (!question) return;
        
        // Pick distractors that are NOT the current answer
        // To make it smarter, we could pick from similar categories, but random is fine for this age
        const distractors = WRONG_ANSWERS_POOL
            .sort(() => Math.random() - 0.5)
            .slice(0, 3); // 3 distractors + 1 correct = 4 options

        const allOpts = [question.part, ...distractors].sort(() => Math.random() - 0.5);
        setOptions(allOpts);
    };

    const handleOptionClick = (selectedPart: string) => {
        if (animatingId) return; // Block input during animation

        const currentQ = queue[currentIdx];

        if (selectedPart === currentQ.part) {
            // CORRECT
            setAnimatingId(selectedPart);
            
            // Random praise + specific fact
            const praise = PRAISE_WORDS[Math.floor(Math.random() * PRAISE_WORDS.length)];
            if(isSoundOn) speak(`${praise} ${currentQ.correctMsg}`, true);

            // Wait for animation then next
            setTimeout(() => {
                if (currentIdx + 1 < queue.length) {
                    setAnimatingId(null);
                    setCurrentIdx(prev => prev + 1);
                    prepareOptions(queue[currentIdx + 1]);
                } else {
                    handleGameComplete();
                }
            }, 2000);

        } else {
            // WRONG
            setShakeId(selectedPart);
            if(isSoundOn) speak("Bu değil, tekrar dene!", true);
            setTimeout(() => setShakeId(null), 500);
        }
    };

    const handleGameComplete = () => {
        setIsCompleted(true);
        if(isSoundOn) speak("Harikasın! Bütün parçaları yerleştirdin. Hepsini tamamladın!", true);
    };

    // Current Question Data
    const q = queue[currentIdx];

    if (isCompleted) {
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
                            ✨
                        </div>
                    ))}
                    {[...Array(10)].map((_, i) => (
                        <div key={i} className="absolute text-3xl animate-pulse" 
                             style={{
                                 left: `${Math.random() * 100}%`,
                                 top: `${Math.random() * 100}%`,
                                 animationDelay: `${Math.random() * 2}s`
                             }}>
                            🎉
                        </div>
                    ))}
                </div>

                <Star size={120} className="text-brand-yellow fill-brand-yellow drop-shadow-2xl animate-spin-slow" />
                <h2 className="text-4xl font-bold text-brand-purple text-center">Hepsini<br/>Tamamladın!</h2>
                
                <div className="flex gap-4 mt-8">
                    <button onClick={onBack} className="p-4 bg-white rounded-full shadow-xl border-4 border-brand-purple text-brand-purple font-bold">
                        <ArrowLeft size={32} />
                    </button>
                    <button onClick={startNewGame} className="p-4 bg-brand-green rounded-full shadow-xl border-4 border-green-600 text-white font-bold animate-bounce">
                        <RefreshCw size={32} />
                    </button>
                </div>
            </div>
        );
    }

    if (!q) return null;

    return (
        <div className="flex flex-col h-full relative overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center mb-4 z-10">
                <button onClick={onBack} className="p-3 bg-white rounded-full shadow border-2 border-yellow-500 text-yellow-600">
                    <ArrowLeft size={24} />
                </button>
                <div className="flex flex-col items-center">
                    <h2 className="text-2xl font-bold text-yellow-600">Parça Bul</h2>
                    <div className="flex gap-1 mt-1">
                        {queue.map((_, i) => (
                            <div key={i} className={`w-2 h-2 rounded-full ${i < currentIdx ? 'bg-green-500' : i === currentIdx ? 'bg-yellow-500 animate-pulse' : 'bg-gray-300'}`} />
                        ))}
                    </div>
                </div>
                <div className="w-12"></div>
            </div>

            {/* Main Game Area */}
            <div className="flex-1 flex flex-col items-center justify-between py-4">
                
                {/* TOP: Main Object (Whole) */}
                <div className="flex-1 w-full flex items-center justify-center relative">
                    <div className="w-56 h-56 md:w-64 md:h-64 bg-white rounded-full border-8 border-yellow-200 shadow-2xl flex items-center justify-center relative transition-transform duration-500">
                        {/* Main Emoji */}
                        <div className="text-8xl md:text-9xl drop-shadow-md z-10">
                            {q.whole}
                        </div>
                        
                        {/* Flying Part Animation Target */}
                        {animatingId && (
                            <div className="absolute z-20 text-6xl md:text-7xl animate-in zoom-in slide-in-from-bottom-10 fade-in duration-700 top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white/80 rounded-full p-2 shadow-lg">
                                {q.part}
                            </div>
                        )}
                        
                        {/* Idle Hint Text */}
                        {!animatingId && (
                            <div className="absolute -bottom-12 bg-yellow-100 px-4 py-1 rounded-full text-yellow-800 font-bold shadow-sm">
                                {q.name}
                            </div>
                        )}
                    </div>
                </div>

                {/* BOTTOM: Options Grid */}
                <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-4 px-4 pb-6">
                    {options.map((opt, i) => (
                        <button 
                            key={i}
                            onClick={() => handleOptionClick(opt)}
                            disabled={!!animatingId}
                            className={`
                                h-24 md:h-32 rounded-2xl text-5xl md:text-6xl shadow-lg border-b-8 active:border-b-0 active:translate-y-2 transition-all flex items-center justify-center bg-white
                                ${opt === q.part && animatingId ? 'opacity-0 scale-150' : 'opacity-100'} 
                                ${shakeId === opt ? 'bg-red-100 border-red-300 animate-wiggle' : 'border-gray-200 hover:scale-105'}
                            `}
                        >
                            {opt}
                        </button>
                    ))}
                </div>

            </div>
        </div>
    );
};
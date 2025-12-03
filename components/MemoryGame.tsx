import React, { useState, useEffect } from 'react';
import { MemoryCard } from '../types';
import { speak } from '../services/geminiService';
import { ArrowLeft, RefreshCw, Star } from 'lucide-react';

interface Props {
    onBack: () => void;
    isSoundOn: boolean;
}

const EMOJIS = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼'];

const LEVELS = [
    { level: 1, pairs: 2, cols: 2, name: 'Kolay' }, // 2x2 = 4 cards
    { level: 2, pairs: 3, cols: 3, name: 'Orta' },  // 2x3 = 6 cards
    { level: 3, pairs: 4, cols: 4, name: 'Zor' }    // 2x4 = 8 cards
];

export const MemoryGame: React.FC<Props> = ({ onBack, isSoundOn }) => {
    const [currentLevelIdx, setCurrentLevelIdx] = useState(0);
    const [cards, setCards] = useState<MemoryCard[]>([]);
    const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
    const [isLocked, setIsLocked] = useState(false);
    const [isLevelComplete, setIsLevelComplete] = useState(false);

    useEffect(() => {
        startLevel(0);
    }, []);

    const startLevel = (levelIdx: number) => {
        const levelConfig = LEVELS[levelIdx];
        const gameEmojis = [...EMOJIS.slice(0, levelConfig.pairs)];
        const deck = [...gameEmojis, ...gameEmojis]
            .sort(() => Math.random() - 0.5)
            .map((emoji, idx) => ({
                id: idx,
                content: emoji,
                isFlipped: false,
                isMatched: false
            }));
        
        setCards(deck);
        setFlippedIndices([]);
        setIsLocked(false);
        setIsLevelComplete(false);
        setCurrentLevelIdx(levelIdx);

        if(isSoundOn) {
            if(levelIdx === 0) speak("Aynı resimleri eşleştirme zamanı! Hadi başlayalım.", true);
            else speak(`Harika! Şimdi ${levelConfig.name} seviye.`, true);
        }
    };

    const handleCardClick = (idx: number) => {
        if (isLocked || cards[idx].isFlipped || cards[idx].isMatched) return;

        const newCards = [...cards];
        newCards[idx].isFlipped = true;
        setCards(newCards);

        const newFlipped = [...flippedIndices, idx];
        setFlippedIndices(newFlipped);

        if (newFlipped.length === 2) {
            setIsLocked(true);
            checkForMatch(newFlipped[0], newFlipped[1]);
        }
    };

    const checkForMatch = (idx1: number, idx2: number) => {
        const match = cards[idx1].content === cards[idx2].content;

        if (match) {
            // Correct match
            const newCards = [...cards];
            newCards[idx1].isMatched = true;
            newCards[idx2].isMatched = true;
            setCards(newCards);
            setFlippedIndices([]);
            setIsLocked(false);
            
            if (isSoundOn) speak("Harika! Eşleşti!", true);

            if (newCards.every(c => c.isMatched)) {
                handleLevelComplete();
            }
        } else {
            // No match
            if (isSoundOn) speak("Olmadı, tekrar dene.", true);
            setTimeout(() => {
                const newCards = [...cards];
                newCards[idx1].isFlipped = false;
                newCards[idx2].isFlipped = false;
                setCards(newCards);
                setFlippedIndices([]);
                setIsLocked(false);
            }, 1200);
        }
    };

    const handleLevelComplete = () => {
        setIsLevelComplete(true);
        if (currentLevelIdx < LEVELS.length - 1) {
            setTimeout(() => {
                if(isSoundOn) speak("Tebrikler! Seviye bitti. Sıradakine geçelim!", true);
                setTimeout(() => {
                    startLevel(currentLevelIdx + 1);
                }, 3000);
            }, 500);
        } else {
            if(isSoundOn) speak("İnanılmaz! Bütün oyunları bitirdin! Tebrikler!", true);
        }
    };

    const restartGame = () => {
        startLevel(0);
    };

    // Determine grid columns class dynamically
    const gridColsClass = 
        LEVELS[currentLevelIdx].cols === 2 ? 'grid-cols-2' : 
        LEVELS[currentLevelIdx].cols === 3 ? 'grid-cols-3' : 
        'grid-cols-4';

    return (
        <div className="flex flex-col h-full items-center gap-4">
             <div className="w-full flex justify-between items-center">
                <button onClick={onBack} className="p-3 bg-white rounded-full shadow border-2 border-brand-green text-brand-green">
                    <ArrowLeft size={24} />
                </button>
                <h2 className="text-2xl font-bold text-brand-green">Hafıza {currentLevelIdx + 1}/{LEVELS.length}</h2>
                <button onClick={restartGame} className="p-3 bg-white rounded-full shadow border-2 border-brand-green text-brand-green">
                    <RefreshCw size={24} />
                </button>
            </div>

            {isLevelComplete && currentLevelIdx === LEVELS.length - 1 ? (
                <div className="flex flex-col items-center justify-center flex-1 animate-bounce-slow">
                    <Star size={120} className="text-yellow-400 fill-current drop-shadow-lg" />
                    <h3 className="text-3xl font-bold text-brand-green mt-4">Oyun Bitti!</h3>
                </div>
            ) : (
                <div className={`grid ${gridColsClass} gap-3 w-full max-w-lg mt-8 transition-all duration-500`}>
                    {cards.map((card, idx) => (
                        <button
                            key={card.id}
                            onClick={() => handleCardClick(idx)}
                            className={`aspect-square rounded-xl text-5xl md:text-6xl flex items-center justify-center shadow-md transition-all duration-500 transform ${card.isFlipped || card.isMatched ? 'bg-white rotate-0' : 'bg-brand-green rotate-y-180'} active:scale-95`}
                            style={{ perspective: '1000px' }}
                        >
                            <div className={card.isFlipped || card.isMatched ? 'block' : 'hidden'}>
                                {card.content}
                            </div>
                            <div className={!(card.isFlipped || card.isMatched) ? 'block' : 'hidden'}>
                                ❓
                            </div>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};
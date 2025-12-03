import React, { useEffect } from 'react';
import { Screen, Character } from '../types';
import { speak } from '../services/geminiService';
import { Palette, PenTool, Brain, Grid, Puzzle, UserPlus, Star } from 'lucide-react';

interface HomeProps {
  onNavigate: (screen: Screen) => void;
  characters: Character[];
  isSoundOn: boolean;
}

const MenuButton = ({ 
  icon: Icon, 
  label, 
  color, 
  onClick,
  delay 
}: { 
  icon: any, 
  label: string, 
  color: string, 
  onClick: () => void,
  delay: number
}) => (
  <button
    onClick={onClick}
    className={`${color} w-full h-32 md:h-40 rounded-3xl shadow-xl border-b-8 border-black/20 active:border-b-0 active:translate-y-2 transition-all flex flex-col items-center justify-center gap-2 group`}
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className="bg-white/30 p-3 rounded-full group-hover:scale-110 transition-transform">
      <Icon size={40} className="text-white drop-shadow-sm" />
    </div>
    <span className="text-xl md:text-2xl font-bold text-white drop-shadow-md">{label}</span>
  </button>
);

export const Home: React.FC<HomeProps> = ({ onNavigate, characters, isSoundOn }) => {
  
  useEffect(() => {
    // Only speak on mount if sound is on
    // Handled in App.tsx for initial load, handled here for return to home? 
    // To avoid double speak, we skip auto-speak here or check a "visited" ref.
  }, []);

  const handleNav = (screen: Screen, text: string) => {
    if(isSoundOn) speak(text, true);
    onNavigate(screen);
  };

  return (
    <div className="flex flex-col flex-1 h-full gap-6">
      
      {/* Menu Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 flex-1 place-content-center">
        <MenuButton 
          icon={UserPlus} 
          label="Karakter Yap" 
          color="bg-brand-purple" 
          delay={0}
          onClick={() => handleNav('CHARACTER_MAKER', "Hadi birlikte yeni bir kahraman yaratalım!")} 
        />
        <MenuButton 
          icon={Palette} 
          label="Boyama" 
          color="bg-brand-pink" 
          delay={100}
          onClick={() => handleNav('COLORING', "Bir resim seç ve boyamaya başla!")} 
        />
        <MenuButton 
          icon={PenTool} 
          label="Resim Çiz" 
          color="bg-brand-orange" 
          delay={200}
          onClick={() => handleNav('DRAWING', "Burası serbest çizim alanı. İstediğini çizebilirsin!")} 
        />
        <MenuButton 
          icon={Brain} 
          label="Şifre Çöz" 
          color="bg-brand-blue" 
          delay={300}
          onClick={() => handleNav('PUZZLE', "Her şekil bir şey saklıyor. Bakalım şifreyi çözebilecek misin?")} 
        />
        <MenuButton 
          icon={Grid} 
          label="Hafıza" 
          color="bg-brand-green" 
          delay={400}
          onClick={() => handleNav('MEMORY', "Aynı resimleri eşleştirme zamanı!")} 
        />
        <MenuButton 
          icon={Puzzle} 
          label="Parça Bul" 
          color="bg-yellow-500" 
          delay={500}
          onClick={() => handleNav('MATCHING', "Parçaları birleştirelim!")} 
        />
      </div>

      {/* Character Gallery */}
      <div className="mt-auto bg-white/60 backdrop-blur-sm rounded-3xl p-4 shadow-inner border-2 border-white">
        <h2 className="text-xl font-bold text-brand-purple mb-3 flex items-center gap-2">
          <Star className="fill-brand-yellow text-brand-orange" />
          Karakter Galerisi
        </h2>
        
        {characters.length === 0 ? (
          <div className="text-gray-500 text-center py-4 italic">Henüz hiç karakterin yok. Hadi bir tane yap!</div>
        ) : (
          <div className="flex overflow-x-auto gap-4 pb-2 hide-scrollbar snap-x">
            {characters.map((char) => (
              <div key={char.id} className="flex-shrink-0 w-24 flex flex-col items-center gap-1 snap-start">
                <div className="w-20 h-20 rounded-full border-4 border-white shadow-md overflow-hidden bg-white">
                  <img src={char.imageUrl} alt={char.name} className="w-full h-full object-cover" />
                </div>
                <span className="text-sm font-bold text-gray-700 truncate w-full text-center">{char.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
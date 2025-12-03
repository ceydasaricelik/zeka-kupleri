import React, { useState, useRef, useEffect } from 'react';
import { Character } from '../types';
import { generateCharacterImage, generateCharacterDescription, speak, stopSpeaking } from '../services/geminiService';
import { Mic, Save, ArrowLeft, Dice5, Loader2, RefreshCw, Keyboard, User } from 'lucide-react';

interface CharacterMakerProps {
  onBack: () => void;
  onSave: (char: Character) => void;
  isSoundOn: boolean;
}

type Step = 'PROMPT' | 'GENERATING' | 'NAMING_WAIT_TTS' | 'NAMING_INPUT' | 'SAVING';

export const CharacterMaker: React.FC<CharacterMakerProps> = ({ onBack, onSave, isSoundOn }) => {
  const [step, setStep] = useState<Step>('PROMPT');
  const [prompt, setPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [charName, setCharName] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(false);
  
  const recognitionRef = useRef<any>(null);

  // Initialize speech recognition
  useEffect(() => {
    if (('webkitSpeechRecognition' in window) || ('SpeechRecognition' in window)) {
        // @ts-ignore
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.lang = 'tr-TR';
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        
        recognitionRef.current.onstart = () => {
            setIsRecording(true);
            stopSpeaking(); // Stop TTS when user starts speaking
        };
        recognitionRef.current.onend = () => setIsRecording(false);
    }
  }, []);

  const startListening = (forStep: 'PROMPT' | 'NAME') => {
    if (!recognitionRef.current) {
      alert("Tarayıcın ses tanımayı desteklemiyor.");
      return;
    }

    recognitionRef.current.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (forStep === 'PROMPT') {
          handlePromptInput(transcript);
      } else {
          handleNameInput(transcript);
      }
    };

    recognitionRef.current.start();
  };

  const handlePromptInput = async (text: string) => {
    setPrompt(text);
    if(isSoundOn) await speak(`Harika fikir: ${text}. Şimdi çiziyorum!`, true);
    generateImage(text);
  };

  const handleNameInput = (name: string) => {
      // Capitalize first letter
      const formattedName = name.charAt(0).toUpperCase() + name.slice(1);
      setCharName(formattedName);
      if(isSoundOn) speak(`Memnun oldum ${formattedName}!`, true);
  };

  const generateImage = async (text: string) => {
    setStep('GENERATING');
    const imgData = await generateCharacterImage(text);
    
    if (imgData) {
        setGeneratedImage(imgData);
        setStep('NAMING_WAIT_TTS');
        
        // STRICT SEQUENCE: Play TTS, wait for it to finish, THEN enable mic
        if (isSoundOn) {
            await speak("Kahramanının adı ne olsun?", true);
        }
        setStep('NAMING_INPUT');
        
    } else {
        setStep('PROMPT'); // Fail state
        if(isSoundOn) speak("Bir sorun oldu, tekrar deneyelim mi?", true);
    }
  };

  const handleRandomPrompt = async () => {
    setStep('GENERATING');
    if(isSoundOn) speak("Düşünüyorum...", true);
    
    const randomPrompt = await generateCharacterDescription();
    setPrompt(randomPrompt);
    
    if(isSoundOn) await speak(`Buldum! ${randomPrompt}. Çiziyorum!`, true);
    
    const imgData = await generateCharacterImage(randomPrompt);
    if (imgData) {
        setGeneratedImage(imgData);
        setStep('NAMING_WAIT_TTS');
        
        if (isSoundOn) {
            await speak("Kahramanının adı ne olsun?", true);
        }
        setStep('NAMING_INPUT');

    } else {
        setStep('PROMPT');
    }
  };

  const handleSave = () => {
    if (!generatedImage) return;
    const finalName = charName || `Kahraman ${Math.floor(Math.random() * 100)}`;
    
    const newChar: Character = {
      id: Date.now().toString(),
      name: finalName,
      imageUrl: generatedImage,
    };
    
    onSave(newChar);
    if(isSoundOn) speak(`${finalName} galeriye eklendi!`, true);
    onBack();
  };

  const reset = () => {
      stopSpeaking();
      setStep('PROMPT');
      setPrompt('');
      setGeneratedImage(null);
      setCharName('');
  }

  return (
    <div className="flex flex-col h-full items-center gap-4 relative">
      <div className="w-full flex justify-between items-center">
        <button onClick={onBack} className="p-3 bg-white rounded-full shadow border-2 border-brand-purple text-brand-purple">
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-2xl font-bold text-brand-purple">Karakter Yap</h2>
        <div className="w-12"></div>
      </div>

      <div className="flex-1 w-full max-w-md flex flex-col items-center justify-center gap-6">
        
        {/* Main Display Area */}
        <div className="w-64 h-64 md:w-80 md:h-80 bg-white rounded-3xl border-4 border-brand-purple shadow-xl flex items-center justify-center overflow-hidden relative transition-all duration-500">
          {step === 'GENERATING' ? (
             <div className="flex flex-col items-center gap-2">
                <Loader2 className="animate-spin text-brand-purple" size={48} />
                <span className="text-brand-purple font-bold animate-pulse">Çiziyorum...</span>
             </div>
          ) : generatedImage ? (
            <img src={generatedImage} alt="Generated" className="w-full h-full object-cover animate-in fade-in zoom-in duration-500" />
          ) : (
            <div className="text-center p-4 text-gray-400">
              <User size={64} className="mx-auto mb-2 opacity-50"/>
              <p className="font-bold text-lg text-brand-purple">Bana kahramanını anlat!</p>
            </div>
          )}
        </div>

        {/* CONTROLS BASED ON STEP */}

        {step === 'PROMPT' && (
          <div className="flex gap-4 items-center w-full justify-center">
            {/* Main Mic Button */}
            <button 
              onClick={() => startListening('PROMPT')}
              className={`w-28 h-28 rounded-full shadow-2xl border-4 transition-all active:scale-95 flex items-center justify-center ${isRecording ? 'bg-red-500 border-red-200 animate-pulse scale-110' : 'bg-brand-purple border-purple-200 hover:scale-105'}`}
            >
              <Mic size={56} className="text-white" />
            </button>
            
            {/* Random Dice Button */}
            <button 
              onClick={handleRandomPrompt}
              className="w-20 h-20 bg-brand-orange rounded-2xl shadow-lg border-b-4 border-orange-600 text-white font-bold flex flex-col items-center justify-center gap-1 active:border-b-0 active:translate-y-1"
            >
              <Dice5 size={32} />
              <span className="text-xs">Sürpriz</span>
            </button>
          </div>
        )}

        {(step === 'NAMING_WAIT_TTS' || step === 'NAMING_INPUT') && (
           <div className="flex flex-col items-center gap-4 w-full animate-in slide-in-from-bottom duration-500">
              
              {/* Name Display */}
              {charName ? (
                  <div className="text-3xl font-bold text-brand-purple bg-white px-6 py-2 rounded-xl shadow border-2 border-brand-purple">
                      {charName}
                  </div>
              ) : (
                  <p className="text-brand-purple font-bold text-lg animate-pulse">
                      {step === 'NAMING_WAIT_TTS' ? "Dinliyor..." : "Adı ne olsun?"}
                  </p>
              )}

              <div className="flex items-center gap-4">
                  {/* Voice Name Input - Only active after TTS finishes (NAMING_INPUT) */}
                  <button 
                    onClick={() => startListening('NAME')}
                    disabled={step === 'NAMING_WAIT_TTS'}
                    className={`p-6 rounded-full shadow-xl border-4 transition-all active:scale-95 flex items-center justify-center 
                        ${step === 'NAMING_WAIT_TTS' ? 'bg-gray-300 border-gray-400 cursor-not-allowed opacity-50' : 
                          isRecording ? 'bg-red-500 border-red-200 animate-pulse' : 'bg-brand-green border-green-200 hover:scale-105'}`}
                  >
                    <Mic size={40} className="text-white" />
                  </button>

                  {/* Save Button (Only appears if named) */}
                  {charName && (
                    <button 
                        onClick={handleSave}
                        className="p-6 bg-brand-purple rounded-full shadow-xl border-b-4 border-purple-800 text-white active:border-b-0 active:translate-y-1 hover:scale-105"
                    >
                        <Save size={40} />
                    </button>
                  )}
              </div>

              {/* Secondary Controls (Parent Mode) */}
              <div className="flex gap-4 mt-4 opacity-60 hover:opacity-100 transition-opacity">
                  <button onClick={reset} className="text-gray-500 text-sm flex items-center gap-1 bg-white/50 px-3 py-1 rounded-full">
                      <RefreshCw size={14} /> Baştan Başla
                  </button>
                  <button onClick={() => setShowKeyboard(!showKeyboard)} className="text-gray-500 text-sm flex items-center gap-1 bg-white/50 px-3 py-1 rounded-full">
                      <Keyboard size={14} /> Ebeveyn Girişi
                  </button>
              </div>

              {/* Hidden/Parent Keyboard Input */}
              {showKeyboard && (
                  <input 
                    type="text" 
                    placeholder="İsim yazın..." 
                    value={charName}
                    onChange={(e) => setCharName(e.target.value)}
                    className="w-full p-3 rounded-xl border-2 border-gray-300 text-center focus:outline-none focus:border-brand-purple"
                    autoFocus
                  />
              )}
           </div>
        )}

      </div>
    </div>
  );
};
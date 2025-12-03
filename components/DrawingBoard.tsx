import React, { useRef, useState, useEffect } from 'react';
import { ArrowLeft, Save, Trash2, Eraser, Pen, Brush, Palette, FilePlus } from 'lucide-react';
import { speak } from '../services/geminiService';

interface DrawingProps {
  onBack: () => void;
  isSoundOn: boolean;
}

const COLORS = ['#000000', '#FF5252', '#FF4081', '#E040FB', '#7C4DFF', '#536DFE', '#448AFF', '#18FFFF', '#64FFDA', '#69F0AE', '#B2FF59', '#EEFF41', '#FFFF00', '#FFD740', '#FFAB40', '#FF6E40', '#8D6E63', '#BDBDBD', '#FFFFFF'];

export const DrawingBoard: React.FC<DrawingProps> = ({ onBack, isSoundOn }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedColor, setSelectedColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(5);
  const [tool, setTool] = useState<'PEN' | 'BRUSH' | 'MARKER' | 'ERASER'>('PEN');
  const [isDrawing, setIsDrawing] = useState(false);
  const [gallery, setGallery] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('zk_drawing_gallery');
    if (saved) setGallery(JSON.parse(saved));
    
    // Initial Canvas Setup
    const canvas = canvasRef.current;
    if (canvas) {
        // Set canvas resolution to match display size for crisp drawing
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
        
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0,0, canvas.width, canvas.height);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
        }
    }
  }, []);

  // Handle Window Resize
  useEffect(() => {
      const handleResize = () => {
          const canvas = canvasRef.current;
          if(!canvas) return;
          // Note: Resizing clears canvas, in a real app we'd save/restore image data.
          // For now we just update dims.
          const rect = canvas.parentElement?.getBoundingClientRect();
          if(rect) {
              // Only resize if significantly different to avoid clearing on mobile address bar scroll
              if(Math.abs(canvas.width - rect.width) > 50) {
                 // canvas.width = rect.width;
                 // canvas.height = rect.height;
              }
          }
      }
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
  }, []);

  const getCoords = (e: React.MouseEvent | React.TouchEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      
      const rect = canvas.getBoundingClientRect();
      // No scaling calculation needed if canvas.width === rect.width
      // But just in case:
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;

      let clientX, clientY;
      if ('touches' in e) {
          clientX = e.touches[0].clientX;
          clientY = e.touches[0].clientY;
      } else {
          clientX = (e as React.MouseEvent).clientX;
          clientY = (e as React.MouseEvent).clientY;
      }

      return {
          x: (clientX - rect.left) * scaleX,
          y: (clientY - rect.top) * scaleY
      };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
      e.preventDefault();
      setIsDrawing(true);
      const { x, y } = getCoords(e);
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.strokeStyle = tool === 'ERASER' ? '#FFFFFF' : selectedColor;
          ctx.lineWidth = tool === 'ERASER' ? 30 : brushSize;
      }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
      if (!isDrawing) return;
      e.preventDefault(); // Prevent scrolling
      const { x, y } = getCoords(e);
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) {
          ctx.lineTo(x, y);
          ctx.stroke();
      }
  };

  const stopDrawing = () => {
      setIsDrawing(false);
      const ctx = canvasRef.current?.getContext('2d');
      ctx?.closePath();
  };

  const handleSave = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dataUrl = canvas.toDataURL();
      const newGallery = [dataUrl, ...gallery];
      setGallery(newGallery);
      localStorage.setItem('zk_drawing_gallery', JSON.stringify(newGallery));
      if(isSoundOn) speak("Çizimin kaydedildi!", true);
  };

  const handleNewPage = () => {
      if (window.confirm("Kaydetmek ister misin?")) {
          handleSave();
      }
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx && canvas) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      if(isSoundOn) speak("Tertemiz bir sayfa!", true);
  };

  const selectTool = (t: typeof tool, size: number) => {
      setTool(t);
      setBrushSize(size);
  }

  return (
    <div className="flex flex-col h-full gap-2 relative">
       {/* Full Canvas */}
       <div className="absolute inset-0 z-0 bg-white rounded-2xl shadow-inner border-4 border-brand-orange overflow-hidden touch-none">
           <canvas 
               ref={canvasRef}
               className="w-full h-full block"
               onMouseDown={startDrawing}
               onMouseMove={draw}
               onMouseUp={stopDrawing}
               onMouseLeave={stopDrawing}
               onTouchStart={startDrawing}
               onTouchMove={draw}
               onTouchEnd={stopDrawing}
           />
       </div>

       {/* Floating Top Controls */}
       <div className="relative z-10 flex justify-between p-2 pointer-events-none">
           <button onClick={onBack} className="pointer-events-auto p-3 bg-white rounded-full shadow-lg border-2 border-brand-orange text-brand-orange">
               <ArrowLeft />
           </button>
           <button onClick={handleNewPage} className="pointer-events-auto p-3 bg-brand-yellow rounded-full shadow-lg border-2 border-yellow-500 text-yellow-700">
               <FilePlus />
           </button>
       </div>

       {/* Floating Side/Bottom Toolbar */}
       <div className="absolute bottom-4 left-4 right-4 z-10 flex flex-col gap-3 pointer-events-none">
           
           {/* Tools & Save */}
           <div className="flex justify-between items-end">
               <div className="pointer-events-auto bg-white/90 backdrop-blur p-2 rounded-2xl shadow-xl border-2 border-gray-200 flex flex-col gap-2">
                   <button onClick={() => selectTool('PEN', 3)} className={`p-3 rounded-xl ${tool === 'PEN' ? 'bg-brand-orange text-white' : 'bg-gray-100'}`}><Pen size={20}/></button>
                   <button onClick={() => selectTool('BRUSH', 10)} className={`p-3 rounded-xl ${tool === 'BRUSH' ? 'bg-brand-orange text-white' : 'bg-gray-100'}`}><Brush size={20}/></button>
                   <button onClick={() => selectTool('MARKER', 20)} className={`p-3 rounded-xl ${tool === 'MARKER' ? 'bg-brand-orange text-white' : 'bg-gray-100'}`}><div className="w-5 h-5 rounded-full bg-current opacity-50"></div></button>
                   <button onClick={() => selectTool('ERASER', 30)} className={`p-3 rounded-xl ${tool === 'ERASER' ? 'bg-brand-orange text-white' : 'bg-gray-100'}`}><Eraser size={20}/></button>
               </div>

               <div className="pointer-events-auto flex flex-col items-end gap-2">
                   {/* Mini Gallery Preview (Last item) */}
                   {gallery.length > 0 && (
                        <div className="w-16 h-16 rounded-xl border-4 border-white shadow-lg overflow-hidden bg-white mb-2">
                             <img src={gallery[0]} alt="last" className="w-full h-full object-cover" />
                        </div>
                   )}
                   <button onClick={handleSave} className="p-4 bg-brand-green rounded-full shadow-xl border-4 border-green-600 text-white active:scale-95 transition-transform">
                       <Save size={32} />
                   </button>
               </div>
           </div>

           {/* Color Palette */}
           <div className="pointer-events-auto bg-white/90 backdrop-blur p-3 rounded-2xl shadow-xl border-2 border-gray-200 overflow-x-auto hide-scrollbar flex gap-4">
                {COLORS.map(c => (
                    <button 
                        key={c}
                        onClick={() => { setSelectedColor(c); if(tool === 'ERASER') setTool('PEN'); }}
                        className={`w-10 h-10 rounded-full border-2 flex-shrink-0 shadow-sm ${selectedColor === c && tool !== 'ERASER' ? 'scale-125 border-black ring-2 ring-white' : 'border-gray-300'}`}
                        style={{ backgroundColor: c }}
                    />
                ))}
           </div>
       </div>

    </div>
  );
};
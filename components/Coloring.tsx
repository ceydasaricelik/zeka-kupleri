import React, { useRef, useState, useEffect } from 'react';
import { ArrowLeft, Save, Trash2, Check, Star } from 'lucide-react';
import { speak } from '../services/geminiService';

interface ColoringProps {
  onBack: () => void;
  isSoundOn: boolean;
}

const COLORS = ['#FF5252', '#FF4081', '#E040FB', '#7C4DFF', '#536DFE', '#448AFF', '#40C4FF', '#18FFFF', '#64FFDA', '#69F0AE', '#B2FF59', '#EEFF41', '#FFFF00', '#FFD740', '#FFAB40', '#FF6E40', '#8D6E63', '#BDBDBD', '#000000', '#FFFFFF'];

// Helper to draw paths
const drawPath = (ctx: CanvasRenderingContext2D, pathFn: (ctx: CanvasRenderingContext2D) => void) => {
    ctx.beginPath();
    pathFn(ctx);
    ctx.closePath(); // Ensure loops are closed for flood fill
    ctx.stroke();
};

// --- DRAWING TEMPLATES ---
// Coordinates based on 600x600 canvas
const TEMPLATES = [
    { 
        id: 'rabbit', 
        name: 'Tavşan', 
        draw: (ctx: CanvasRenderingContext2D) => {
            // -- Rabbit with Carrot Style --
            
            // Left Ear
            drawPath(ctx, c => {
                c.moveTo(250, 180);
                c.bezierCurveTo(200, 50, 280, 50, 290, 180);
            });
            // Inner Left Ear
            drawPath(ctx, c => {
                c.moveTo(260, 160);
                c.bezierCurveTo(230, 80, 270, 80, 275, 160);
            });

            // Right Ear
            drawPath(ctx, c => {
                c.moveTo(350, 180);
                c.bezierCurveTo(400, 50, 320, 50, 310, 180);
            });
            // Inner Right Ear
            drawPath(ctx, c => {
                c.moveTo(340, 160);
                c.bezierCurveTo(370, 80, 330, 80, 325, 160);
            });

            // Head (Plump cheeks)
            drawPath(ctx, c => {
                c.moveTo(230, 200);
                c.bezierCurveTo(230, 120, 370, 120, 370, 200); // Top
                c.bezierCurveTo(420, 220, 420, 300, 370, 320); // Right cheek
                c.bezierCurveTo(350, 350, 250, 350, 230, 320); // Chin
                c.bezierCurveTo(180, 300, 180, 220, 230, 200); // Left cheek
            });

            // Body
            drawPath(ctx, c => {
                c.moveTo(250, 340);
                c.bezierCurveTo(180, 400, 180, 500, 250, 520); // Left side
                c.lineTo(350, 520);
                c.bezierCurveTo(420, 500, 420, 400, 350, 340); // Right side
            });

            // Feet
            drawPath(ctx, c => {
                c.moveTo(230, 500);
                c.bezierCurveTo(210, 500, 210, 460, 230, 450);
                c.bezierCurveTo(260, 450, 260, 530, 230, 530);
                c.lineTo(230, 500); // Close loop visually
            });
            drawPath(ctx, c => {
                c.moveTo(370, 500);
                c.bezierCurveTo(390, 500, 390, 460, 370, 450);
                c.bezierCurveTo(340, 450, 340, 530, 370, 530);
                c.lineTo(370, 500);
            });

            // Carrot (Big, diagonal)
            drawPath(ctx, c => {
                c.moveTo(260, 420); // Tip
                c.lineTo(380, 300); // Top Right
                c.quadraticCurveTo(400, 280, 420, 300); // Top curve
                c.quadraticCurveTo(440, 320, 420, 340);
                c.lineTo(300, 460); // Bottom Left
                c.quadraticCurveTo(260, 480, 260, 420); // Tip curve
            });
            // Carrot Detail Lines
            drawPath(ctx, c => { c.moveTo(320, 360); c.quadraticCurveTo(330, 370, 340, 360); });
            drawPath(ctx, c => { c.moveTo(350, 330); c.quadraticCurveTo(360, 340, 370, 330); });
            drawPath(ctx, c => { c.moveTo(290, 390); c.quadraticCurveTo(300, 400, 310, 390); });

            // Carrot Leaves
            drawPath(ctx, c => {
                c.moveTo(420, 300);
                c.bezierCurveTo(450, 250, 480, 280, 430, 310);
                c.bezierCurveTo(490, 300, 480, 340, 430, 320);
                c.bezierCurveTo(470, 360, 440, 360, 420, 340);
            });

            // Arms (Holding Carrot)
            drawPath(ctx, c => {
                c.moveTo(250, 380);
                c.bezierCurveTo(220, 380, 220, 420, 260, 430); // Left hand
            });
            drawPath(ctx, c => {
                c.moveTo(350, 350);
                c.bezierCurveTo(380, 320, 390, 360, 360, 380); // Right hand on carrot
            });

            // Face Details
            // Eyes
            drawPath(ctx, c => { 
                c.moveTo(280, 250); c.ellipse(270, 250, 12, 18, 0, 0, Math.PI*2); // Left Eye
                c.moveTo(275, 245); c.arc(275, 245, 4, 0, Math.PI*2); // Highlight
            });
            drawPath(ctx, c => { 
                c.moveTo(340, 250); c.ellipse(330, 250, 12, 18, 0, 0, Math.PI*2); // Right Eye
                c.moveTo(335, 245); c.arc(335, 245, 4, 0, Math.PI*2); // Highlight
            });
            
            // Nose
            drawPath(ctx, c => {
                c.moveTo(290, 280);
                c.quadraticCurveTo(300, 270, 310, 280);
                c.quadraticCurveTo(300, 295, 290, 280);
            });
            // Mouth
            drawPath(ctx, c => {
                c.moveTo(300, 290);
                c.lineTo(300, 300);
                c.quadraticCurveTo(280, 310, 280, 300); // L
                c.moveTo(300, 300);
                c.quadraticCurveTo(320, 310, 320, 300); // R
            });
            // Teeth
            drawPath(ctx, c => { c.rect(295, 305, 10, 8); c.moveTo(300, 305); c.lineTo(300, 313); });

            // Whiskers
            drawPath(ctx, c => { c.moveTo(240, 280); c.lineTo(200, 270); });
            drawPath(ctx, c => { c.moveTo(240, 290); c.lineTo(200, 295); });
            drawPath(ctx, c => { c.moveTo(360, 280); c.lineTo(400, 270); });
            drawPath(ctx, c => { c.moveTo(360, 290); c.lineTo(400, 295); });
        }
    },
    { 
        id: 'bear', 
        name: 'Ayıcık', 
        draw: (ctx: CanvasRenderingContext2D) => {
            // -- Cute Teddy Bear Style --

            // Ears
            drawPath(ctx, c => {
                c.moveTo(180, 150);
                c.arc(180, 150, 35, 0, Math.PI*2);
            });
            drawPath(ctx, c => {
                c.moveTo(180, 150);
                c.arc(180, 150, 15, 0, Math.PI*2); // Inner L
            });
            drawPath(ctx, c => {
                c.moveTo(420, 150);
                c.arc(420, 150, 35, 0, Math.PI*2);
            });
            drawPath(ctx, c => {
                c.moveTo(420, 150);
                c.arc(420, 150, 15, 0, Math.PI*2); // Inner R
            });

            // Head (Round & Wide)
            drawPath(ctx, c => {
                c.moveTo(300, 120);
                c.ellipse(300, 200, 130, 110, 0, 0, Math.PI*2);
            });

            // Body
            drawPath(ctx, c => {
                c.moveTo(220, 280);
                c.bezierCurveTo(150, 350, 150, 480, 250, 500); // Left side
                c.lineTo(350, 500);
                c.bezierCurveTo(450, 480, 450, 350, 380, 280); // Right side
            });

            // Belly Patch
            drawPath(ctx, c => {
                c.moveTo(300, 350);
                c.ellipse(300, 400, 60, 70, 0, 0, Math.PI*2);
            });

            // Arms
            drawPath(ctx, c => {
                c.moveTo(210, 320);
                c.bezierCurveTo(160, 350, 160, 400, 200, 420); // L Arm
                c.quadraticCurveTo(220, 400, 230, 350);
            });
            drawPath(ctx, c => {
                c.moveTo(390, 320);
                c.bezierCurveTo(440, 350, 440, 400, 400, 420); // R Arm
                c.quadraticCurveTo(380, 400, 370, 350);
            });

            // Legs
            drawPath(ctx, c => {
                c.moveTo(230, 480);
                c.bezierCurveTo(180, 550, 250, 580, 270, 530); // L Leg
            });
            drawPath(ctx, c => {
                c.moveTo(370, 480);
                c.bezierCurveTo(420, 550, 350, 580, 330, 530); // R Leg
            });

            // Face
            // Eyes
            drawPath(ctx, c => { c.moveTo(250, 190); c.arc(250, 190, 15, 0, Math.PI*2); c.moveTo(255, 185); c.arc(255, 185, 5, 0, Math.PI*2);});
            drawPath(ctx, c => { c.moveTo(350, 190); c.arc(350, 190, 15, 0, Math.PI*2); c.moveTo(355, 185); c.arc(355, 185, 5, 0, Math.PI*2);});
            
            // Snout Area
            drawPath(ctx, c => {
                c.moveTo(300, 240);
                c.ellipse(300, 240, 45, 35, 0, 0, Math.PI*2);
            });
            // Nose
            drawPath(ctx, c => {
                c.moveTo(290, 230);
                c.quadraticCurveTo(300, 220, 310, 230);
                c.quadraticCurveTo(300, 245, 290, 230);
            });
            // Mouth
            drawPath(ctx, c => {
                c.moveTo(300, 240);
                c.lineTo(300, 255);
                c.quadraticCurveTo(280, 265, 280, 255);
                c.moveTo(300, 255);
                c.quadraticCurveTo(320, 265, 320, 255);
            });
        } 
    },
    { 
        id: 'dino', 
        name: 'Dinozor', 
        draw: (ctx: CanvasRenderingContext2D) => {
            // -- Stegosaurus with Tree --
            
            // Palm Tree (Background - Left)
            // Trunk
            drawPath(ctx, c => {
                c.moveTo(100, 500);
                c.quadraticCurveTo(120, 350, 100, 200);
                c.lineTo(140, 200);
                c.quadraticCurveTo(160, 350, 140, 500);
                c.lineTo(100, 500);
            });
            // Trunk Details
            drawPath(ctx, c => { c.moveTo(110, 400); c.lineTo(145, 390); });
            drawPath(ctx, c => { c.moveTo(105, 300); c.lineTo(140, 290); });
            
            // Leaves
            drawPath(ctx, c => {
                c.moveTo(120, 200);
                c.quadraticCurveTo(50, 150, 20, 250);
                c.quadraticCurveTo(80, 220, 120, 200);
            });
            drawPath(ctx, c => {
                c.moveTo(120, 200);
                c.quadraticCurveTo(120, 50, 180, 100);
                c.quadraticCurveTo(140, 150, 120, 200);
            });
            drawPath(ctx, c => {
                c.moveTo(120, 200);
                c.quadraticCurveTo(220, 150, 250, 250);
                c.quadraticCurveTo(180, 220, 120, 200);
            });

            // Dino Body
            drawPath(ctx, c => {
                c.moveTo(200, 350); // Start near neck
                c.quadraticCurveTo(300, 200, 450, 300); // Back hump
                c.quadraticCurveTo(520, 350, 550, 300); // Tail top
                c.lineTo(540, 340); // Tail tip
                c.quadraticCurveTo(500, 380, 450, 420); // Tail bottom
                c.lineTo(450, 480); // Back Leg Back
                c.lineTo(400, 480); // Back Leg Front
                c.quadraticCurveTo(400, 420, 380, 420); // Belly Back
                c.lineTo(350, 420); // Belly Mid
                c.lineTo(350, 480); // Front Leg Back
                c.lineTo(300, 480); // Front Leg Front
                c.quadraticCurveTo(300, 400, 280, 380); // Chest
                c.quadraticCurveTo(250, 380, 250, 320); // Neck bottom
            });

            // Head (Cute & Round)
            drawPath(ctx, c => {
                c.moveTo(250, 320); // Neck connection
                c.quadraticCurveTo(240, 250, 280, 240); // Back of head
                c.quadraticCurveTo(330, 240, 330, 280); // Snout top
                c.quadraticCurveTo(330, 320, 280, 320); // Jaw
                c.lineTo(280, 380); // Neck front connection
            });

            // Spikes (Plates on back)
            const spike = (x: number, y: number) => {
                drawPath(ctx, c => {
                    c.moveTo(x, y);
                    c.lineTo(x + 20, y - 40);
                    c.lineTo(x + 40, y + 10);
                });
            };
            spike(280, 260);
            spike(330, 230);
            spike(380, 230);
            spike(430, 260);

            // Face
            drawPath(ctx, c => { c.moveTo(290, 270); c.arc(290, 270, 6, 0, Math.PI*2); }); // Eye
            drawPath(ctx, c => { c.moveTo(310, 300); c.quadraticCurveTo(300, 310, 280, 300); }); // Smile

            // Ground/Grass
            drawPath(ctx, c => {
                c.moveTo(50, 500);
                c.lineTo(550, 500);
            });
            drawPath(ctx, c => { // Grass tuft
                c.moveTo(480, 500);
                c.lineTo(490, 470);
                c.lineTo(500, 500);
            });
        }
    },
    { 
        id: 'house', 
        name: 'Ev', 
        draw: (ctx: CanvasRenderingContext2D) => {
            // Mushroom House Style
            
            // Roof (Mushroom Cap)
            drawPath(ctx, c => {
                c.moveTo(150, 300);
                c.bezierCurveTo(150, 100, 450, 100, 450, 300);
                c.quadraticCurveTo(300, 320, 150, 300);
            });
            // Spots on roof
            drawPath(ctx, c => { c.moveTo(250, 200); c.arc(250, 200, 25, 0, Math.PI*2); });
            drawPath(ctx, c => { c.moveTo(350, 180); c.arc(350, 180, 20, 0, Math.PI*2); });
            drawPath(ctx, c => { c.moveTo(380, 250); c.arc(380, 250, 15, 0, Math.PI*2); });

            // Base
            drawPath(ctx, c => {
                c.moveTo(200, 300);
                c.quadraticCurveTo(180, 450, 180, 500);
                c.lineTo(420, 500);
                c.quadraticCurveTo(420, 450, 400, 300);
            });

            // Door
            drawPath(ctx, c => {
                c.moveTo(260, 500);
                c.lineTo(260, 400);
                c.arc(300, 400, 40, Math.PI, 0);
                c.lineTo(340, 500);
            });
            drawPath(ctx, c => { c.moveTo(320, 440); c.arc(320, 440, 5, 0, Math.PI*2); }); // Knob

            // Window
            drawPath(ctx, c => {
                c.moveTo(300, 350);
                c.arc(300, 350, 25, 0, Math.PI*2);
            });
            drawPath(ctx, c => { c.moveTo(275, 350); c.lineTo(325, 350); }); // Cross
            drawPath(ctx, c => { c.moveTo(300, 325); c.lineTo(300, 375); });

            // Chimney
            drawPath(ctx, c => {
                c.moveTo(380, 200);
                c.lineTo(380, 140);
                c.lineTo(410, 140);
                c.lineTo(410, 220);
            });
            // Smoke
            drawPath(ctx, c => { c.moveTo(400, 120); c.arc(400, 120, 10, 0, Math.PI*2); });
            drawPath(ctx, c => { c.moveTo(420, 90); c.arc(420, 90, 15, 0, Math.PI*2); });
        } 
    },
    {
        id: 'car',
        name: 'Araba',
        draw: (ctx: CanvasRenderingContext2D) => {
            // Cute Beetle Car
            
            // Body Top
            drawPath(ctx, c => {
                c.moveTo(150, 350);
                c.bezierCurveTo(150, 150, 450, 150, 450, 350);
                c.lineTo(150, 350);
            });
            // Windows
            drawPath(ctx, c => {
                c.moveTo(200, 350);
                c.lineTo(200, 220);
                c.quadraticCurveTo(300, 180, 400, 220);
                c.lineTo(400, 350);
                c.lineTo(200, 350);
            });
            drawPath(ctx, c => { c.moveTo(300, 200); c.lineTo(300, 350); }); // Divider

            // Body Bottom (Chassis)
            drawPath(ctx, c => {
                c.moveTo(120, 350);
                c.lineTo(480, 350);
                c.quadraticCurveTo(500, 420, 480, 420);
                c.lineTo(120, 420);
                c.quadraticCurveTo(100, 420, 120, 350);
            });

            // Wheels
            drawPath(ctx, c => {
                c.moveTo(200, 420); c.arc(200, 420, 35, 0, Math.PI*2); // L
            });
             drawPath(ctx, c => {
                c.moveTo(200, 420); c.arc(200, 420, 15, 0, Math.PI*2); // Hubcap L
            });
            drawPath(ctx, c => {
                c.moveTo(400, 420); c.arc(400, 420, 35, 0, Math.PI*2); // R
            });
            drawPath(ctx, c => {
                c.moveTo(400, 420); c.arc(400, 420, 15, 0, Math.PI*2); // Hubcap R
            });

            // Headlight / Eye
            drawPath(ctx, c => {
                c.moveTo(150, 320); c.ellipse(140, 320, 10, 20, 0, 0, Math.PI*2);
            });
             drawPath(ctx, c => {
                c.moveTo(460, 320); c.ellipse(460, 320, 10, 20, 0, 0, Math.PI*2);
            });
            
            // Smile Bumper
            drawPath(ctx, c => {
                c.moveTo(250, 390);
                c.quadraticCurveTo(300, 410, 350, 390);
            });
        }
    }
];

export const Coloring: React.FC<ColoringProps> = ({ onBack, isSoundOn }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  const [currentTemplateId, setCurrentTemplateId] = useState(TEMPLATES[0].id);
  const [gallery, setGallery] = useState<string[]>([]);
  const [showSparkle, setShowSparkle] = useState<{x: number, y: number} | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('zk_coloring_gallery');
    if (saved) setGallery(JSON.parse(saved));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    // Reset Canvas
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw Outline
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 6; // Thicker lines for kids

    const template = TEMPLATES.find(t => t.id === currentTemplateId);
    if (template) template.draw(ctx);

  }, [currentTemplateId]);

  const floodFill = (startX: number, startY: number, fillColor: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const r = parseInt(fillColor.slice(1, 3), 16);
    const g = parseInt(fillColor.slice(3, 5), 16);
    const b = parseInt(fillColor.slice(5, 7), 16);
    const a = 255;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const { width, height, data } = imageData;

    const startPos = (startY * width + startX) * 4;
    const startR = data[startPos];
    const startG = data[startPos + 1];
    const startB = data[startPos + 2];
    const startA = data[startPos + 3];

    // Threshold for outline (don't fill black lines)
    if (startR < 50 && startG < 50 && startB < 50) return; 
    // Don't re-fill same color
    if (startR === r && startG === g && startB === b && startA === a) return;

    const stack = [[startX, startY]];
    const matchStartColor = (pos: number) => {
      const dr = Math.abs(data[pos] - startR);
      const dg = Math.abs(data[pos + 1] - startG);
      const db = Math.abs(data[pos + 2] - startB);
      return dr < 10 && dg < 10 && db < 10; // Tolerance
    };
    const colorPixel = (pos: number) => {
      data[pos] = r; data[pos + 1] = g; data[pos + 2] = b; data[pos + 3] = a;
    };

    while (stack.length) {
      const [x, y] = stack.pop()!;
      let pixelPos = (y * width + x) * 4;
      
      let y1 = y;
      while (y1 >= 0 && matchStartColor(pixelPos)) {
        y1--;
        pixelPos -= width * 4;
      }
      y1++;
      pixelPos += width * 4;
      
      let spanLeft = false;
      let spanRight = false;
      
      while (y1 < height && matchStartColor(pixelPos)) {
        colorPixel(pixelPos);
        if (x > 0) {
          if (matchStartColor(pixelPos - 4)) {
            if (!spanLeft) { stack.push([x - 1, y1]); spanLeft = true; }
          } else if (spanLeft) spanLeft = false;
        }
        if (x < width - 1) {
          if (matchStartColor(pixelPos + 4)) {
            if (!spanRight) { stack.push([x + 1, y1]); spanRight = true; }
          } else if (spanRight) spanRight = false;
        }
        y1++;
        pixelPos += width * 4;
      }
    }
    ctx.putImageData(imageData, 0, 0);
  };

  const handleCanvasClick = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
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

    const x = Math.floor((clientX - rect.left) * scaleX);
    const y = Math.floor((clientY - rect.top) * scaleY);

    floodFill(x, y, selectedColor);

    // Re-draw outlines to keep them crisp on top of fill
    const ctx = canvas.getContext('2d');
    if (ctx) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 6;
        const template = TEMPLATES.find(t => t.id === currentTemplateId);
        if (template) template.draw(ctx);
    }

    setShowSparkle({ x: clientX - rect.left, y: clientY - rect.top });
    setTimeout(() => setShowSparkle(null), 600);
  };

  const savePainting = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dataUrl = canvas.toDataURL();
      const newGallery = [dataUrl, ...gallery];
      setGallery(newGallery);
      localStorage.setItem('zk_coloring_gallery', JSON.stringify(newGallery));
      if(isSoundOn) speak("Resim galeriye eklendi!", true);
  };

  const loadPainting = (dataUrl: string) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const img = new Image();
      img.onload = () => {
          ctx.clearRect(0,0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
      };
      img.src = dataUrl;
  };

  return (
    <div className="flex flex-col h-full gap-4 pb-2">
      {/* Top Header & Template Selector */}
      <div className="flex items-center gap-3">
         <button onClick={onBack} className="p-2 bg-white rounded-full shadow border-2 border-brand-pink text-brand-pink shrink-0">
           <ArrowLeft />
         </button>
         
         {/* Horizontal Template Scroll */}
         <div className="flex-1 overflow-x-auto hide-scrollbar flex gap-3 py-2 px-1">
             {TEMPLATES.map(t => (
                 <button 
                    key={t.id}
                    onClick={() => setCurrentTemplateId(t.id)}
                    className={`flex-shrink-0 px-4 py-2 rounded-xl font-bold shadow-md transition-all border-2 ${currentTemplateId === t.id ? 'bg-brand-pink text-white border-brand-pink scale-105' : 'bg-white text-gray-500 border-gray-200'}`}
                 >
                     {t.name}
                 </button>
             ))}
         </div>
         
         <button onClick={savePainting} className="p-3 bg-brand-green rounded-full shadow-lg border-2 border-green-600 text-white shrink-0 active:scale-95 transition-transform">
           <Save size={24} />
         </button>
      </div>

      {/* Main Canvas Area */}
      <div className="relative flex-1 bg-white rounded-2xl shadow-xl border-4 border-brand-pink overflow-hidden touch-none mx-auto w-full max-w-lg aspect-square">
        <canvas 
            ref={canvasRef}
            width={600}
            height={600}
            className="w-full h-full object-contain"
            onMouseDown={handleCanvasClick}
            onTouchStart={handleCanvasClick}
        />
        {showSparkle && (
            <div 
                className="absolute pointer-events-none text-6xl animate-ping"
                style={{ left: showSparkle.x, top: showSparkle.y, transform: 'translate(-50%, -50%)' }}
            >
                ✨
            </div>
        )}
      </div>

      {/* Tools Section */}
      <div className="flex flex-col gap-3">
         {/* Color Palette */}
         <div className="bg-white/80 backdrop-blur rounded-2xl p-3 shadow-lg border-2 border-white flex overflow-x-auto gap-4 hide-scrollbar">
            {COLORS.map(c => (
                <button 
                    key={c}
                    onClick={() => setSelectedColor(c)}
                    className={`w-12 h-12 rounded-full border-4 flex-shrink-0 transition-transform shadow-sm ${selectedColor === c ? 'scale-110 border-black ring-2 ring-white' : 'border-white'}`}
                    style={{ backgroundColor: c }}
                />
            ))}
         </div>

         {/* Mini Gallery Strip */}
         {gallery.length > 0 && (
             <div className="bg-white/60 rounded-xl p-2 flex gap-3 overflow-x-auto hide-scrollbar border-2 border-white">
                 {gallery.map((img, idx) => (
                     <button key={idx} onClick={() => loadPainting(img)} className="w-16 h-16 rounded-lg border-2 border-white shadow overflow-hidden shrink-0 bg-white hover:scale-105 transition-transform">
                         <img src={img} className="w-full h-full object-cover" alt="saved" />
                     </button>
                 ))}
             </div>
         )}
      </div>
    </div>
  );
};
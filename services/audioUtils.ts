// Audio Context Singleton
let audioCtx: AudioContext | null = null;
let currentSource: AudioBufferSourceNode | null = null;

export const getAudioContext = (): AudioContext => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  }
  return audioCtx;
};

// Resume context on user interaction if suspended
export const resumeAudioContext = async () => {
  const ctx = getAudioContext();
  if (ctx.state === 'suspended') {
    await ctx.resume();
  }
};

function decodeBase64(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext
): Promise<AudioBuffer> {
  // PCM 16-bit LE 24kHz Mono (Default for Gemini TTS)
  const dataInt16 = new Int16Array(data.buffer);
  const numChannels = 1;
  const sampleRate = 24000;
  const frameCount = dataInt16.length; 
  
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  const channelData = buffer.getChannelData(0);
  
  for (let i = 0; i < frameCount; i++) {
    // Normalize Int16 to Float32 [-1.0, 1.0]
    channelData[i] = dataInt16[i] / 32768.0;
  }
  
  return buffer;
}

export const playAudio = async (base64Audio: string) => {
  try {
    const ctx = getAudioContext();
    if (currentSource) {
      try {
        currentSource.stop();
      } catch (e) {
        // Ignore errors if already stopped
      }
    }

    const pcmBytes = decodeBase64(base64Audio);
    const audioBuffer = await decodeAudioData(pcmBytes, ctx);
    
    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);
    source.start();
    
    currentSource = source;
    
    return new Promise<void>((resolve) => {
      source.onended = () => resolve();
    });
  } catch (error) {
    console.error("Audio playback error:", error);
  }
};

export const stopAudio = () => {
  if (currentSource) {
    try {
      currentSource.stop();
    } catch (e) { /* ignore */ }
    currentSource = null;
  }
};
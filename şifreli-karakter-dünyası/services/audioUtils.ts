// Audio Context Singleton to avoid browser limits
let audioContext: AudioContext | null = null;

export const getAudioContext = () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({
      sampleRate: 24000, // Matching Gemini output
    });
  }
  return audioContext;
};

export const playAudioBuffer = async (buffer: ArrayBuffer) => {
  const ctx = getAudioContext();
  if (ctx.state === 'suspended') {
    await ctx.resume();
  }
  
  try {
    const audioBuffer = await ctx.decodeAudioData(buffer.slice(0));
    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch (e) {
    console.error("Error decoding audio data", e);
  }
};

export const createPCM16Blob = (inputData: Float32Array): Blob => {
   const l = inputData.length;
   const int16 = new Int16Array(l);
   for (let i = 0; i < l; i++) {
     // Clamp and convert float32 (-1.0 to 1.0) to int16
     let s = Math.max(-1, Math.min(1, inputData[i]));
     int16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
   }
   return new Blob([int16], { type: 'audio/pcm;rate=16000' });
};

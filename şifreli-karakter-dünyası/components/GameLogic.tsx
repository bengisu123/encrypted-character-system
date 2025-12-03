import React, { useState, useEffect, useCallback } from 'react';
import { EMOJI_POOL } from '../constants';
import { Puzzle, PuzzleSequence } from '../types';
import { generateSpeech } from '../services/geminiService';
import { playAudioBuffer } from '../services/audioUtils';

interface GameLogicProps {
  onScoreUpdate: (points: number) => void;
  gameMode: 'visual' | 'voice';
}

export const GameLogic: React.FC<GameLogicProps> = ({ onScoreUpdate, gameMode }) => {
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [round, setRound] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);

  const speak = useCallback(async (text: string) => {
     try {
        const audio = await generateSpeech(text);
        playAudioBuffer(audio);
     } catch (e) {
        console.error("TTS Error", e);
     }
  }, []);

  const generatePuzzle = useCallback(() => {
    // 1. Select 3 unique symbols
    const shuffledEmojis = [...EMOJI_POOL].sort(() => 0.5 - Math.random());
    const symbols = shuffledEmojis.slice(0, 3);

    // 2. Assign values 1-9
    const values = [
        Math.floor(Math.random() * 9) + 1,
        Math.floor(Math.random() * 9) + 1,
        Math.floor(Math.random() * 9) + 1
    ];
    // Ensure unique values for simplicity
    while(values[1] === values[0]) values[1] = Math.floor(Math.random() * 9) + 1;
    while(values[2] === values[0] || values[2] === values[1]) values[2] = Math.floor(Math.random() * 9) + 1;

    const symbolMap = symbols.map((s, i) => ({ symbol: s, value: values[i] }));

    // 3. Generate Clues (Show sequences and their sums or direct values? Prompt implies direct sequence mapping)
    // "🦒 🐘 🐯 → 4 8 5" implies simple substitution order.
    
    const clues: PuzzleSequence[] = [];
    for (let i = 0; i < 3; i++) {
        const seq = [...symbols].sort(() => 0.5 - Math.random());
        const seqValues = seq.map(s => symbolMap.find(m => m.symbol === s)!.value);
        clues.push({ symbols: seq, values: seqValues });
    }

    // 4. Generate Question
    const questionSymbols = [...symbols].sort(() => 0.5 - Math.random());
    const correctValues = questionSymbols.map(s => symbolMap.find(m => m.symbol === s)!.value);

    // 5. Generate Options
    const options = [correctValues];
    // Distractor 1: Swap two numbers
    const d1 = [...correctValues];
    [d1[0], d1[1]] = [d1[1], d1[0]];
    options.push(d1);
    // Distractor 2: Random numbers
    const d2 = correctValues.map(v => (v + 1) > 9 ? 1 : v + 1);
    options.push(d2);

    // Shuffle options
    const shuffledOptions = options.map((value, index) => ({ value, sort: Math.random(), originalIndex: index }))
        .sort((a, b) => a.sort - b.sort)
        .map(({ value }) => value);

    const correctIndex = shuffledOptions.findIndex(o => JSON.stringify(o) === JSON.stringify(correctValues));

    setPuzzle({
      symbolMap,
      clues,
      question: questionSymbols,
      options: shuffledOptions,
      correctOptionIndex: correctIndex
    });
    setFeedback(null);
  }, []);

  useEffect(() => {
    generatePuzzle();
  }, [generatePuzzle]);

  const handleAnswer = async (index: number) => {
    if (!puzzle || isProcessing) return;
    setIsProcessing(true);

    if (index === puzzle.correctOptionIndex) {
      setFeedback("Doğru cevap! Harikasın!");
      setScore(s => s + 1);
      onScoreUpdate(1);
      if (gameMode === 'voice') speak("Harika! Doğru bildin.");
      
      setTimeout(() => {
        setRound(r => r + 1);
        generatePuzzle();
        setIsProcessing(false);
      }, 1500);
    } else {
      const hint = "Dikkatli bak! Sayıların sırası önemli.";
      setFeedback(hint);
      if (gameMode === 'voice') speak(hint);
      setIsProcessing(false);
    }
  };

  if (!puzzle) return <div className="text-center p-10">Yükleniyor...</div>;

  return (
    <div className="flex flex-col items-center w-full max-w-2xl mx-auto p-4">
      {/* Header */}
      <div className="w-full flex justify-between items-center mb-6 bg-white p-4 rounded-3xl shadow-lg border-2 border-fun-blue">
        <div className="text-fun-purple font-bold text-xl">Tur: {round}</div>
        <div className="text-fun-orange font-bold text-2xl">Puan: {score}</div>
      </div>

      {/* Clues */}
      <div className="bg-white/80 p-6 rounded-3xl w-full mb-6 shadow-sm">
        <h3 className="text-center text-gray-500 mb-4 font-bold">İPUÇLARI</h3>
        <div className="space-y-3">
          {puzzle.clues.map((clue, idx) => (
            <div key={idx} className="flex justify-center items-center space-x-4 bg-blue-50 p-2 rounded-xl">
              <div className="text-3xl tracking-widest">{clue.symbols.join(' ')}</div>
              <div className="text-2xl text-gray-400">→</div>
              <div className="text-3xl font-mono text-fun-blue font-bold tracking-widest">
                {clue.values.join(' ')}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Question */}
      <div className="bg-fun-orange/20 p-8 rounded-[3rem] w-full mb-8 text-center border-4 border-dashed border-fun-orange">
        <div className="text-sm uppercase tracking-widest text-fun-orange font-bold mb-2">Şifreyi Çöz</div>
        <div className="text-6xl animate-bounce">
            {puzzle.question.join(' ')}
        </div>
        <div className="mt-2 text-4xl text-gray-400 font-bold">? ? ?</div>
      </div>

      {/* Options */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
        {puzzle.options.map((option, idx) => (
          <button
            key={idx}
            onClick={() => handleAnswer(idx)}
            className={`
              p-6 rounded-2xl text-3xl font-bold font-mono shadow-lg transition-all transform hover:scale-105 active:scale-95
              ${feedback && idx === puzzle.correctOptionIndex ? 'bg-green-400 text-white' : 'bg-white text-fun-purple hover:bg-fun-purple hover:text-white'}
            `}
          >
            {option.join(' ')}
          </button>
        ))}
      </div>

      {/* Feedback */}
      {feedback && (
        <div className={`mt-6 text-xl font-bold p-4 rounded-xl animate-pulse ${feedback.includes('Doğru') ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-500'}`}>
          {feedback}
        </div>
      )}
    </div>
  );
};

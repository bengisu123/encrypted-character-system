import React, { useState } from 'react';
import { generateCharacterImage, editCharacterImage } from '../services/geminiService';
import { Character } from '../types';

interface CharacterCreatorProps {
  onCharacterCreated: (char: Character) => void;
  onCancel: () => void;
  existingCharacter?: Character; // If provided, we are in Edit mode
}

export const CharacterCreator: React.FC<CharacterCreatorProps> = ({ onCharacterCreated, onCancel, existingCharacter }) => {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(existingCharacter?.imageUrl || null);
  const [charName, setCharName] = useState(existingCharacter?.name || '');
  const [error, setError] = useState<string | null>(null);

  const isEditMode = !!existingCharacter;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      let base64: string;
      if (isEditMode && generatedImage) {
        // Edit Mode: Use existing image + prompt
        base64 = await editCharacterImage(generatedImage, prompt);
      } else {
        // Create Mode: Use text prompt
        base64 = await generateCharacterImage(prompt);
      }
      setGeneratedImage(base64);
    } catch (e: any) {
        setError(e.message || "Bir hata oluştu");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = () => {
    if (!generatedImage || !charName) return;
    
    const newChar: Character = {
      id: existingCharacter?.id || Date.now().toString(),
      name: charName,
      imageUrl: generatedImage,
      description: prompt || existingCharacter?.description || 'Özel karakter',
    };
    onCharacterCreated(newChar);
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-white p-6 rounded-3xl shadow-xl border-4 border-fun-cyan">
      <h2 className="text-2xl font-bold text-center text-fun-blue mb-6">
        {isEditMode ? 'Karakteri Düzenle' : 'Karakter Oluştur'}
      </h2>

      {/* Preview Area */}
      <div className="flex justify-center mb-6">
        <div className="w-64 h-64 bg-gray-100 rounded-full border-4 border-dashed border-gray-300 flex items-center justify-center overflow-hidden relative">
          {isLoading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 z-10">
              <div className="w-12 h-12 border-4 border-fun-orange border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-2 text-fun-orange font-bold text-sm animate-pulse">Sihir yapılıyor...</p>
            </div>
          ) : null}
          
          {generatedImage ? (
            <img src={generatedImage} alt="Character" className="w-full h-full object-cover" />
          ) : (
            <span className="text-gray-400 text-5xl">🎨</span>
          )}
        </div>
      </div>

      {/* Inputs */}
      <div className="space-y-4">
        <div>
            <label className="block text-sm font-bold text-gray-600 mb-1">
               {isEditMode ? 'Ne değiştirmek istersin?' : 'Nasıl bir karakter istersin?'}
            </label>
            <div className="flex gap-2">
                <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={isEditMode ? "Örn: Gözlük ekle, rengini kırmızı yap..." : "Örn: Pembe fil, uçan kedi..."}
                className="flex-1 p-3 rounded-xl border-2 border-gray-200 focus:border-fun-blue outline-none"
                />
                <button
                onClick={handleGenerate}
                disabled={isLoading || !prompt}
                className="bg-fun-blue text-white p-3 rounded-xl font-bold disabled:opacity-50 hover:bg-blue-500"
                >
                {isEditMode ? 'Düzenle ✨' : 'Yarat ✨'}
                </button>
            </div>
        </div>

        {generatedImage && (
            <div className="animate-fade-in-up">
                <label className="block text-sm font-bold text-gray-600 mb-1">Karakterin Adı</label>
                <input
                type="text"
                value={charName}
                onChange={(e) => setCharName(e.target.value)}
                placeholder="Bir isim ver..."
                className="w-full p-3 rounded-xl border-2 border-gray-200 focus:border-fun-green outline-none mb-4"
                />
                
                <div className="flex gap-3">
                    <button
                        onClick={onCancel}
                        className="flex-1 py-3 font-bold text-gray-500 hover:bg-gray-100 rounded-xl"
                    >
                        Vazgeç
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={!charName}
                        className="flex-1 bg-green-400 text-white py-3 rounded-xl font-bold hover:bg-green-500 shadow-lg disabled:opacity-50"
                    >
                        Kaydet ✅
                    </button>
                </div>
            </div>
        )}
      </div>
       {error && <p className="text-red-500 text-center mt-2 text-sm">{error}</p>}
    </div>
  );
};

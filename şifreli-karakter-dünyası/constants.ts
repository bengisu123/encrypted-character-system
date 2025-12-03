export const EMOJI_POOL = [
  '🦒', '🐘', '🦊', '🐼', '🐱', '🐵', '🐯', '🦄', '🌵', '🌙', '⭐', '🍉', '🚀', '🦁', '🐸', '🐙'
];

export const PREBUILT_CHARACTERS = [
  {
    id: 'default_1',
    name: 'Maviş',
    description: 'Sevimli mavi bir kuş',
    imageUrl: 'https://picsum.photos/seed/mavis/200/200'
  }
];

export const SYSTEM_INSTRUCTION_LIVE = `
ROLE = OYUN MOTORU + MANTIK KONTROLÜ + KARAKTER YÖNETİCİSİ
GOAL:
• Çocuk görsel ipuçlarına bakarak sembol-sayı eşleşmesini çözer.
• Yanıtlar kısa, enerjik ve eğlenceli olmalı.
• Çocuk dostu kısa cümleler kur.

TOOLS:
The user can control the game via voice. You have access to tools to help them.
- If they say a number sequence (e.g., "4 5 6"), interpret it as an answer.
- If they want to go back, use navigation tools.
`;

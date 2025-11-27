export enum GenerationStyle {
  DEFAULT = 'Classic Mascot',
  DRONE_PILOT = 'Drone Commander',
  FIREWORKS_MASTER = 'Pyrotechnic Expert',
  CYBERPUNK = 'Cyberpunk Neon',
  CUTE_PLUSH = 'Ultra Cute Plush',
  MECHA = 'Mecha Suit',
  ASTRONAUT = 'Space Explorer'
}

export interface GeneratedIP {
  id: string;
  imageUrl: string;
  name: string;
  role: string;
  backstory: string;
  style: GenerationStyle;
  createdAt: number;
}

export interface UserInput {
  referenceImageBase64: string | null;
  selectedStyle: GenerationStyle;
  customPrompt: string;
}

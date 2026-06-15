export interface EnergyInterpretation {
  number: number;
  keyword: string;
  pros: string[];
  cons: string[];
  description: string;
  archetype: string;
}

export interface NameEnergy {
  value: string;
  energy: number;
  meaning: string;
  interpretation?: EnergyInterpretation;
}

export interface DateEnergy {
  dayEnergy: number;
  monthEnergy: number;
  yearEnergy: number;
  weekEnergy: number;
  dayMeaning: string;
  monthMeaning: string;
  yearMeaning: string;
  weekMeaning: string;
}

export interface LifeChart {
  lifePath: number;
  destiny: number;
  soulUrge: number;
  personality: number;
  maturity: number;
  lifePathMeaning: string;
  destinyMeaning: string;
  soulUrgeMeaning: string;
  personalityMeaning: string;
  maturityMeaning: string;
}

export interface EventEnergy {
  totalEnergy: number;
  meaning: string;
  interpretation?: EnergyInterpretation;
  title: string;
  type: string;
  participants: string[];
}

export interface NumerologyAnalysis {
  name: NameEnergy;
  date: DateEnergy;
  lifeChart: LifeChart;
  event?: EventEnergy;
  aiInsights?: string; // Optional Gemini-enhanced reading
}

export interface EventInput {
  title: string;
  type: 'sports' | 'business' | 'personal' | 'custom';
  participants: string[];
  date: string;
}

export interface AnalyzeRequest {
  name: string;
  date: string;
  event?: {
    title: string;
    type: string;
    participants: string[];
  };
  enrichWithAI?: boolean;
}

export const PYTHAGOREAN_MAP: Record<string, number> = {
  a: 1, b: 2, c: 3, d: 4, e: 5, f: 8, g: 3, h: 5, i: 1, j: 1,
  k: 2, l: 3, m: 4, n: 5, o: 6, p: 7, q: 1, r: 2, s: 1, t: 2,
  u: 3, v: 6, w: 6, x: 6, y: 1, z: 7
};

export const ENERGY_MEANINGS: Record<number, string> = {
  1: "Aggression, initiative, leadership",
  2: "Duality, balance, sensitivity",
  3: "Expansion, optimism, creativity",
  4: "Structure, discipline, volatility",
  5: "Freedom, risk-taking, adaptability",
  6: "Responsibility, stability, harmony",
  7: "Tactical, analytical, patient",
  8: "Power, intensity, decisive moments",
  9: "Chaos, courage, dramatic outcomes"
};

export const ENERGY_INTERPRETATIONS: Record<number, EnergyInterpretation> = {
  1: {
    number: 1,
    keyword: "Aggression, initiative, leadership",
    archetype: "The Pioneer / Leader",
    description: "Number 1 represents the spark of action, raw determination, and the drive to excel. It represents starting new projects, establishing self-reliance, and breaking through obstacles with aggressive focus.",
    pros: ["Highly motivated", "Pioneering vision", "Strong sense of self-reliance", "Natural commander and leader"],
    cons: ["Can be overbearing or domineering", "Impatience with slow progress", "Reluctance to follow directions"]
  },
  2: {
    number: 2,
    keyword: "Duality, balance, sensitivity",
    archetype: "The Diplomat / Partner",
    description: "Number 2 is the energy of cooperation, sensitivity, and finding balance in relationships or partnerships. It teaches tact, receptivity, and the grace of working together.",
    pros: ["Excellent listener and collaborator", "Highly empathetic and diplomatic", "Appreciates beauty and balance", "Intuitive decision maker"],
    cons: ["Prone to over-sensitivity and hurt feelings", "Struggles with indecisiveness", "Avoids healthy confrontation"]
  },
  3: {
    number: 3,
    keyword: "Expansion, optimism, creativity",
    archetype: "The Artist / Communicator",
    description: "Number 3 is a joyous, expressive, and highly social frequency. It is about self-expression, expansion, and seeing the positive possibilities in life through creative means.",
    pros: ["Extremely creative and witty", "Radiates warmth, charm, and enthusiasm", "Excellent verbal and artistic expression", "Spouts brilliant ideas easily"],
    cons: ["Tends to scatter energy in too many directions", "Lacks self-discipline", "Can become superficial or dramatic"]
  },
  4: {
    number: 4,
    keyword: "Structure, discipline, volatility",
    archetype: "The Builder / Realist",
    description: "Number 4 lays down clean boundaries, builds foundations, and values routine. However, because it stands as a pillar of systemization, sudden shifts trigger extreme volatility or pressure.",
    pros: ["Extremely organized and methodical", "Loyal, highly stable, and realistic", "Maintains strong ethical standards", "Excellent detail planner"],
    cons: ["Rigid and resistant to changes", "Proneness to volatility under heavy pressure", "Tends to be overly cautious or serious"]
  },
  5: {
    number: 5,
    keyword: "Freedom, risk-taking, adaptability",
    archetype: "The Adventurer / Catalyst",
    description: "Number 5 thrives on motion, change, and physical experience. It seeks adventure, adapts instantly to shifting horizons, and loves taking calculated risks.",
    pros: ["Enormously versatile and adaptable", "Charismatic communicator", "Loves learning through direct experiences", "Great at pivoting during crises"],
    cons: ["Reckless or impulsive risk-taking", "Lacks commitment or follow-through", "Easily bores of repetitive routines"]
  },
  6: {
    number: 6,
    keyword: "Responsibility, stability, harmony",
    archetype: "The Nurturer / Adviser",
    description: "Number 6 acts as the community anchor, centering on family, home, advisory duties, and cosmic balance. It emphasizes care, service, and creating a supportive environment.",
    pros: ["Nurturing, honest, and protective", "Incredibly reliable advisor and teacher", "Innate drive to resolve disputes", "Establishes long-term stability"],
    cons: ["Struggles with perfectionism in others", "Self-sacrifices to the point of resentment", "Can meddle or worry excessively"]
  },
  7: {
    number: 7,
    keyword: "Tactical, analytical, patient",
    archetype: "The Mind / Sage",
    description: "Number 7 is the intellectual investigator and tactical strategist. It stands for patient observation, thorough research, spiritual attunement, and private introspection.",
    pros: ["Deeply analytical, investigative mind", "Patient, strategic, and tactical planner", "Strong spiritual or esoteric insights", "Thrives in independent research"],
    cons: ["Aloof, cold, or emotionally detached", "Prone to overthinking and analysis-paralysis", "Guarded, secretive, and suspicious"]
  },
  8: {
    number: 8,
    keyword: "Power, intensity, decisive moments",
    archetype: "The Executive / Manifestor",
    description: "Number 8 represents material power, executive decisions, karmic balance, and high stakes. It is an intense vibration of authority, abundance, and handling massive undertakings.",
    pros: ["Ambitious and goal-driven", "Great capacity to handle crises", "Strong leadership in corporate or large ventures", "Highly resilient and physically strong"],
    cons: ["Can become overly materialistic or power-hungry", "Prone to ruthless or uncompromising choices", "Subject to dramatic financial/karmic swings"]
  },
  9: {
    number: 9,
    keyword: "Chaos, courage, dramatic outcomes",
    archetype: "The Humanitarian / Alchemist",
    description: "Number 9 governs endings, transitions, courage, and global consciousness. It is associated with highly dramatic, transformative events, closures, and altruistic efforts.",
    pros: ["Broad global and humanitarian sweep", "Deeply creative, charismatic, and inspiring", "Courageous during periods of chaotic transition", "Natural alchemist of difficult situations"],
    cons: ["Struggles intensely with letting go of the past", "Prone to dramatic or hyper-emotional scenes", "Can feel lonely, carry the weight of the world"]
  }
};

import {
  PYTHAGOREAN_MAP,
  ENERGY_MEANINGS,
  ENERGY_INTERPRETATIONS,
  type NumerologyAnalysis,
  type NameEnergy,
  type DateEnergy,
  type LifeChart,
  type EventEnergy
} from "../types.js";

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

export function reduceToDigit(num: number): number {
  if (num <= 0) return 0;
  let current = num;
  while (current > 9) {
    current = current
      .toString()
      .split("")
      .reduce((sum, char) => sum + parseInt(char, 10), 0);
  }
  return current;
}

export function calculateNameSum(name: string): number {
  let sum = 0;
  for (const char of name.toLowerCase()) {
    if (PYTHAGOREAN_MAP[char] !== undefined) {
      sum += PYTHAGOREAN_MAP[char];
    }
  }
  return sum;
}

export function calculateVowelsSum(name: string): number {
  let sum = 0;
  for (const char of name.toLowerCase()) {
    if (VOWELS.has(char) && PYTHAGOREAN_MAP[char] !== undefined) {
      sum += PYTHAGOREAN_MAP[char];
    }
  }
  return sum;
}

export function calculateConsonantsSum(name: string): number {
  let sum = 0;
  for (const char of name.toLowerCase()) {
    if (!VOWELS.has(char) && PYTHAGOREAN_MAP[char] !== undefined) {
      sum += PYTHAGOREAN_MAP[char];
    }
  }
  return sum;
}

export function calculateDateSum(dateStr: string): number {
  const cleaned = dateStr.replace(/[^0-9]/g, "");
  let sum = 0;
  for (const char of cleaned) {
    sum += parseInt(char, 10);
  }
  return sum;
}

export function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return weekNo;
}

export function analyzeNumerology(
  name: string,
  dateStr: string, // Expected format YYYY-MM-DD
  eventInput?: {
    title: string;
    type: string;
    participants: string[];
  }
): NumerologyAnalysis {
  const normalizedDate = dateStr || new Date().toISOString().split("T")[0];
  const normalizedName = name || "Anonymous";

  // 1. Name energy
  const nameSum = calculateNameSum(normalizedName);
  const nameEnergyNum = reduceToDigit(nameSum);
  const nameEnergy: NameEnergy = {
    value: normalizedName,
    energy: nameEnergyNum,
    meaning: ENERGY_MEANINGS[nameEnergyNum] || "Unknown Energy",
    interpretation: ENERGY_INTERPRETATIONS[nameEnergyNum]
  };

  // 2. Date energies
  const dayEnergyNum = reduceToDigit(calculateDateSum(normalizedDate)); // Full date YYYYMMDD sum
  
  // Month digits sum
  const dateParts = normalizedDate.split("-");
  const monthStr = dateParts[1] || "01";
  const monthDigitsSum = monthStr.split("").reduce((sum, char) => sum + (parseInt(char, 10) || 0), 0);
  const monthEnergyNum = reduceToDigit(monthDigitsSum);

  // Year digits sum
  const yearStr = dateParts[0] || "2000";
  const yearDigitsSum = yearStr.split("").reduce((sum, char) => sum + (parseInt(char, 10) || 0), 0);
  const yearEnergyNum = reduceToDigit(yearDigitsSum);

  // Week number digits sum
  let weekNum = 1;
  try {
    const parsedDate = new Date(normalizedDate);
    if (!isNaN(parsedDate.getTime())) {
      weekNum = getWeekNumber(parsedDate);
    }
  } catch (e) {
    weekNum = 1;
  }
  const weekDigitsSum = weekNum.toString().split("").reduce((sum, char) => sum + (parseInt(char, 10) || 0), 0);
  const weekEnergyNum = reduceToDigit(weekDigitsSum);

  const dateEnergy: DateEnergy = {
    dayEnergy: dayEnergyNum,
    monthEnergy: monthEnergyNum,
    yearEnergy: yearEnergyNum,
    weekEnergy: weekEnergyNum,
    dayMeaning: ENERGY_MEANINGS[dayEnergyNum] || "Unknown",
    monthMeaning: ENERGY_MEANINGS[monthEnergyNum] || "Unknown",
    yearMeaning: ENERGY_MEANINGS[yearEnergyNum] || "Unknown",
    weekMeaning: ENERGY_MEANINGS[weekEnergyNum] || "Unknown"
  };

  // 3. Life Chart
  const lifePath = dayEnergyNum; // Birthdate sum is standard Life Path
  const destiny = nameEnergyNum; // Full name sum is destiny
  
  const soulUrgeSum = calculateVowelsSum(normalizedName);
  const soulUrge = reduceToDigit(soulUrgeSum);

  const personalitySum = calculateConsonantsSum(normalizedName);
  const personality = reduceToDigit(personalitySum);

  const maturity = reduceToDigit(lifePath + destiny);

  const lifeChart: LifeChart = {
    lifePath,
    destiny,
    soulUrge,
    personality,
    maturity,
    lifePathMeaning: ENERGY_MEANINGS[lifePath] || "Unknown",
    destinyMeaning: ENERGY_MEANINGS[destiny] || "Unknown",
    soulUrgeMeaning: ENERGY_MEANINGS[soulUrge] || "Unknown",
    personalityMeaning: ENERGY_MEANINGS[personality] || "Unknown",
    maturityMeaning: ENERGY_MEANINGS[maturity] || "Unknown"
  };

  // 4. Combined Event Energy
  let eventEnergy: EventEnergy | undefined = undefined;
  if (eventInput) {
    const participantsList = eventInput.participants || [];
    let eventSum = 0;
    for (const p of participantsList) {
      eventSum += calculateNameSum(p);
    }
    // Also add name and birthdate as default participants/date if applicable
    eventSum += calculateDateSum(normalizedDate);
    
    const eventEnergyNum = reduceToDigit(eventSum);
    eventEnergy = {
      totalEnergy: eventEnergyNum,
      meaning: ENERGY_MEANINGS[eventEnergyNum] || "Unknown",
      interpretation: ENERGY_INTERPRETATIONS[eventEnergyNum],
      title: eventInput.title || "Calculated Event",
      type: eventInput.type || "custom",
      participants: participantsList
    };
  } else {
    // Generate an automatic default event calculation combining the parsed entity name + date
    const defaultEventSum = nameSum + calculateDateSum(normalizedDate);
    const defaultEventNum = reduceToDigit(defaultEventSum);
    eventEnergy = {
      totalEnergy: defaultEventNum,
      meaning: ENERGY_MEANINGS[defaultEventNum] || "Unknown",
      interpretation: ENERGY_INTERPRETATIONS[defaultEventNum],
      title: `${normalizedName} Alignment`,
      type: "personal",
      participants: [normalizedName]
    };
  }

  return {
    name: nameEnergy,
    date: dateEnergy,
    lifeChart,
    event: eventEnergy
  };
}

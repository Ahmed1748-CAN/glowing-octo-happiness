
// Fix: Added missing LanguageScores to imports
import { UserProfile, CRSResult, LanguageScores } from '../types';

export const calculateCRS = (profile: UserProfile): CRSResult => {
  let core = 0;
  let spouse = 0;
  let skillTransferability = 0;
  let additional = 0;

  const isMarried = profile.maritalStatus !== 'single';

  // 1. Age (Core) - Max 110 (Single) / 100 (Married)
  const agePoints = getAgePoints(profile.age, isMarried);
  core += agePoints;

  // 2. Education - Max 150 (Single) / 140 (Married)
  const eduPoints = getEducationPoints(profile.education, isMarried);
  core += eduPoints;

  // 3. Language - English (Max 136 Single / 128 Married)
  const englishPoints = getLanguagePoints(profile.english, isMarried, 'english');
  core += englishPoints;

  // 4. Language - French (Bonus core or Additional)
  const frenchPoints = getLanguagePoints(profile.french, isMarried, 'french');
  core += frenchPoints;

  // 5. Skill Transferability (Max 100)
  // Education + Language
  // Fix: Cast Object.values to number[] to avoid 'unknown' comparison issues
  const clb9PlusAll = (Object.values(profile.english) as number[]).every(s => s >= 9);
  const clb7PlusAll = (Object.values(profile.english) as number[]).every(s => s >= 7);
  
  if (profile.education.includes('degree') || profile.education.includes('masters') || profile.education.includes('phd')) {
    if (clb9PlusAll) skillTransferability += 50;
    else if (clb7PlusAll) skillTransferability += 25;
  }

  // Work Experience + Language
  if (profile.workForeign >= 3) {
    if (clb9PlusAll) skillTransferability += 50;
    else if (clb7PlusAll) skillTransferability += 25;
  } else if (profile.workForeign >= 1) {
    if (clb9PlusAll) skillTransferability += 25;
    else if (clb7PlusAll) skillTransferability += 13;
  }
  
  // Cap skill transferability at 100
  skillTransferability = Math.min(skillTransferability, 100);

  // 6. Additional Points (Max 600)
  if (profile.hasPNP) additional += 600;
  if (profile.hasJobOffer) additional += 50;
  if (profile.hasSibling) additional += 15;
  if (profile.canadianEducation) additional += 30;
  
  // French proficiency bonus (Additional)
  // Fix: Cast Object.values to number[] to avoid 'unknown' comparison issues
  const frenchClb7 = (Object.values(profile.french) as number[]).every(s => s >= 7);
  if (frenchClb7) {
    if (clb7PlusAll) additional += 50; // NCLC 7 + CLB 7
    else additional += 25; // NCLC 7 only
  }

  return {
    total: Math.min(1200, core + spouse + skillTransferability + additional),
    breakdown: {
      core,
      spouse,
      skillTransferability,
      additional
    }
  };
};

const getAgePoints = (age: number, isMarried: boolean): number => {
  if (age <= 17) return 0;
  if (age >= 45) return 0;
  
  const singleMap: Record<number, number> = {
    18: 99, 19: 105, 20: 110, 21: 110, 22: 110, 23: 110, 24: 110, 25: 110, 26: 110, 27: 110, 28: 110, 29: 110,
    30: 105, 31: 99, 32: 94, 33: 88, 34: 83, 35: 77, 36: 72, 37: 66, 38: 61, 39: 55,
    40: 50, 41: 39, 42: 28, 43: 17, 44: 6
  };
  
  const marriedMap: Record<number, number> = {
    18: 90, 19: 95, 20: 100, 21: 100, 22: 100, 23: 100, 24: 100, 25: 100, 26: 100, 27: 100, 28: 100, 29: 100,
    30: 95, 31: 90, 32: 85, 33: 80, 34: 75, 35: 70, 36: 65, 37: 60, 38: 55, 39: 50,
    40: 45, 41: 35, 42: 25, 43: 15, 44: 5
  };

  return isMarried ? (marriedMap[age] || 0) : (singleMap[age] || 0);
};

const getEducationPoints = (edu: string, isMarried: boolean): number => {
  const pointsMap: Record<string, [number, number]> = {
    'none': [0, 0],
    'high-school': [30, 28],
    'one-year': [90, 84],
    'two-year': [98, 91],
    'bachelors': [120, 112],
    'two-certificates': [128, 119],
    'masters': [135, 126],
    'phd': [150, 140]
  };
  const val = pointsMap[edu] || [0, 0];
  return isMarried ? val[1] : val[0];
};

// Fix: LanguageScores is now imported and correctly typed
const getLanguagePoints = (scores: LanguageScores, isMarried: boolean, type: 'english' | 'french'): number => {
  const getSingleComp = (clb: number): number => {
    if (clb >= 10) return 34;
    if (clb === 9) return 31;
    if (clb === 8) return 23;
    if (clb === 7) return 17;
    if (clb === 6) return 9;
    if (clb === 5) return 6;
    if (clb === 4) return 3;
    return 0;
  };
  
  const getMarriedComp = (clb: number): number => {
    if (clb >= 10) return 32;
    if (clb === 9) return 29;
    if (clb === 8) return 22;
    if (clb === 7) return 16;
    if (clb === 6) return 8;
    if (clb === 5) return 6;
    if (clb === 4) return 3;
    return 0;
  };

  const fn = isMarried ? getMarriedComp : getSingleComp;
  // Fix: Cast Object.values(scores) to number[] to ensure reduce correctly infers 'total' as a number
  let total = (Object.values(scores) as number[]).reduce((acc: number, curr: number) => acc + fn(curr), 0);
  
  // Cap for secondary language (simplified: assume the user provides their primary as English and secondary as French)
  if (type === 'french') {
      return Math.min(total, isMarried ? 22 : 24);
  }
  
  return total;
};

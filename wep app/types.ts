
export type MaritalStatus = 'single' | 'married' | 'common-law';

export interface LanguageScores {
  listening: number;
  speaking: number;
  reading: number;
  writing: number;
}

export interface UserProfile {
  age: number;
  education: string;
  maritalStatus: MaritalStatus;
  hasSpouse: boolean;
  english: LanguageScores;
  french: LanguageScores;
  workForeign: number;
  workCanada: number;
  hasJobOffer: boolean;
  hasPNP: boolean;
  hasSibling: boolean;
  canadianEducation: boolean;
}

export interface CRSResult {
  total: number;
  breakdown: {
    core: number;
    spouse: number;
    skillTransferability: number;
    additional: number;
  };
}

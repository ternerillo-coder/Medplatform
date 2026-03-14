export interface ClinicalCaseConfig {
  topic: string;
  audience: string;
  difficulty: string;
  experienceType: string;
  teachingObjective: string;
  language: string;
  
  // Advanced
  questionCount: string;
  caseFormat: string;
  realismLevel: string;
  caseStyle: string;
  questionType: string;
  feedbackLevel: string;
  useTraps: string;
  includeBibliography: boolean;
  guidelineComparison: string;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  clinicalFoundation: string;
  commonError?: string;
}

export interface StructuredCase {
  title: string;
  subtitle?: string;
  difficulty: string;
  audience: string;
  teachingObjectives: string[];
  learningPearls: string[];
  
  presentation: {
    chiefComplaint: string;
    anamnesis: string;
    background: string;
    examination: string;
    initialTests: string;
    relevantData: string[];
    irrelevantData: string[];
  };
  
  development: {
    evolution: string;
    newTests: string;
    findings: string;
    keyDecisions: string[];
    inflectionPoints: string[];
  };
  
  resolution: {
    finalDiagnosis: string;
    clinicalReasoning: string;
    therapeuticPlan: string;
    reasonableAlternatives: string[];
    commonErrors: string[];
  };
  
  questions: Question[];
  
  guidelineComparison?: {
    eau?: string;
    aua?: string;
    agreements?: string;
    differences?: string;
  };
  
  bibliography?: string[];
}

export interface InteractiveLevel {
  levelNumber: number;
  title: string;
  narrativeContext: string;
  question: Question;
  hints: string[];
}

export interface InteractiveCase {
  title: string;
  teachingObjectives: string[];
  learningPearls: string[];
  levels: InteractiveLevel[];
  finalResolution: {
    diagnosis: string;
    management: string;
    lessonsLearned: string[];
  };
  guidelineComparison?: {
    eau?: string;
    aua?: string;
    agreements?: string;
    differences?: string;
  };
}

export interface ClinicalCaseProject {
  id: string;
  config: ClinicalCaseConfig;
  structuredCase?: StructuredCase;
  interactiveCase?: InteractiveCase;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}

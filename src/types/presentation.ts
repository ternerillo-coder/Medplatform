export interface PresentationConfig {
  topic: string;
  audience: string;
  durationMinutes: number;
  presentationType: string;
  generationMode: string;
  depthLevel: string;
  narrativeStyle: string;
  tone: string;
  language: string;
  slideDensity: string;
  visualStyle: string;
  visualIntensity: string;
  bibliographyMode: string;
  baseConstructionMode: string;
}

export interface PresentationSlide {
  slideNumber: number;
  slideTitle: string;
  slideGoal: string;
  slideType: string;
  estimatedTimeSeconds: number;
  onSlideText: string[];
  speakerNotes: string;
  visualLayout: string;
  recommendedVisualType: string;
  visualPrompt: string;
  keyMessage: string;
  references?: string[];
}

export interface PresentationOutline {
  title: string;
  subtitle?: string;
  mainGoal: string;
  coreMessage: string;
  keyIdeas: string[];
  targetAudience: string;
  estimatedDuration: number;
  recommendedSlideCount: number;
  blocks: {
    title: string;
    purpose: string;
    recommendedTime: number;
    suggestedSlideCount: number;
  }[];
}

export interface QualityReview {
  status: 'green' | 'yellow' | 'red';
  scores: {
    narrative: number;
    timeAlignment: number;
    density: number;
    audienceFit: number;
    visualVariety: number;
    closingStrength: number;
  };
  suggestions: string[];
}

export interface PresentationProject {
  id: string;
  config: PresentationConfig;
  outline?: PresentationOutline;
  slides: PresentationSlide[];
  qualityReview?: QualityReview;
  createdAt: Date;
  updatedAt: Date;
  version: number;
}

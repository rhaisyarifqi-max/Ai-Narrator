export interface SceneDetection {
  sceneNumber: number;
  startTime: string; // e.g. "00:00"
  endTime: string;   // e.g. "00:03"
  description: string;
}

export interface VideoSummary {
  theme: string;
  goal: string;
  targetAudience: string;
  storySummary: string;
}

export interface HookOption {
  id: number;
  title: string;
  text: string;
  type: string; // e.g. "Penasaran", "Pertanyaan", "Kontroversial / Provokatif"
}

export interface NarrationOption {
  id: number;
  title: string;
  hook: string;
  voiceOver: string;
  cta: string;
  fullScript: string;
}

export interface VoiceSettings {
  language: string;
  speaker: string;
  speed: number;
  pitch: number;
  emotion: string;
  pause: string;
  intonation: string;
  stability: number;
}

export interface AnalysisResult {
  videoSummary: VideoSummary;
  scenes: SceneDetection[];
  hooks: HookOption[];
  narrations: NarrationOption[];
  caption: string;
  hashtags: string[];
  srtContent: string;
}

export interface NarrationProject {
  id: string;
  title: string;
  videoName: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  createdAt: string;
  language: string;
  style: string;
  voiceSpeaker: string;
  selectedHookIndex: number;
  selectedNarrationIndex: number;
  analysis: AnalysisResult;
  audioBase64?: string; // base64 WAV audio
  audioUrl?: string;
  duration?: number;
}

export interface PromptTemplateItem {
  id: string;
  name: string;
  style: string;
  description: string;
  prompt: string;
  category: string;
}

export interface VoiceInfo {
  id: string;
  name: string;
  gender: 'Pria' | 'Wanita';
  accent: string;
  description: string;
  bestFor: string;
  sampleText: string;
  previewAudioBase64?: string;
}

export type NavigationTab = 
  | 'dashboard' 
  | 'generate' 
  | 'history' 
  | 'voices' 
  | 'templates' 
  | 'settings' 
  | 'api_settings';

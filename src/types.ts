export interface ExtensionSettings {
  autoRead: boolean;
  highlightText: boolean;
}

export interface ProcessedText {
  text: string;
  url: string;
  timestamp: number;
}

export interface MessageRequest {
  action: 'readPage' | 'extractText' | 'autoRead' | 'processText' | 'getSettings';
  text?: string;
  url?: string;
}

export interface MessageResponse {
  success: boolean;
  data?: any;
  error?: string;
}

export interface TabInfo {
  id: number;
  url: string;
  title: string;
}

declare global {
  interface Window {
    chrome: typeof chrome;
  }
}

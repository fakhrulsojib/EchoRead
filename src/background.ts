import { MessageRequest, ProcessedText, ExtensionSettings } from './types';

class BackgroundController {
  constructor() {
    this.initializeMessageListener();
    this.initializeInstallListener();
    this.initializeTabUpdateListener();
  }

  private initializeMessageListener(): void {
    chrome.runtime.onMessage.addListener((request: MessageRequest, sender, sendResponse) => {
      switch (request.action) {
        case 'processText':
          this.processText(request.text || '', request.url || '');
          break;
        case 'getSettings':
          this.getSettings(sendResponse);
          return true; // Keep message channel open for async response
      }
    });
  }

  private initializeInstallListener(): void {
    chrome.runtime.onInstalled.addListener((details) => {
      if (details.reason === 'install') {
        console.log('Reader Extension installed');
        this.setDefaultSettings();
      }
    });
  }

  private initializeTabUpdateListener(): void {
    chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
      if (changeInfo.status === 'complete' && tab.url) {
        this.checkAutoRead(tabId);
      }
    });
  }

  private async processText(text: string, url: string): Promise<void> {
    try {
      console.log('Processing text from:', url);
      console.log('Text length:', text.length);
      
      const processedText: ProcessedText = {
        text,
        url,
        timestamp: Date.now()
      };

      await chrome.storage.local.set({
        lastProcessedText: processedText
      });
    } catch (error) {
      console.error('Failed to process text:', error);
    }
  }

  private async getSettings(callback: (response: any) => void): Promise<void> {
    try {
      const result = await chrome.storage.sync.get(['autoRead', 'highlightText']);
      callback(result);
    } catch (error) {
      console.error('Failed to get settings:', error);
      callback({});
    }
  }

  private async setDefaultSettings(): Promise<void> {
    try {
      const defaultSettings: ExtensionSettings = {
        autoRead: false,
        highlightText: true
      };

      await chrome.storage.sync.set(defaultSettings);
    } catch (error) {
      console.error('Failed to set default settings:', error);
    }
  }

  private async checkAutoRead(tabId: number): Promise<void> {
    try {
      const result = await chrome.storage.sync.get(['autoRead']);
      if (result.autoRead) {
        await chrome.tabs.sendMessage(tabId, { action: 'autoRead' });
      }
    } catch (error) {
      console.error('Failed to check auto-read setting:', error);
    }
  }
}

new BackgroundController();

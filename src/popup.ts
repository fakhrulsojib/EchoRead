import { ExtensionSettings, MessageRequest } from './types';

class PopupController {
  private readPageBtn: HTMLButtonElement;
  private extractTextBtn: HTMLButtonElement;
  private autoReadCheckbox: HTMLInputElement;
  private highlightTextCheckbox: HTMLInputElement;

  constructor() {
    this.readPageBtn = document.getElementById('readPage') as HTMLButtonElement;
    this.extractTextBtn = document.getElementById('extractText') as HTMLButtonElement;
    this.autoReadCheckbox = document.getElementById('autoRead') as HTMLInputElement;
    this.highlightTextCheckbox = document.getElementById('highlightText') as HTMLInputElement;

    this.initializeEventListeners();
    this.loadSettings();
  }

  private initializeEventListeners(): void {
    this.autoReadCheckbox.addEventListener('change', () => {
      this.saveSettings();
    });

    this.highlightTextCheckbox.addEventListener('change', () => {
      this.saveSettings();
    });

    this.readPageBtn.addEventListener('click', () => {
      this.sendMessageToContentScript({ action: 'readPage' });
    });

    this.extractTextBtn.addEventListener('click', () => {
      this.sendMessageToContentScript({ action: 'extractText' });
    });
  }

  private async loadSettings(): Promise<void> {
    try {
      const result = await chrome.storage.sync.get(['autoRead', 'highlightText']);
      const settings: ExtensionSettings = {
        autoRead: result.autoRead || false,
        highlightText: result.highlightText || false
      };

      this.autoReadCheckbox.checked = settings.autoRead;
      this.highlightTextCheckbox.checked = settings.highlightText;
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  }

  private async saveSettings(): Promise<void> {
    try {
      const settings: ExtensionSettings = {
        autoRead: this.autoReadCheckbox.checked,
        highlightText: this.highlightTextCheckbox.checked
      };

      await chrome.storage.sync.set(settings);
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  }

  private async sendMessageToContentScript(message: MessageRequest): Promise<void> {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab.id) {
        await chrome.tabs.sendMessage(tab.id, message);
      }
    } catch (error) {
      console.error('Failed to send message to content script:', error);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new PopupController();
});

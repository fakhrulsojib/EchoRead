import { MessageRequest, ProcessedText } from './types';

class ContentController {
  private readonly HIGHLIGHT_CLASS = 'reader-highlight';

  constructor() {
    this.initializeMessageListener();
    this.checkAutoRead();
  }

  private initializeMessageListener(): void {
    chrome.runtime.onMessage.addListener((request: MessageRequest, sender, sendResponse) => {
      switch (request.action) {
        case 'readPage':
          this.readPageContent();
          break;
        case 'extractText':
          this.extractTextFromPage();
          break;
        case 'autoRead':
          this.readPageContent();
          break;
      }
    });
  }

  private async readPageContent(): Promise<void> {
    try {
      const textContent = document.body.innerText;
      console.log('Page content extracted:', textContent.substring(0, 200) + '...');
      
      const processedText: ProcessedText = {
        text: textContent,
        url: window.location.href,
        timestamp: Date.now()
      };

      await chrome.runtime.sendMessage({
        action: 'processText',
        text: processedText.text,
        url: processedText.url
      });
    } catch (error) {
      console.error('Failed to read page content:', error);
    }
  }

  private extractTextFromPage(): void {
    this.removeHighlights();
    
    const textNodes = this.getTextNodes();
    
    textNodes.forEach((textNode, index) => {
      if (index % 3 === 0) {
        this.highlightTextNode(textNode);
      }
    });
  }

  private getTextNodes(): Text[] {
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      null,
      false
    );
    
    const textNodes: Text[] = [];
    let node: Node | null;
    
    while (node = walker.nextNode()) {
      if (node.textContent && node.textContent.trim().length > 10) {
        textNodes.push(node as Text);
      }
    }
    
    return textNodes;
  }

  private highlightTextNode(textNode: Text): void {
    const parent = textNode.parentNode;
    if (!parent) return;

    const span = document.createElement('span');
    span.className = this.HIGHLIGHT_CLASS;
    span.style.backgroundColor = 'yellow';
    span.style.padding = '2px';
    span.style.borderRadius = '3px';
    
    parent.insertBefore(span, textNode);
    span.appendChild(textNode);
  }

  private removeHighlights(): void {
    const highlights = document.querySelectorAll(`.${this.HIGHLIGHT_CLASS}`);
    highlights.forEach(highlight => {
      const parent = highlight.parentNode;
      if (parent && highlight.firstChild) {
        parent.insertBefore(highlight.firstChild, highlight);
        parent.removeChild(highlight);
      }
    });
  }

  private async checkAutoRead(): Promise<void> {
    try {
      const result = await chrome.storage.sync.get(['autoRead']);
      if (result.autoRead) {
        if (document.readyState === 'loading') {
          document.addEventListener('DOMContentLoaded', () => this.readPageContent());
        } else {
          this.readPageContent();
        }
      }
    } catch (error) {
      console.error('Failed to check auto-read setting:', error);
    }
  }
}

new ContentController();

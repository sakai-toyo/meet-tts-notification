const targetLabel = 'Gemini がメモを作成していません';

const observer = new MutationObserver((mutationsList, observer) => {
  for (const mutation of mutationsList) {
    if (mutation.type === 'childList') {
      for (const node of mutation.addedNodes) {
        if (node.nodeType === Node.ELEMENT_NODE) {
          const targetElement = node.querySelector(`[aria-label="${targetLabel}"]`) || (node.matches && node.matches(`[aria-label="${targetLabel}"]`));
          if (targetElement) {
            console.log('Target element found!');
            chrome.runtime.sendMessage({ action: 'showNotification' });
            // オブザーバーを停止して、複数回の通知を防ぐことも検討
            // observer.disconnect();
          }
        }
      }
    }
  }
});

observer.observe(document.body, {
  childList: true,
  subtree: true
});

console.log('Content script loaded and observing for changes.');

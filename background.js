chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'showNotification') {
    const tabId = sender.tab.id;
    if (tabId) {
      showInPageNotification(tabId);
    }
  }
  return true;
});

async function showInPageNotification(tabId) {
  try {
    // 通知音を再生
    await playSound();

    // 1. CSSを挿入
    await chrome.scripting.insertCSS({
      target: { tabId: tabId },
      files: ['notification.css']
    });

    // 2. HTMLを挿入して表示
    await chrome.scripting.executeScript({
      target: { tabId: tabId },
      function: injectNotificationElement
    });

  } catch (error) {
    console.error('Failed to inject notification:', error);
  }
}

// この関数はコンテンツスクリプトとしてタブ内で実行される
function injectNotificationElement() {
  // 既に通知が存在する場合は処理しない
  if (document.getElementById('gemini-notification-wrapper')) {
    return;
  }

  fetch(chrome.runtime.getURL('notification.html'))
    .then(response => response.text())
    .then(html => {
      const wrapper = document.createElement('div');
      wrapper.id = 'gemini-notification-wrapper';
      wrapper.innerHTML = html;
      document.body.appendChild(wrapper);

      const closeButton = wrapper.querySelector('#close-notification');
      let timeoutId;

      const removeNotification = () => {
        wrapper.remove();
        clearTimeout(timeoutId); // タイマーをクリア
      };

      if (closeButton) {
        closeButton.addEventListener('click', removeNotification);
      }

      // 60秒後に通知を削除（閉じるボタンが押されなければ）
      timeoutId = setTimeout(removeNotification, 60000);
    })
    .catch(error => {
      console.error('Error fetching notification.html:', error);
    });
}

// offscreenドキュメントを作成
async function setupOffscreenDocument() {
  const existingContexts = await chrome.runtime.getContexts({
    contextTypes: ['OFFSCREEN_DOCUMENT']
  });
  if (existingContexts.length > 0) {
    return;
  }
  await chrome.offscreen.createDocument({
    url: 'offscreen.html',
    reasons: ['AUDIO_PLAYBACK'],
    justification: '通知音を再生するため'
  });
}

// 通知音を再生
async function playSound() {
  await setupOffscreenDocument();
  await chrome.runtime.sendMessage({
    action: 'playSound',
    file: 'notification.wav'
  });
}

chrome.runtime.onInstalled.addListener(() => {
  console.log('Meet Gemini 通知拡張機能がインストールされました。');
});

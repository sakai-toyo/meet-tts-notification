chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === 'playSound') {
    const audio = new Audio(msg.file);
    audio.play();
  }
});

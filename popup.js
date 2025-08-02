const modeName = document.getElementById('modeName');
const toggleBtn = document.getElementById('toggleMode');
const apiKeyInput = document.getElementById('apiKeyInput');
const saveApiKeyBtn = document.getElementById('saveApiKey');
const apiKeySaved = document.getElementById('apiKeySaved');

// Load mode from storage
chrome.storage.local.get(['mode'], (data) => {
  modeName.textContent = data.mode || 'Habit';
});

// Load API key from storage
chrome.storage.local.get(['llmApiKey'], (data) => {
  if (data.llmApiKey) {
    apiKeyInput.value = data.llmApiKey;
  }
});

toggleBtn.onclick = () => {
  chrome.storage.local.get(['mode'], (data) => {
    const newMode = (data.mode === 'Habit') ? 'Advanced' : 'Habit';
    chrome.storage.local.set({ mode: newMode }, () => {
      modeName.textContent = newMode;
    });
  });
};

saveApiKeyBtn.onclick = () => {
  const key = apiKeyInput.value.trim();
  chrome.storage.local.set({ llmApiKey: key }, () => {
    apiKeySaved.style.display = 'block';
    setTimeout(() => {
      apiKeySaved.style.display = 'none';
    }, 1200);
  });
}; 
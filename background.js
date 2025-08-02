chrome.commands.onCommand.addListener((command) => {
  if (command === 'toggle-extension') {
    chrome.tabs.query({}, (tabs) => {
      for (const tab of tabs) {
        chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_BAR' });
      }
    });
  } else if (command === 'toggle-mode') {
    chrome.storage.local.get(['mode'], (data) => {
      const newMode = (data.mode === 'Habit') ? 'Advanced' : 'Habit';
      chrome.storage.local.set({ mode: newMode }, () => {
        chrome.tabs.query({}, (tabs) => {
          for (const tab of tabs) {
            chrome.tabs.sendMessage(tab.id, { type: 'SET_MODE', mode: newMode });
          }
        });
      });
    });
  }
}); 
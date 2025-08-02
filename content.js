console.log('Minimal content script loaded!');

let barEnabled = true;
let currentMode = 'Habit'; // Always start in Habit Mode
let bar = null;
let input = null;
let cssButton = null;
let cssApplied = false;
let funCssStyle = null;
let modeBadge = null;
let summarizeButton = null;
let summaryModal = null;
let apiKey = null;
let styleLlmButton = null;

function setupMinimalSync() {
  input = document.querySelector('input[type="text"]');
  if (!input) {
    console.log('No input found on page.');
    return;
  }
  if (!bar) {
    bar = document.createElement('input');
    bar.type = 'text';
    bar.placeholder = 'Floating bar';
    bar.style.position = 'fixed';
    bar.style.top = '20px';
    bar.style.left = '50%';
    bar.style.transform = 'translateX(-50%)';
    bar.style.zIndex = '99999';
    bar.style.width = '60vw';
    bar.style.padding = '10px';
    bar.style.fontSize = '1.2em';
    bar.style.background = '#fff';
    bar.style.border = '2px solid #0078d7';
    bar.style.borderRadius = '8px';
    bar.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
    bar.style.display = 'none';
    bar.style.cursor = 'move';
    document.body.appendChild(bar);

    // Mode badge
    modeBadge = document.createElement('div');
    modeBadge.textContent = 'Advanced Mode';
    modeBadge.style.position = 'fixed';
    modeBadge.style.top = '0px';
    modeBadge.style.left = '50%';
    modeBadge.style.transform = 'translateX(-50%)';
    modeBadge.style.zIndex = '100001';
    modeBadge.style.background = '#222';
    modeBadge.style.color = '#fff';
    modeBadge.style.padding = '2px 12px';
    modeBadge.style.borderRadius = '0 0 8px 8px';
    modeBadge.style.fontSize = '0.95em';
    modeBadge.style.display = 'none';
    document.body.appendChild(modeBadge);

    // Drag and drop logic
    let isDragging = false;
    let offsetX = 0;
    let offsetY = 0;
    bar.addEventListener('mousedown', function(e) {
      isDragging = true;
      bar.style.transform = '';
      offsetX = e.clientX - bar.getBoundingClientRect().left;
      offsetY = e.clientY - bar.getBoundingClientRect().top;
      document.body.style.userSelect = 'none';
    });
    document.addEventListener('mousemove', function(e) {
      if (isDragging) {
        bar.style.left = (e.clientX - offsetX) + 'px';
        bar.style.top = (e.clientY - offsetY) + 'px';
        modeBadge.style.left = bar.style.left;
        modeBadge.style.top = (parseInt(bar.style.top) - 20) + 'px';
      }
    });
    document.addEventListener('mouseup', function() {
      isDragging = false;
      document.body.style.userSelect = '';
    });
    // Submit form on Enter in floating bar
    bar.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        if (input.form) {
          input.form.requestSubmit ? input.form.requestSubmit() : input.form.submit();
        } else {
          input.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));
          input.dispatchEvent(new KeyboardEvent('keyup', {key: 'Enter', bubbles: true}));
        }
      }
    });
  }

  function maybeHideBar() {
    setTimeout(() => {
      if (document.activeElement !== input && document.activeElement !== bar && (!cssButton || document.activeElement !== cssButton)) {
        bar.style.display = 'none';
        if (cssButton) cssButton.style.display = 'none';
        if (modeBadge) modeBadge.style.display = 'none';
      }
    }, 10);
  }

  function showCssButton() {
    if (!cssButton) {
      cssButton = document.createElement('button');
      cssButton.textContent = 'Apply Fun CSS';
      cssButton.style.position = 'fixed';
      cssButton.style.top = '60px';
      cssButton.style.left = '50%';
      cssButton.style.transform = 'translateX(-50%)';
      cssButton.style.zIndex = '100000';
      cssButton.style.padding = '8px 16px';
      cssButton.style.fontSize = '1em';
      cssButton.style.background = '#222';
      cssButton.style.color = '#fff';
      cssButton.style.border = 'none';
      cssButton.style.borderRadius = '6px';
      cssButton.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
      cssButton.style.cursor = 'pointer';
      document.body.appendChild(cssButton);
      cssButton.addEventListener('click', () => {
        if (!cssApplied) {
          funCssStyle = document.createElement('style');
          funCssStyle.textContent = `body { background: #181818 !important; color: #fff !important; } input, textarea { background: #222 !important; color: #fff !important; border-color: #fff !important; }`;
          document.head.appendChild(funCssStyle);
          cssButton.textContent = 'Remove Fun CSS';
          cssApplied = true;
        } else {
          if (funCssStyle) funCssStyle.remove();
          cssButton.textContent = 'Apply Fun CSS';
          cssApplied = false;
        }
      });
    }
    cssButton.style.display = 'block';
  }

  function hideCssButton() {
    if (cssButton) cssButton.style.display = 'none';
  }

  function showModeBadge() {
    if (modeBadge) modeBadge.style.display = 'block';
    if (bar) {
      modeBadge.style.left = bar.style.left;
      modeBadge.style.top = (parseInt(bar.style.top) - 20) + 'px';
    }
  }
  function hideModeBadge() {
    if (modeBadge) modeBadge.style.display = 'none';
  }

  // Load API key from storage
  chrome.storage.local.get(['llmApiKey'], (data) => {
    apiKey = data.llmApiKey || null;
  });

  input.addEventListener('focus', () => {
    if (barEnabled) {
      bar.value = input.value;
      bar.style.display = 'block';
      if (currentMode === 'Advanced') {
        showCssButton();
        showModeBadge();
        if (apiKey) showSummarizeButton(); else hideSummarizeButton();
        if (apiKey) showStyleLlmButton(); else hideStyleLlmButton();
      } else {
        hideCssButton();
        hideModeBadge();
        hideSummarizeButton();
        hideStyleLlmButton();
      }
      if (!bar.style.left || bar.style.left === '50%') {
        bar.style.left = '50%';
        bar.style.top = '20px';
        bar.style.transform = 'translateX(-50%)';
        if (modeBadge) {
          modeBadge.style.left = bar.style.left;
          modeBadge.style.top = '0px';
        }
      }
    }
  });
  input.addEventListener('blur', maybeHideBar);
  input.addEventListener('input', () => {
    if (bar) bar.value = input.value;
  });
  bar.addEventListener('input', () => {
    if (input) input.value = bar.value;
  });
  bar.addEventListener('blur', maybeHideBar);
  if (cssButton) cssButton.addEventListener('blur', maybeHideBar);
  if (modeBadge) modeBadge.addEventListener('blur', maybeHideBar);
}

// Helper to create or update the summary modal
function showSummaryModal(summary) {
  if (!summaryModal) {
    summaryModal = document.createElement('div');
    summaryModal.style.position = 'fixed';
    summaryModal.style.top = '100px';
    summaryModal.style.left = '50%';
    summaryModal.style.transform = 'translateX(-50%)';
    summaryModal.style.zIndex = '100002';
    summaryModal.style.background = '#fff';
    summaryModal.style.color = '#222';
    summaryModal.style.padding = '18px 24px';
    summaryModal.style.borderRadius = '10px';
    summaryModal.style.boxShadow = '0 4px 24px rgba(0,0,0,0.18)';
    summaryModal.style.maxWidth = '70vw';
    summaryModal.style.maxHeight = '40vh';
    summaryModal.style.overflowY = 'auto';
    summaryModal.style.fontSize = '1.1em';
    summaryModal.style.display = 'none';
    summaryModal.style.whiteSpace = 'pre-line';
    document.body.appendChild(summaryModal);
    // Close on click
    summaryModal.addEventListener('click', () => {
      summaryModal.style.display = 'none';
    });
  }
  summaryModal.textContent = summary + '\n\n(click to close)';
  summaryModal.style.display = 'block';
}

function showSummarizeButton() {
  if (!summarizeButton) {
    summarizeButton = document.createElement('button');
    summarizeButton.textContent = 'Summarize Page';
    summarizeButton.style.position = 'fixed';
    summarizeButton.style.top = '100px';
    summarizeButton.style.left = '50%';
    summarizeButton.style.transform = 'translateX(-50%)';
    summarizeButton.style.zIndex = '100000';
    summarizeButton.style.padding = '8px 16px';
    summarizeButton.style.fontSize = '1em';
    summarizeButton.style.background = '#0078d7';
    summarizeButton.style.color = '#fff';
    summarizeButton.style.border = 'none';
    summarizeButton.style.borderRadius = '6px';
    summarizeButton.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
    summarizeButton.style.cursor = 'pointer';
    document.body.appendChild(summarizeButton);
    summarizeButton.addEventListener('click', async () => {
      summarizeButton.disabled = true;
      summarizeButton.textContent = 'Summarizing...';
      let text = document.body.innerText;
      if (text.length > 4000) text = text.slice(0, 4000);
      let summary = '';
      try {
        const response = await fetch('https://api.together.xyz/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + apiKey
          },
          body: JSON.stringify({
            model: 'meta-llama/Llama-3.3-70B-Instruct-Turbo-Free',
            messages: [
              { role: 'system', content: 'Summarize the following web page content in 5 concise bullet points:' },
              { role: 'user', content: text }
            ],
            max_tokens: 256
          })
        });
        const data = await response.json();
        if (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) {
          summary = data.choices[0].message.content;
        } else {
          summary = 'No summary returned.';
        }
      } catch (e) {
        summary = 'Error: ' + (e.message || e);
      }
      showSummaryModal(summary);
      summarizeButton.disabled = false;
      summarizeButton.textContent = 'Summarize Page';
    });
  }
  summarizeButton.style.display = 'block';
}

function hideSummarizeButton() {
  if (summarizeButton) summarizeButton.style.display = 'none';
}

function showStyleLlmButton() {
  if (!styleLlmButton) {
    styleLlmButton = document.createElement('button');
    styleLlmButton.textContent = 'Ask LLM to Style';
    styleLlmButton.style.position = 'fixed';
    styleLlmButton.style.top = '140px';
    styleLlmButton.style.left = '50%';
    styleLlmButton.style.transform = 'translateX(-50%)';
    styleLlmButton.style.zIndex = '100000';
    styleLlmButton.style.padding = '8px 16px';
    styleLlmButton.style.fontSize = '1em';
    styleLlmButton.style.background = '#0078d7';
    styleLlmButton.style.color = '#fff';
    styleLlmButton.style.border = 'none';
    styleLlmButton.style.borderRadius = '6px';
    styleLlmButton.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
    styleLlmButton.style.cursor = 'pointer';
    document.body.appendChild(styleLlmButton);
    styleLlmButton.addEventListener('click', async () => {
      const userPrompt = prompt('Describe the CSS you want (e.g., "Make all text red", "Dark mode", "Highlight all input fields"):');
      if (!userPrompt) return;
      styleLlmButton.disabled = true;
      styleLlmButton.textContent = 'Styling...';
      let css = '';
      try {
        const response = await fetch('https://api.together.xyz/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer ' + apiKey
          },
          body: JSON.stringify({
            model: 'meta-llama/Llama-3.3-70B-Instruct-Turbo-Free',
            messages: [
              { role: 'system', content: 'You are a helpful assistant that writes only CSS code, no explanations.' },
              { role: 'user', content: `Write CSS for this page: ${userPrompt}. Only output valid CSS, no explanation.` }
            ],
            max_tokens: 256
          })
        });
        const data = await response.json();
        if (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) {
          css = data.choices[0].message.content;
        } else {
          css = '';
        }
      } catch (e) {
        css = '';
      }
      if (css) {
        let llmStyleTag = document.getElementById('llm-style-tag');
        if (!llmStyleTag) {
          llmStyleTag = document.createElement('style');
          llmStyleTag.id = 'llm-style-tag';
          document.head.appendChild(llmStyleTag);
        }
        llmStyleTag.textContent = css;
      } else {
        alert('No CSS returned or error.');
      }
      styleLlmButton.disabled = false;
      styleLlmButton.textContent = 'Ask LLM to Style';
    });
  }
  styleLlmButton.style.display = 'block';
}

function hideStyleLlmButton() {
  if (styleLlmButton) styleLlmButton.style.display = 'none';
}

// Listen for messages from background.js
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'TOGGLE_BAR') {
    barEnabled = !barEnabled;
    if (!barEnabled && bar) bar.style.display = 'none';
    if (!barEnabled && modeBadge) modeBadge.style.display = 'none';
    if (!barEnabled && cssButton) cssButton.style.display = 'none';
    if (barEnabled && document.activeElement === input) {
      bar.value = input.value;
      bar.style.display = 'block';
      if (currentMode === 'Advanced') {
        showCssButton();
        showModeBadge();
        if (apiKey) showSummarizeButton(); else hideSummarizeButton();
        if (apiKey) showStyleLlmButton(); else hideStyleLlmButton();
      } else {
        hideCssButton();
        hideModeBadge();
        hideSummarizeButton();
        hideStyleLlmButton();
      }
    }
  } else if (msg.type === 'SET_MODE') {
    currentMode = msg.mode;
    localStorage.setItem('ffib_mode', currentMode);
    if (bar && currentMode !== 'Habit' && currentMode !== 'Advanced') bar.style.display = 'none';
    if (barEnabled && (currentMode === 'Habit' || currentMode === 'Advanced') && document.activeElement === input) {
      bar.value = input.value;
      bar.style.display = 'block';
      if (currentMode === 'Advanced') {
        showCssButton();
        showModeBadge();
        if (apiKey) showSummarizeButton(); else hideSummarizeButton();
        if (apiKey) showStyleLlmButton(); else hideStyleLlmButton();
      } else {
        hideCssButton();
        hideModeBadge();
        hideSummarizeButton();
        hideStyleLlmButton();
      }
    }
  }
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setupMinimalSync);
} else {
  setupMinimalSync();
} 
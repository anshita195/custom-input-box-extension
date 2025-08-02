# Focus-Friendly Input Bar (Firefox Extension)

## Overview
This Firefox extension provides a floating, focus-friendly input bar for text fields. It is designed to improve typing ergonomics by letting you type in a movable, always-visible bar (Habit Mode), or use LLM-powered features (Advanced Mode) such as page summarization and CSS restyling. The extension is demo-ready and works best on simple HTML forms.

## Features
- **Habit Mode:**
  - Floating input bar appears when any `<input type="text">` is focused.
  - Two-way sync: typing in the input or the floating bar updates the other (where browser security allows).
  - Bar is draggable and can be toggled with a keyboard shortcut.
- **Advanced Mode:**
  - Toggle to Advanced Mode with a keyboard shortcut or popup button.
  - Use your LLM API key (set in the popup) to:
    - Summarize the current page in 5 bullet points.
    - Apply custom CSS to the page using LLM suggestions.
  - Mode badge and extra buttons appear in this mode.
- **Keyboard Shortcuts:**
  - `Ctrl+Shift+Y`: Toggle the floating bar on/off.
  - `Ctrl+Shift+U`: Switch between Habit and Advanced modes.
- **Popup UI:**
  - Set and save your LLM API key (required for Advanced Mode features).
  - Toggle between modes and see current mode status.

## Installation (Temporary for Development)
1. Open Firefox and go to `about:debugging#/runtime/this-firefox`
2. Click "Load Temporary Add-on..."
3. Select the `manifest.json` file from this directory
4. (Optional) Enable "Run on file URLs" for the extension in `about:addons` if testing on local files

## Usage
1. Open any page with a standard `<input type="text">` (e.g., the included `test.html`):
   - To demo, open `test.html` in your browser.
2. Click into the input field.
3. The floating bar will appear at the top of the page.
4. Type in either the input or the floating bar to sync values (where supported).
5. Use keyboard shortcuts to toggle the bar or switch modes.
6. In Advanced Mode, set your LLM API key in the popup to enable summarization and CSS features.

## Assumptions & Notes
- Works best on simple HTML forms and static sites. Complex web apps (e.g., Google, GitHub) may block or interfere with syncing due to browser security restrictions.
- Only standard `<input type="text">` fields are supported for syncing.
- Advanced Mode features require a valid LLM API key (e.g., from Together.xyz or OpenAI).
- The extension always starts in Habit Mode.
- The floating bar is draggable for ergonomic placement.
- Pressing Enter in the floating bar will submit the original input's form (if present).

## Known Limitations
- **Browser Security:** Modern browsers may block programmatic updates to input fields from content scripts, especially on sites using custom JavaScript frameworks or on `file://` URLs. This is a known limitation ([see Mozilla Support](https://support.mozilla.org/en-US/questions/1021986), [see more](https://support.mozilla.org/en-US/questions/1143568)).
- **Sync Direction:** Typing in the original input always updates the floating bar. Typing in the floating bar may not always update the original input visually, depending on browser and site.
- **Site Compatibility:** Not all sites are supported. For best results, use simple HTML pages like `test.html` or [W3Schools Tryit Editor](https://www.w3schools.com/html/tryit.asp?filename=tryhtml_input_test).

---
**If you have questions or want to contribute, open an issue or pull request!** 
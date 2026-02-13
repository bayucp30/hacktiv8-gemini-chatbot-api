const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// This array will store the entire conversation history.
let conversationHistory = [];

/**
 * Simple Markdown parser to format text.
 * Converts **bold** to <strong> and newlines to <br>.
 */
function parseMarkdown(text) {
  return text
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") // Basic sanitization
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>") // Bold
    .replace(/\*(.*?)\*/g, "<em>$1</em>") // Italic
    .replace(/\n/g, "<br>"); // Newlines
}

/**
 * Appends a new message to the chat box.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The text content of the message.
 * @returns {HTMLElement} The created message element.
 */
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.innerHTML = parseMarkdown(text); // Use innerHTML to render formatted text
  chatBox.appendChild(msg);
  // Scroll to the bottom of the chat box to show the latest message.
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}

// Listen for the form submission event.
form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) {
    return; // Don't send empty messages.
  }

  // 1. Add the user's message to the UI and the conversation history.
  appendMessage('user', userMessage);
  conversationHistory.push({ role: 'user', text: userMessage });
  input.value = ''; // Clear the input field.

  // 2. Show a temporary "Thinking..." message from the bot.
  const thinkingMessageElement = appendMessage('bot', 'Gemini is thinking...');

  try {
    // 3. Send the entire conversation history to the backend.
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        conversation: conversationHistory,
      }),
    });

    if (!response.ok) {
      // Handle HTTP errors like 404 or 500.
      throw new Error('Failed to get response from server.');
    }

    const data = await response.json();
    const botResponse = data.result;

    // 4. Replace the "Thinking..." message with the actual response or an error.
    if (botResponse) {
      thinkingMessageElement.innerHTML = parseMarkdown(botResponse);
      // 5. Add the bot's response to the conversation history.
      conversationHistory.push({ role: 'model', text: botResponse });
    } else {
      thinkingMessageElement.textContent = 'Sorry, no response received.';
    }
  } catch (error) {
    console.error('Error during fetch:', error);
    // 6. Display a user-friendly error message in the chat.
    thinkingMessageElement.textContent = 'Failed to get response from server.';
  }
});

// Add Dark Mode Toggle Button
const toggleBtn = document.createElement('button');
toggleBtn.textContent = '🌓';
toggleBtn.title = "Toggle Dark Mode";
toggleBtn.style.cssText = "position: fixed; top: 20px; right: 20px; padding: 10px 14px; border-radius: 50%; border: 1px solid var(--border-color); background: var(--container-bg); color: var(--text-color); cursor: pointer; font-size: 1.2rem; box-shadow: 0 2px 8px rgba(0,0,0,0.1); z-index: 1000;";
toggleBtn.onclick = () => document.body.classList.toggle('dark-mode');
document.body.appendChild(toggleBtn);

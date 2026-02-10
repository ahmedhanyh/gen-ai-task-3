// add your own OpenAI API key here to enable real responses,
// or leave blank to use simulated replies.
const API_KEY = "";

let chatHistory = [
    { role: "system", content: "You are a helpful assistant." }
];

const messagesEl = document.getElementById("messages");
const inputEl = document.getElementById("input");
const composer = document.getElementById("composer");

function renderMessage(role, text) {
    const wrapper = document.createElement("div");
    wrapper.className = `msg ${role === 'user' ? 'user' : 'assistant'}`;
    if (role === 'assistant') {
        const meta = document.createElement('div');
        meta.className = 'meta';
        meta.textContent = 'Assistant';
        wrapper.appendChild(meta);
    }
    const content = document.createElement('div');
    content.textContent = text;
    wrapper.appendChild(content);
    messagesEl.appendChild(wrapper);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return wrapper;
}

function showTyping() {
    const el = document.createElement('div');
    el.className = 'msg assistant typing';
    el.textContent = 'Assistant is typing...';
    messagesEl.appendChild(el);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return el;
}

async function sendToAPI(userText) {
    if (!API_KEY) throw new Error('No API key');
    chatHistory.push({ role: 'user', content: userText });
    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${API_KEY}`
        },
        body: JSON.stringify({ model: 'gpt-4o-mini', messages: chatHistory })
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error?.message || 'API error');
    const assistantReply = data.choices?.[0]?.message?.content || 'No reply';
    chatHistory.push({ role: 'assistant', content: assistantReply });
    return assistantReply;
}

function simulateReply(userText) {
    // Simple simulated replies — feel free to make this smarter.
    const lower = userText.trim().toLowerCase();
    if (!lower) return "I'm not sure what you mean. Could you say more?";
    if (lower.includes('hello') || lower.includes('hi')) return 'Hello! How can I help today?';
    if (lower.includes('help')) return "Tell me what you need help with — code, ideas, or debugging.";
    return `You said: ${userText}`;
}

composer.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = inputEl.value.trim();
    if (!text) return;

    // Add user message
    renderMessage('user', text);
    inputEl.value = '';

    // Show typing indicator
    const typingEl = showTyping();

    try {
        let reply;
        if (API_KEY) {
            reply = await sendToAPI(text);
        } else {
            // simulate a short thinking delay
            await new Promise(r => setTimeout(r, 600 + Math.random() * 900));
            reply = simulateReply(text);
        }

        // remove typing and show assistant
        typingEl.remove();
        renderMessage('assistant', reply);
    } catch (err) {
        typingEl.remove();
        renderMessage('assistant', 'Error: ' + (err.message || 'Unknown'));
        console.error(err);
    }
});

// Send message on Enter; Shift+Enter for newline
inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        composer.requestSubmit();
    }
});

// Initial greeting
renderMessage('assistant', 'Hi — this is a simple ChatGPT-like UI. Say hi!');

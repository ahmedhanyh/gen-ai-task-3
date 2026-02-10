const API_KEY = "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";

let chatHistory = [
    { role: "system", content: "You are a helpful coding assistant." }
];

async function chat(userPrompt) {
    // 1. Add User message to history
    chatHistory.push({ role: "user", content: userPrompt });

    try {
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: "gpt-4o-mini",
                messages: chatHistory,
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error ? data.error.message : "Unknown error");
        }

        // 2. Extract Assistant's reply
        const assistantReply = data.choices[0].message.content;
        
        // 3. Add Assistant message to history for future context
        chatHistory.push({ role: "assistant", content: assistantReply });
    } catch (error) {
        console.error("Fetch Error:", error.message);
    }
}

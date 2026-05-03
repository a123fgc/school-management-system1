const axios = require('axios');

exports.sendMessage = async (req, res) => {
    try {
        const { message } = req.body;
        const apiKey = process.env.OPENROUTER_API_KEY;

        if (!apiKey) {
            return res.status(500).json({ error: 'OpenRouter API Key not configured.' });
        }

        const systemPrompt = `You are an AI Assistant for a School Management System. 
        The system is used by Admins, Teachers, and Students. 
        You help with school-related queries like attendance, grades, and general info.
        Be polite, helpful, and concise.`;

        const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
            model: 'openai/gpt-3.5-turbo',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: message }
            ]
        }, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            }
        });

        const aiResponse = response.data.choices[0].message.content;
        res.json({ reply: aiResponse });

    } catch (err) {
        res.status(500).json({ error: 'Failed to get AI response.', details: err.message });
    }
};

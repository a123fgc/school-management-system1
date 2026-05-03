const axios = require('axios');

const OPENROUTER_URL = 'https://api.openrouter.ai/v1/chat/completions';

// Simple school-related responses (fallback when API unreachable)
const schoolFallbackResponses = {
  'homework': 'You can submit homework through the Homework section. Check your assigned tasks there.',
  'attendance': 'Your attendance is tracked in the Attendance section. Ask your teacher for details.',
  'grades': 'View your grades in the Report Card section under Grades & Marks.',
  'fee': 'Fee information is available in the Fees section. Contact admin for payment details.',
  'timetable': 'Check the Timetable section to see class schedules.',
  'default': 'I am your School AI Assistant. How can I help you with your school management system?'
};

function getFallbackResponse(message) {
  const lower = message.toLowerCase();
  for (const [key, response] of Object.entries(schoolFallbackResponses)) {
    if (lower.includes(key)) return response;
  }
  return schoolFallbackResponses.default;
}

async function queryOpenRouter(message, apiKey) {
  const systemPrompt = `You are an AI Assistant for a School Management System.
The system is used by Admins, Teachers, and Students.
Be polite, helpful, and concise in Urdu or English.`;

  const payload = {
    model: 'openai/gpt-3.5-turbo',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: message }
    ],
    max_tokens: 500
  };

  try {
    const resp = await axios.post(OPENROUTER_URL, payload, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 15000
    });

    const data = resp.data || {};
    const reply = data?.choices?.[0]?.message?.content?.trim();
    
    if (reply) return reply;
    throw new Error('No response from OpenRouter');
  } catch (err) {
    console.error('OpenRouter API unreachable:', err.message);
    throw err; // Let caller handle fallback
  }
}

exports.handleChat = async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message || message.trim() === '') {
      return res.status(400).json({ error: 'No message provided' });
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    
    if (!apiKey) {
      console.warn('OpenRouter API Key not configured. Using fallback.');
      const fallbackReply = getFallbackResponse(message);
      return res.json({ reply: fallbackReply });
    }

    try {
      // Try live API
      const reply = await queryOpenRouter(message, apiKey);
      return res.json({ reply });
    } catch (apiErr) {
      console.error('Live API failed, using fallback:', apiErr.message);
      // Fallback: use pre-defined school responses
      const fallbackReply = getFallbackResponse(message);
      return res.json({ reply: fallbackReply });
    }
  } catch (err) {
    console.error('chatController unexpected error:', err);
    return res.status(500).json({ 
      error: 'Internal server error',
      reply: 'Sorry, I encountered an error. Please try again.' 
    });
  }
};

exports.sendMessage = exports.handleChat;

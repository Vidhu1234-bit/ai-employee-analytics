import axios from 'axios';

// POST /api/ai/recommend
export const getRecommendation = async (req, res, next) => {
  try {
    const { name, department, skills, performanceScore, yearsOfExperience } = req.body;

    if (!name || !department || !skills || performanceScore === undefined || yearsOfExperience === undefined) {
      return res.status(400).json({ message: 'All employee fields are required for AI analysis' });
    }

    const prompt = `You are an expert HR analyst and career development advisor. Analyze the following employee data and provide detailed, actionable recommendations.

Employee Profile:
- Name: ${name}
- Department: ${department}
- Skills: ${skills.join(', ')}
- Performance Score: ${performanceScore}/100
- Years of Experience: ${yearsOfExperience}

Please provide a structured analysis with the following sections:

1. PROMOTION RECOMMENDATION:
Assess if this employee deserves a promotion based on their score and experience. Be specific about timing and conditions.

2. TRAINING SUGGESTIONS:
List 3-4 specific training programs or courses that would benefit this employee based on their current skills and department.

3. SKILL ENHANCEMENT:
Identify 3-4 specific skills they should develop next to advance their career in ${department}.

4. PERFORMANCE FEEDBACK:
Provide constructive, motivating feedback about their performance. Mention strengths and areas for improvement.

Keep each section concise but actionable. Use a professional, encouraging tone.

Respond ONLY in this exact JSON format:
{
  "promotion": "Your promotion analysis here...",
  "training": "Your training suggestions here...",
  "skillEnhancement": "Your skill enhancement advice here...",
  "feedback": "Your performance feedback here..."
}`;

    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'mistralai/mistral-7b-instruct:free',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 1000,
        temperature: 0.7,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:3000',
          'X-Title': 'Employee Analytics App',
        },
        timeout: 30000,
      }
    );

    const content = response.data.choices[0]?.message?.content;
    if (!content) {
      return res.status(500).json({ message: 'No response from AI service' });
    }

    // Parse the JSON response from AI
    let parsed;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
    } catch {
      parsed = null;
    }

    if (!parsed) {
      // Fallback: return raw text split into sections
      return res.json({
        promotion: 'AI analysis: ' + content.substring(0, 300),
        training: 'Please review the full AI response for training details.',
        skillEnhancement: 'Skill enhancement data available in full response.',
        feedback: 'See full AI response for complete feedback.',
        raw: content,
      });
    }

    res.json(parsed);
  } catch (error) {
    if (error.code === 'ECONNABORTED') {
      return res.status(504).json({ message: 'AI service timed out. Please try again.' });
    }
    if (error.response?.status === 401) {
      return res.status(500).json({ message: 'Invalid OpenRouter API key. Check your .env file.' });
    }
    next(error);
  }
};
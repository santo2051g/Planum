import Groq from 'groq-sdk';
import Task from '../models/Task.js';

// @desc    Generate a suggested schedule for the user
// @route   GET /api/ai/schedule
// @access  Private
export const generateSchedule = async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user._id, status: 'pending' }).populate('subject', 'name');
    
    if (tasks.length === 0) {
      return res.status(400).json({ message: 'No pending tasks to schedule.' });
    }

    // Format tasks for the prompt
    const tasksData = tasks.map(t => ({
      title: t.title,
      subject: t.subject ? t.subject.name : 'No subject',
      priority: t.priority,
      deadline: t.deadline.toISOString().split('T')[0],
      description: t.description || 'N/A'
    }));

    const prompt = `You are an expert academic advisor and study planner. 
I have the following pending study tasks:
${JSON.stringify(tasksData, null, 2)}

My study mode is ${req.user.studyMode}.
Create a brief, daily study schedule for the upcoming week based on priority and deadlines.
Return the schedule in a clear markdown format. Start with Monday and go through Sunday. Keep it highly organized.`;

    // Initialize Groq inside the handler so it catches the loaded ENV
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    
    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama3-8b-8192',
    });

    res.json({ schedule: chatCompletion.choices[0]?.message?.content || 'Unable to generate schedule at the moment.' });
  } catch (error) {
    console.error('Groq Error:', error);
    res.status(500).json({ message: 'Error generating schedule with AI.' });
  }
};

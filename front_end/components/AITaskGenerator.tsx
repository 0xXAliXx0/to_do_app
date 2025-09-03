import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';

interface AITaskGeneratorProps {
  onTasksGenerated: (tasks: string[]) => void;
}

export default function AITaskGenerator({ onTasksGenerated }: AITaskGeneratorProps) {
  const [aiInput, setAiInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState('');

  const callGeminiAPI = async (userMessage: string) => {
    try {
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: userMessage }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.response;
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      throw error;
    }
  };

  const generateTasksFromAI = async () => {
    if (!aiInput.trim() || isGenerating) return;
    
    setIsGenerating(true);
    setAiError('');
    
    try {
      const prompt = `Generate a list of specific tasks based on this request: "${aiInput}". 
        Format the response as a numbered list with each task on a new line. 
        Make the tasks actionable and practical. Only return the list, nothing else.`;
      
      const response = await callGeminiAPI(prompt);
      
      if (response) {
        // Parse numbered list response
        const newTasks = response
          .split('\n')
          .map(line => line.trim())
          .filter(line => line.length > 0 && /^\d+\.\s/.test(line))
          .map(line => line.replace(/^\d+\.\s/, ''));
        
        if (newTasks.length > 0) {
          onTasksGenerated(newTasks);
          setAiInput('');
        } else {
          setAiError('No tasks generated. Try a different request.');
        }
      }
    } catch (error) {
      console.error('Failed to generate tasks:', error);
      setAiError('Failed to generate tasks. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      generateTasksFromAI();
    }
  };

  return (
    <div className="mb-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
      <h2 className="text-lg font-semibold text-purple-800 mb-3 flex items-center gap-2">
        <Sparkles className="text-purple-600" size={20} />
        AI Task Generator
      </h2>
      
      <div className="flex gap-2 mb-2">
        <input
          type="text"
          value={aiInput}
          onChange={(e) => setAiInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="E.g., 'Plan a birthday party' or 'Organize my workspace'"
          className="flex-1 px-3 py-2 border border-purple-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
          disabled={isGenerating}
        />
        <button
          onClick={generateTasksFromAI}
          disabled={isGenerating || !aiInput.trim()}
          className="bg-purple-500 hover:bg-purple-600 text-white px-3 py-2 rounded-md transition-colors duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <Sparkles size={20} />
          )}
        </button>
      </div>
      
      <p className="text-xs text-purple-600 mt-2">
        Describe what you need to do and AI will generate a task list for you
      </p>
      
      {aiError && (
        <p className="text-red-500 text-sm mt-2">{aiError}</p>
      )}
    </div>
  );
}

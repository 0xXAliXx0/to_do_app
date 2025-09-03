"use client"
import { useState } from 'react';
import { Plus, Trash2, Check } from 'lucide-react';
import AITaskGenerator from '../components/AITaskGenerator';

export default function TodoApp() {
  const [tasks, setTasks] = useState<Array<{id: number, text: string, completed: boolean}>>([]);
  const [inputValue, setInputValue] = useState('');

  const addTask = () => {
    if (inputValue.trim() !== '') {
      setTasks([...tasks, { 
        id: Date.now(), 
        text: inputValue.trim(), 
        completed: false 
      }]);
      setInputValue('');
    }
  };

  const toggleTask = (id: number) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id: number) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addTask();
    }
  };

  const handleTasksGenerated = (newTasks: string[]) => {
    const taskObjects = newTasks.map((text, index) => ({
      id: Date.now() + index,
      text,
      completed: false
    }));
    setTasks(prev => [...prev, ...taskObjects]);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          My To-Do List
        </h1>

        {/* Add Task Input */}
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Add a new task..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={addTask}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md transition-colors duration-200 flex items-center justify-center"
          >
            <Plus size={20} />
          </button>
        </div>

        {/* AI Task Generator Component */}
        <AITaskGenerator onTasksGenerated={handleTasksGenerated} />

        {/* Task List */}
        <div className="space-y-2">
          {tasks.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No tasks yet. Add one above or generate with AI!
            </p>
          ) : (
            tasks.map(task => (
              <div
                key={task.id}
                className={`flex items-center gap-3 p-3 rounded-md border ${
                  task.completed 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <button
                  onClick={() => toggleTask(task.id)}
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                    task.completed
                      ? 'bg-green-500 border-green-500 text-white'
                      : 'border-gray-300 hover:border-green-400'
                  }`}
                >
                  {task.completed && <Check size={14} />}
                </button>

                <span
                  className={`flex-1 ${
                    task.completed 
                      ? 'text-gray-500 line-through' 
                      : 'text-gray-800'
                  }`}
                >
                  {task.text}
                </span>

                <button
                  onClick={() => deleteTask(task.id)}
                  className="text-red-500 hover:text-red-600 p-1 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Task Counter */}
        {tasks.length > 0 && (
          <div className="mt-6 text-sm text-gray-600 text-center">
            {tasks.filter(task => !task.completed).length} of {tasks.length} tasks remaining
          </div>
        )}
      </div>
    </div>
  );
}

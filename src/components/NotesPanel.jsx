import React, { useState, useEffect } from 'react';
import { CheckCircle2, Circle, AlertCircle, Plus, Trash2 } from 'lucide-react';

const NotesPanel = ({ isDark }) => {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('tuf_tasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [newTask, setNewTask] = useState('');
  const [priority, setPriority] = useState('normal'); // high, normal

  useEffect(() => {
    localStorage.setItem('tuf_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    const task = { id: Date.now(), text: newTask, completed: false, priority };
    setTasks([task, ...tasks]);
    setNewTask('');
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  // Sort: Uncompleted first, then High priority first
  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.completed === b.completed) {
      if (a.priority === 'high' && b.priority !== 'high') return -1;
      if (a.priority !== 'high' && b.priority === 'high') return 1;
      return 0;
    }
    return a.completed ? 1 : -1;
  });

  return (
    <div className={`flex-1 p-6 border-b md:border-b-0 md:border-r flex flex-col h-full transition-colors duration-300
      ${isDark ? 'bg-[#111111] border-neutral-800 text-white' : 'bg-gray-50/50 border-gray-200 text-gray-800'}`}>
      
      <h3 className="text-xs font-bold mb-4 uppercase tracking-widest flex items-center gap-2">
        Priority Tasks
      </h3>

      {/* Add Task Form */}
      <form onSubmit={addTask} className="mb-4 flex gap-2">
        <input 
          type="text" 
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="Add a task..."
          className={`flex-1 px-3 py-2 text-sm rounded-md outline-none transition-colors border
            ${isDark ? 'bg-neutral-900 border-neutral-700 text-white focus:border-orange-500' : 'bg-white border-gray-300 focus:border-blue-500'}`}
        />
        <select 
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className={`text-sm px-2 rounded-md outline-none border cursor-pointer
            ${isDark ? 'bg-neutral-900 border-neutral-700 text-white' : 'bg-white border-gray-300'}`}
        >
          <option value="normal">Normal</option>
          <option value="high">High</option>
        </select>
        <button type="submit" className={`p-2 rounded-md transition-colors ${isDark ? 'bg-orange-600 hover:bg-orange-500 text-white' : 'bg-blue-600 hover:bg-blue-500 text-white'}`}>
          <Plus className="w-4 h-4" />
        </button>
      </form>

      {/* Task List */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
        {sortedTasks.length === 0 ? (
          <p className={`text-sm text-center mt-10 ${isDark ? 'text-neutral-500' : 'text-gray-400'}`}>No tasks yet. Take a break!</p>
        ) : (
          sortedTasks.map(task => (
            <div key={task.id} className={`flex items-center gap-3 p-2 rounded-md group transition-all
              ${isDark ? 'hover:bg-neutral-800/50' : 'hover:bg-gray-100'}
              ${task.completed ? 'opacity-50' : 'opacity-100'}`}>
              
              <button onClick={() => toggleTask(task.id)} className="shrink-0 mt-0.5">
                {task.completed 
                  ? <CheckCircle2 className={`w-5 h-5 ${isDark ? 'text-orange-500' : 'text-blue-500'}`} /> 
                  : <Circle className={`w-5 h-5 ${isDark ? 'text-neutral-500' : 'text-gray-400'}`} />}
              </button>
              
              <span className={`flex-1 text-sm ${task.completed ? 'line-through' : ''}`}>
                {task.text}
              </span>

              {task.priority === 'high' && !task.completed && (
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              )}

              <button onClick={() => deleteTask(task.id)} className={`opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-red-500/20 text-red-500`}>
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default NotesPanel;
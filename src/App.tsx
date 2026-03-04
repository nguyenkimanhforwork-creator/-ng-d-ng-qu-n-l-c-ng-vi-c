import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, CheckCircle2, Circle, LayoutGrid, ListTodo, CheckCircle, Mail, User } from 'lucide-react';

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  assigneeEmail?: string;
}

type FilterType = 'all' | 'active' | 'completed';

export default function App() {
  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem('minimal-todos');
    return saved ? JSON.parse(saved) : [];
  });
  const [inputValue, setInputValue] = useState('');
  const [assigneeEmail, setAssigneeEmail] = useState('');
  const [showAssignee, setShowAssignee] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');

  useEffect(() => {
    localStorage.setItem('minimal-todos', JSON.stringify(todos));
  }, [todos]);

  const addTodo = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim()) return;

    const newTodo: Todo = {
      id: crypto.randomUUID(),
      text: inputValue.trim(),
      completed: false,
      createdAt: Date.now(),
      assigneeEmail: assigneeEmail.trim() || undefined,
    };

    setTodos([newTodo, ...todos]);
    setInputValue('');
    setAssigneeEmail('');
    setShowAssignee(false);
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  const filteredTodos = useMemo(() => {
    switch (filter) {
      case 'active': return todos.filter(t => !t.completed);
      case 'completed': return todos.filter(t => t.completed);
      default: return todos;
    }
  }, [todos, filter]);

  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, percentage };
  }, [todos]);

  return (
    <div className="min-h-screen bg-[#F1F5F9] py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-2xl mx-auto">
        {/* Header & Progress */}
        <header className="mb-10">
          <div className="flex items-end justify-between mb-4">
            <div>
              <h1 className="text-3xl font-semibold text-slate-800 tracking-tight">Chào buổi tối!</h1>
              <p className="text-slate-500 mt-1">Hôm nay bạn có {todos.filter(t => !t.completed).length} việc cần làm.</p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-indigo-600">{stats.percentage}%</span>
              <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Hoàn thành</p>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden shadow-inner">
            <motion.div 
              className="h-full bg-indigo-500"
              initial={{ width: 0 }}
              animate={{ width: `${stats.percentage}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
        </header>

        {/* Add Task Input Container */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-2 mb-8 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all duration-300">
          <form onSubmit={addTodo} className="flex flex-col">
            <div className="flex items-center">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Bạn muốn làm gì hôm nay?"
                className="flex-1 px-4 py-3 text-lg outline-none placeholder:text-slate-300 text-slate-700"
              />
              <div className="flex items-center gap-2 pr-2">
                <button
                  type="button"
                  onClick={() => setShowAssignee(!showAssignee)}
                  className={`p-2 rounded-lg transition-colors duration-200 ${showAssignee ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'}`}
                  title="Giao việc cho đồng nghiệp"
                >
                  <User size={20} />
                </button>
                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm shadow-indigo-200"
                >
                  <Plus size={24} />
                </button>
              </div>
            </div>
            
            <AnimatePresence>
              {showAssignee && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-3 pt-1 border-t border-slate-100 mt-1 flex items-center gap-3">
                    <Mail size={16} className="text-slate-400" />
                    <input
                      type="email"
                      value={assigneeEmail}
                      onChange={(e) => setAssigneeEmail(e.target.value)}
                      placeholder="Email đồng nghiệp (ví dụ: colleague@company.com)"
                      className="flex-1 text-sm outline-none text-slate-600 placeholder:text-slate-300 py-1"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6">
          {(['all', 'active', 'completed'] as FilterType[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                filter === f 
                  ? 'bg-indigo-100 text-indigo-700 shadow-sm' 
                  : 'text-slate-500 hover:bg-slate-200'
              }`}
            >
              {f === 'all' ? 'Tất cả' : f === 'active' ? 'Đang làm' : 'Đã xong'}
            </button>
          ))}
        </div>

        {/* Task List */}
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filteredTodos.length > 0 ? (
              filteredTodos.map((todo) => (
                <motion.div
                  key={todo.id}
                  layout
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                  className="group bg-white rounded-xl border border-slate-200/60 p-4 flex items-center justify-between shadow-sm hover:shadow-md transition-all duration-300"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <button 
                      onClick={() => toggleTodo(todo.id)}
                      className={`transition-colors duration-200 ${todo.completed ? 'text-indigo-500' : 'text-slate-300 hover:text-indigo-400'}`}
                    >
                      {todo.completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                    </button>
                    <div className="flex flex-col">
                      <span 
                        className={`text-lg transition-all duration-300 ${
                          todo.completed 
                            ? 'text-slate-400 line-through decoration-indigo-500/50' 
                            : 'text-slate-700'
                        }`}
                      >
                        {todo.text}
                      </span>
                      {todo.assigneeEmail && (
                        <div className="flex items-center gap-1.5 mt-1">
                          <div className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md text-[10px] font-semibold flex items-center gap-1 uppercase tracking-wider">
                            <User size={10} />
                            <span>Giao cho: {todo.assigneeEmail}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="opacity-0 group-hover:opacity-100 p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all duration-200"
                  >
                    <Trash2 size={18} />
                  </button>
                </motion.div>
              ))
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
              >
                <div className="bg-slate-200/50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ListTodo className="text-slate-400" size={32} />
                </div>
                <p className="text-slate-400 font-medium">Chưa có công việc nào ở đây.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Info */}
        {todos.length > 0 && (
          <footer className="mt-12 pt-6 border-t border-slate-200 flex justify-between items-center text-xs text-slate-400 font-medium uppercase tracking-widest">
            <div className="flex items-center gap-2">
              <LayoutGrid size={14} />
              <span>{todos.length} Tổng cộng</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle size={14} />
              <span>{stats.completed} Đã xong</span>
            </div>
          </footer>
        )}
      </div>
    </div>
  );
}

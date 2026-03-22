import { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { CheckSquare, Square, Trash2, Plus, ListTodo } from 'lucide-react';

export default function TodoList() {
  const { todos, addTodo, toggleTodo, deleteTodo } = useApp();
  const [newTodo, setNewTodo] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodo.trim()) return;
    await addTodo(newTodo.trim());
    setNewTodo('');
  };

  return (
    <div className="animate-in fade-in duration-500">
      <header className="sticky top-0 z-10 bg-[#e2e8f0]/80 dark:bg-[#11211f]/80 backdrop-blur-md border-b border-[#e2e8f0] dark:border-[#14b8a6]/10 px-4 py-4 flex items-center gap-2">
        <ListTodo className="text-[#14b8a6]" size={24} />
        <h1 className="text-xl font-bold tracking-tight text-[#14b8a6]">Todos</h1>
      </header>
      
      <main className="px-4 pt-6 pb-28 space-y-6 max-w-lg mx-auto">
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder="Add a new task..."
            className="flex-1 h-12 px-4 rounded-xl bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 text-sm outline-none focus:border-teal-500 transition-colors"
          />
          <button type="submit" disabled={!newTodo.trim()} className="h-12 px-4 bg-teal-500 text-white rounded-xl font-bold hover:brightness-110 disabled:opacity-50 transition-all">
            <Plus size={20} />
          </button>
        </form>

        <div className="space-y-2">
          {todos.length === 0 ? (
            <div className="text-center py-10 text-slate-500">
              <CheckSquare size={48} className="mx-auto mb-3 opacity-20" />
              <p>All caught up! Nothing to do.</p>
            </div>
          ) : (
            todos.map(todo => (
              <div key={todo.id} className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${todo.completed ? 'bg-slate-50 dark:bg-slate-800/20 border-slate-100 dark:border-slate-800/50' : 'bg-white dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/50'}`}>
                <button onClick={() => toggleTodo(todo.id)} className="text-teal-500 flex-shrink-0 transition-all active:scale-90">
                  {todo.completed ? <CheckSquare size={20} /> : <Square size={20} className="text-slate-400" />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium transition-all ${todo.completed ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>{todo.title}</p>
                </div>
                <button onClick={() => deleteTodo(todo.id)} className="text-slate-400 hover:text-rose-500 p-1 flex-shrink-0 transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

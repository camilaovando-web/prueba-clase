import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Trash2, 
  Check, 
  Search, 
  Calendar, 
  Sparkles, 
  Star, 
  CheckCircle2, 
  Circle, 
  Tag, 
  X, 
  Clock, 
  Edit2, 
  FolderOpen,
  CheckSquare
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Interfaces
interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: 'baja' | 'media' | 'alta';
  category: string;
  createdAt: number;
  dueDate?: string;
  pinned: boolean;
}

// Categories list with custom colors matching the BRAT style elements
const CATEGORIES = [
  { name: 'Trabajo', color: 'bg-black text-[#8ace00] border-black' },
  { name: 'Personal', color: 'bg-white text-black border-black' },
  { name: 'Estudio', color: 'bg-black text-white border-black' },
  { name: 'Hogar', color: 'bg-zinc-100 text-zinc-900 border-zinc-300' },
  { name: 'Salud', color: 'bg-[#8ace00]/10 text-black border-[#8ace00]' },
  { name: 'Otro', color: 'bg-zinc-200 text-zinc-800 border-zinc-400' },
];

const PRIORITIES = {
  baja: { name: 'Baja', color: 'text-zinc-600 bg-zinc-100 border-zinc-300', dot: 'bg-zinc-400' },
  media: { name: 'Media', color: 'text-black bg-[#8ace00]/20 border-black/40', dot: 'bg-[#8ace00]' },
  alta: { name: 'Alta!', color: 'text-white bg-black border-black', dot: 'bg-rose-500' },
};

export default function App() {
  // --- STATE ---
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem('gestor_tareas_diarias_brat');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [userName, setUserName] = useState<string>(() => {
    return localStorage.getItem('gestor_tareas_username_brat') || 'Camila';
  });

  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(userName);

  // Form states
  const [newTitle, setNewTitle] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<'baja' | 'media' | 'alta'>('baja');
  const [selectedCategory, setSelectedCategory] = useState('Personal');
  const [dueDate, setDueDate] = useState('');

  // Filters and Search
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [sortBy, setSortBy] = useState<'createdAt' | 'priority' | 'pinned'>('pinned');

  // Attitude / advice rotating state
  const [tipIndex, setTipIndex] = useState(0);

  const tips = [
    "i'm so brat. Haz tu lista bailando tus tracks favoritos.",
    "El hábito hace al maestro. Marca tus tareas listas para sentir la satisfacción.",
    "Utiliza prioridades. Haz siempre la tarea de prioridad alta terminándola bien temprano.",
    "¡Divide y vencerás! Si una tarea se siente gigante, sepárala en mini pasos hoy.",
    "365 partygirl. Balancea la fiesta tachando primero tus compromisos clave.",
  ];

  // --- ACTIONS ---
  useEffect(() => {
    localStorage.setItem('gestor_tareas_diarias_brat', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('gestor_tareas_username_brat', userName);
  }, [userName]);

  // Rotate tips occasionally
  useEffect(() => {
    const interval = setInterval(() => {
      setTipIndex((prev) => (prev + 1) % tips.length);
    }, 9000);
    return () => clearInterval(interval);
  }, []);

  // Format Greeting based on local time
  const greetingText = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return '¡buenos días';
    if (hour < 19) return '¡buenas tardes';
    return '¡buenas noches';
  }, []);

  // Format friendly current date
  const friendlyDate = useMemo(() => {
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long' 
    };
    const dateStr = new Date().toLocaleDateString('es-ES', options);
    return dateStr.toLowerCase();
  }, []);

  // Add Task
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newTask: Task = {
      id: crypto.randomUUID(),
      title: newTitle.trim(),
      completed: false,
      priority: selectedPriority,
      category: selectedCategory,
      createdAt: Date.now(),
      dueDate: dueDate || undefined,
      pinned: false,
    };

    setTasks((prev) => [newTask, ...prev]);
    setNewTitle('');
    setDueDate('');
    setSelectedPriority('baja');
  };

  // Toggle Complete Task
  const toggleTaskComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  // Toggle Pin Task
  const toggleTaskPin = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, pinned: !t.pinned } : t))
    );
  };

  // Delete Task
  const deleteTask = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // Clear Completed Tasks
  const clearCompleted = () => {
    if (window.confirm('¿Deseas eliminar todas las tareas completadas?')) {
      setTasks((prev) => prev.filter((t) => !t.completed));
    }
  };

  // Reset all tasks
  const resetAllTasks = () => {
    if (window.confirm('¿Deseas borrar absolutamente TODAS las tareas?')) {
      setTasks([]);
    }
  };

  // Save modified user name
  const saveName = () => {
    if (tempName.trim()) {
      setUserName(tempName.trim());
    }
    setIsEditingName(false);
  };

  // Preload default Tasks
  const loadExampleTasks = () => {
    const exampleTasks: Task[] = [
      {
        id: '1',
        title: 'Planificar el itinerario y metas de la semana',
        completed: false,
        priority: 'media',
        category: 'Trabajo',
        createdAt: Date.now() - 3600000 * 2,
        pinned: true,
      },
      {
        id: '2',
        title: 'Completar el reporte de objetivos personales',
        completed: false,
        priority: 'alta',
        category: 'Personal',
        createdAt: Date.now() - 3600000 * 5,
        dueDate: new Date().toISOString().split('T')[0],
        pinned: false,
      },
      {
        id: '3',
        title: 'Rutina de estiramientos corporales 15 min',
        completed: true,
        priority: 'baja',
        category: 'Salud',
        createdAt: Date.now() - 3600000 * 12,
        pinned: false,
      }
    ];
    setTasks(exampleTasks);
  };

  // --- STATS ---
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const highPriorityCount = tasks.filter((t) => !t.completed && t.priority === 'alta').length;
    const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, completed, pending, highPriorityCount, progressPercent };
  }, [tasks]);

  // --- FILTERED & SORTED TASKS ---
  const processedTasks = useMemo(() => {
    let result = tasks.filter((task) => {
      if (activeFilter === 'pending' && task.completed) return false;
      if (activeFilter === 'completed' && !task.completed) return false;

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        return (
          task.title.toLowerCase().includes(query) ||
          task.category.toLowerCase().includes(query)
        );
      }
      return true;
    });

    result.sort((a, b) => {
      if (a.pinned !== b.pinned) {
        return a.pinned ? -1 : 1;
      }
      if (sortBy === 'priority') {
        const priorityWeight = { alta: 3, media: 2, baja: 1 };
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      }
      return b.createdAt - a.createdAt;
    });

    return result;
  }, [tasks, activeFilter, searchQuery, sortBy]);

  return (
    <div className="min-h-screen bg-[#8ace00] text-black font-sans selection:bg-black selection:text-[#8ace00] pb-24 px-4 pt-6 md:pt-12 transition-colors duration-300">
      <div className="max-w-4xl mx-auto">
        
        {/* --- ALBUM COVER TYPE HERO BANNER --- */}
        <div className="text-center mb-8 bg-black text-[#8ace00] p-8 rounded-none border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
          <div className="absolute top-2 left-3 flex items-center gap-1.5 text-[10px] font-mono tracking-widest text-zinc-400">
            <span>charlixcx - brat style enabled</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter text-[#8ace00] lowercase select-none my-6 font-sans blur-[0.4px] hover:blur-none transition-all duration-300">
            gestor de tareas
          </h1>

          <p className="font-mono text-xs md:text-sm tracking-wider uppercase text-zinc-300">
            {stats.total === 0 
              ? 'lista limpia'
              : stats.pending === 0 
                ? 'todas las tareas completadas 🎉'
                : `tienes ${stats.pending} tareas pendientes`
            }
          </p>
        </div>

        {/* --- HEADER CONTROLS --- */}
        <header className="bg-white border-4 border-black p-6 mb-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] rounded-none">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500 block">
                {friendlyDate}
              </p>
              
              <div className="flex items-center gap-2 mt-1">
                {isEditingName ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && saveName()}
                      className="text-2xl font-bold bg-zinc-100 border-2 border-black rounded-none px-2.5 py-0.5 focus:outline-none focus:ring-0 text-black max-w-[180px]"
                      autoFocus
                    />
                    <button 
                      onClick={saveName}
                      className="p-1 px-3 bg-black text-[#8ace00] font-bold text-xs uppercase hover:bg-zinc-950 transition"
                    >
                      Ok
                    </button>
                    <button 
                      onClick={() => setIsEditingName(false)}
                      className="p-1 text-zinc-400 hover:text-black transition"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <h2 className="text-2xl md:text-3xl font-extrabold text-black lowercase flex items-center gap-1.5">
                    {greetingText}, <span>{userName}</span>
                    <button
                      onClick={() => { setTempName(userName); setIsEditingName(true); }}
                      className="p-1 text-zinc-400 hover:text-black transition cursor-pointer"
                      title="Definir nombre"
                    >
                      <span className="text-xs font-mono underline">[editar]</span>
                    </button>
                  </h2>
                )}
              </div>
              <p className="text-zinc-650 text-xs mt-1 font-mono">
                {stats.total === 0 
                  ? 'sin metas de momento. agrega una para empezar.'
                  : stats.pending === 0 
                    ? '¡increíble! has completado todas las metas propuestas para hoy.'
                    : `te restan ${stats.pending} tareas para finalizar la jornada.`
                }
              </p>
            </div>

            {/* PROGRESS BOX */}
            <div className="bg-[#8ace00] border-4 border-black p-4 text-black min-w-[200px] shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex justify-between items-center mb-1">
                <span className="font-mono text-xs font-bold uppercase tracking-wider">Progreso</span>
                <span className="font-mono text-xs font-bold">{stats.progressPercent}%</span>
              </div>
              <div className="w-full bg-black h-4 border-2 border-black">
                <div 
                  className="bg-white h-full transition-all duration-500" 
                  style={{ width: `${stats.progressPercent}%` }}
                ></div>
              </div>
              <div className="text-[10px] font-mono mt-1 text-right">
                {stats.completed} de {stats.total} hechas
              </div>
            </div>
          </div>

          {/* rotating tips ticker */}
          <div className="mt-5 pt-3 border-t-2 border-black flex items-center gap-2 text-xs text-black font-mono">
            <Sparkles size={14} className="shrink-0 text-black animate-pulse" />
            <AnimatePresence mode="wait">
              <motion.span
                key={tipIndex}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="inline-block lowercase"
              >
                <strong>consejo brat:</strong> {tips[tipIndex]}
              </motion.span>
            </AnimatePresence>
          </div>
        </header>

        {/* --- GRID SYSTEM: FORM & TASK LISTS --- */}
        <main className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          
          {/* LEFT CREATOR MODULE */}
          <div className="md:col-span-5 bg-white border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] rounded-none">
            <h3 className="text-lg font-black tracking-tight uppercase flex items-center gap-2 text-black border-b-2 border-black pb-2 mb-4">
              <CheckSquare size={18} className="text-black" />
              Nueva Tarea
            </h3>

            <form onSubmit={handleAddTask} className="space-y-4">
              <div>
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-1">
                  ¿Qué vas a lograr hoy?
                </label>
                <input
                  type="text"
                  placeholder="Ej: Completar el reporte bimestral..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-zinc-50 border-2 border-black p-3 text-sm focus:outline-none focus:bg-white text-black font-medium rounded-none placeholder:text-zinc-400"
                  maxLength={100}
                  required
                />
              </div>

              {/* Priority Selector */}
              <div>
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-1">
                  Prioridad
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['baja', 'media', 'alta'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setSelectedPriority(p)}
                      className={`text-slate-950 text-xs font-mono py-2 border-2 border-black transition cursor-pointer text-center rounded-none ${
                        selectedPriority === p
                          ? 'bg-black text-[#8ace00] font-black'
                          : 'bg-white text-black hover:bg-zinc-100'
                      }`}
                    >
                      {p.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Predefined Categories */}
              <div>
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-1">
                  Categoría
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.name}
                      type="button"
                      onClick={() => setSelectedCategory(cat.name)}
                      className={`text-[10px] font-mono px-3 py-1.5 border-2 border-black transition cursor-pointer rounded-none uppercase ${
                        selectedCategory === cat.name
                          ? 'bg-black text-[#8ace00] font-bold'
                          : 'bg-zinc-50 text-zinc-700 bg-white hover:bg-zinc-100'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Due Date (Optional) */}
              <div>
                <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-1">
                  Fecha Límite (Opcional)
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full text-black font-mono text-xs bg-white border-2 border-black p-2.5 rounded-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full bg-black text-[#8ace00] font-black uppercase text-sm py-3 border-2 border-black hover:bg-zinc-900 transition-all shadow-[3px_3px_0px_0px_rgba(138,206,0,1)] active:translate-y-0.5 flex items-center justify-center gap-1.5 cursor-pointer rounded-none"
              >
                <Plus size={16} />
                Agregar Tarea
              </button>
            </form>

            <div className="mt-5 pt-4 border-t-2 border-zinc-250 flex items-center justify-between text-xs text-zinc-500">
              <span className="font-mono">¿Sin inspiración?</span>
              <button 
                onClick={loadExampleTasks} 
                className="text-black hover:underline font-mono font-bold flex items-center gap-1 transition cursor-pointer"
              >
                [Cargar demostración]
              </button>
            </div>
          </div>

          {/* RIGHT ACTION COLUMN */}
          <div className="md:col-span-7 space-y-4">
            
            {/* Filter and Search Bar */}
            <div className="bg-white border-4 border-black p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] rounded-none space-y-3">
              {/* Search */}
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-black" />
                <input
                  type="text"
                  placeholder="Buscar tarea o categoría..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-zinc-50 text-black text-xs font-mono rounded-none pl-9 pr-8 py-2.5 border-2 border-black focus:outline-none focus:bg-white"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-black cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Filter Tabs & Sorting Select */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                {/* Tabs */}
                <div className="flex bg-zinc-100 p-0.5 border-2 border-black rounded-none">
                  {(['all', 'pending', 'completed'] as const).map((filter) => {
                    const label = filter === 'all' ? 'Todas' : filter === 'pending' ? 'Pendientes' : 'Completas';
                    return (
                      <button
                        key={filter}
                        onClick={() => setActiveFilter(filter)}
                        className={`px-3 py-1 text-xs font-mono transition-colors uppercase cursor-pointer ${
                          activeFilter === filter
                            ? 'bg-black text-[#8ace00] font-bold'
                            : 'text-zinc-600 hover:text-black'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                {/* Sort selector */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-zinc-500 font-mono uppercase">Orden:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-white text-black font-mono text-xs px-2 py-1 border-2 border-black rounded-none outline-none cursor-pointer"
                  >
                    <option value="pinned">favoritas primero</option>
                    <option value="createdAt">recientes</option>
                    <option value="priority">prioridad alta</option>
                  </select>
                </div>
              </div>
            </div>

            {/* MAIN TASKS BOARD */}
            <div className="bg-white border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] rounded-none min-h-[350px]">
              
              <div className="flex justify-between items-center border-b-2 border-black pb-2 mb-4">
                <h4 className="font-mono text-xs font-bold text-black uppercase tracking-wider">
                  Listado de tareas ({processedTasks.length})
                </h4>
                
                {stats.total > 0 && (
                  <div className="flex items-center gap-1.5 font-mono text-[11px]">
                    <button
                      onClick={clearCompleted}
                      className="text-rose-600 hover:underline cursor-pointer"
                    >
                      [limpiar hechas]
                    </button>
                    <span className="text-zinc-350">/</span>
                    <button
                      onClick={resetAllTasks}
                      className="text-zinc-400 hover:text-black hover:underline cursor-pointer"
                    >
                      [borrar todo]
                    </button>
                  </div>
                )}
              </div>

              {/* Tasks mapping space */}
              <div className="space-y-2.5">
                <AnimatePresence mode="popLayout">
                  {processedTasks.length > 0 ? (
                    processedTasks.map((task) => {
                      const matchedCat = CATEGORIES.find(c => c.name === task.category) || CATEGORIES[5];
                      const prioInfo = PRIORITIES[task.priority];

                      return (
                        <motion.div
                          key={task.id}
                          layout
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, x: -10 }}
                          transition={{ duration: 0.15 }}
                          onClick={() => toggleTaskComplete(task.id)}
                          className={`flex items-start gap-3 p-3.5 border-2 border-black transition-all cursor-pointer rounded-none ${
                            task.completed
                              ? 'bg-zinc-100 text-zinc-400 border-zinc-200 opacity-65'
                              : 'bg-white hover:bg-[#8ace00]/5'
                          } ${task.pinned && !task.completed ? 'bg-[#8ace00]/10 border-[#8ace00]' : ''}`}
                        >
                          {/* Checked Checkbox */}
                          <div className="mt-0.5 shrink-0 transition-transform active:scale-95">
                            {task.completed ? (
                              <div className="w-5 h-5 bg-black border-2 border-black flex items-center justify-center text-[#8ace00]">
                                <Check size={14} strokeWidth={3} />
                              </div>
                            ) : (
                              <div className="w-5 h-5 bg-white border-2 border-black"></div>
                            )}
                          </div>

                          {/* Task Content text */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className={`text-sm tracking-tight break-words font-bold select-none leading-tight ${
                                task.completed ? 'line-through text-zinc-400' : 'text-black'
                              }`}>
                                {task.title}
                              </p>
                            </div>

                            {/* Badges metadata row */}
                            <div className="flex flex-wrap items-center gap-1.5 mt-2 font-mono text-[9px] uppercase">
                              <span className={`px-2 py-0.5 border border-black ${matchedCat.color}`}>
                                {task.category}
                              </span>

                              <span className={`px-2 py-0.5 border ${prioInfo.color}`}>
                                {prioInfo.name}
                              </span>

                              {task.dueDate && (
                                <span className="text-zinc-650 bg-zinc-100 border border-zinc-300 px-1.5 py-0.5 flex items-center gap-0.5 lowercase">
                                  <Clock size={8} />
                                  Vence: {task.dueDate}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Quick action buttons */}
                          <div className="flex items-center gap-1 shrink-0">
                            {/* Pin favorite button */}
                            <button
                              onClick={(e) => toggleTaskPin(task.id, e)}
                              className={`p-1 hover:bg-zinc-100 border border-transparent hover:border-black rounded-none ${
                                task.pinned ? 'text-amber-500' : 'text-zinc-300 hover:text-black'
                              }`}
                              title={task.pinned ? 'Quitar destacada' : 'Destacar arriba'}
                            >
                              <Star size={13} className={task.pinned ? 'fill-amber-400 text-amber-500' : ''} />
                            </button>

                            {/* Trash button */}
                            <button
                              onClick={(e) => deleteTask(task.id, e)}
                              className="p-1 hover:bg-rose-100 text-zinc-300 hover:text-rose-600 border border-transparent hover:border-rose-450"
                              title="Borrar tarea"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </motion.div>
                      );
                    })
                  ) : (
                    // empty state
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-center py-12 px-2"
                    >
                      <div className="w-16 h-16 bg-[#8ace00]/40 border-4 border-black flex items-center justify-center mx-auto mb-3">
                        <span className="font-mono font-black text-xl text-black">?</span>
                      </div>
                      <h5 className="text-black font-extrabold text-sm uppercase font-mono tracking-wider">
                        {searchQuery ? 'sin coincidencias' : 'lista vacía'}
                      </h5>
                      <p className="text-zinc-600 text-xs mt-1.5 max-w-[280px] mx-auto leading-relaxed font-mono">
                        {searchQuery 
                          ? 'no se encontraron tareas que coincidan con tu búsqueda.' 
                          : 'no tienes tareas programadas para esta sección. ¿quieres agregar una o cargar la demostración?'}
                      </p>
                      
                      {searchQuery ? (
                        <button
                          onClick={() => setSearchQuery('')}
                          className="mt-4 text-xs bg-black text-[#8ace00] font-mono py-1.5 px-3 border-2 border-black uppercase font-bold"
                        >
                          [limpiar búsqueda]
                        </button>
                      ) : (
                        stats.total === 0 && (
                          <button
                            onClick={loadExampleTasks}
                            className="mt-4 text-xs bg-black text-[#8ace00] font-mono py-1.5 px-3 border-2 border-black uppercase font-bold cursor-pointer"
                          >
                            [cargar demos]
                          </button>
                        )
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </div>

          </div>

        </main>
      </div>
    </div>
  );
}

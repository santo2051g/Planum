import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie
} from 'recharts';
import { 
  CheckCircle, Clock, Plus, BrainCircuit, Calendar, Filter, ChevronRight, AlertCircle, Trash2, Edit2
} from 'lucide-react';
import AuthContext from '../context/AuthContext';
import { format, isToday, isWithinInterval, startOfWeek, endOfWeek } from 'date-fns';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSchedule, setAiSchedule] = useState('');
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    subject: '',
    deadline: format(new Date(), 'yyyy-MM-dd'),
    priority: 'Medium'
  });

  const [filter, setFilter] = useState({
    subject: 'all',
    priority: 'all',
    status: 'all'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [tasksRes, subjectsRes] = await Promise.all([
        axios.get('/api/tasks'),
        axios.get('/api/subjects')
      ]);
      setTasks(tasksRes.data);
      setSubjects(subjectsRes.data);
    } catch (error) {
      console.error('Fetch data error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/tasks', newTask);
      setIsAddingTask(false);
      setNewTask({ title: '', description: '', subject: '', deadline: format(new Date(), 'yyyy-MM-dd'), priority: 'Medium' });
      fetchData();
    } catch (error) {
      console.error('Add task error:', error);
    }
  };

  const toggleTaskStatus = async (taskId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
      await axios.put(`/api/tasks/${taskId}`, { status: newStatus });
      fetchData();
    } catch (error) {
      console.error('Toggle task error:', error);
    }
  };

  const generateAiSchedule = async () => {
    setIsAiLoading(true);
    try {
      const { data } = await axios.get('/api/ai/schedule');
      setAiSchedule(data.schedule);
    } catch (error) {
      console.error('AI schedule error:', error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const deleteTask = async (id) => {
      try {
          await axios.delete(`/api/tasks/${id}`);
          fetchData();
      } catch (error) {
          console.error('Delete task error:', error);
      }
  };

  // Recharts Data Transformation
  const getSubjectStats = () => {
    const stats = subjects.map(sub => ({
      name: sub.name,
      value: tasks.filter(t => t.subject?._id === sub._id).length,
      color: sub.colorTag
    }));
    return stats.filter(s => s.value > 0);
  };

  const getWeeklyStats = () => {
    const last7Days = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayName = format(d, 'EEE');
      const completed = tasks.filter(t => t.status === 'completed' && format(new Date(t.updatedAt), 'yyyy-MM-dd') === format(d, 'yyyy-MM-dd')).length;
      return { name: dayName, completed };
    }).reverse();
    return last7Days;
  };

  const filteredTasks = tasks.filter(t => {
    const subjectMatch = filter.subject === 'all' || t.subject?._id === filter.subject;
    const priorityMatch = filter.priority === 'all' || t.priority === filter.priority;
    const statusMatch = filter.status === 'all' || t.status === filter.status;
    return subjectMatch && priorityMatch && statusMatch;
  });

  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const completedTasks = tasks.filter(t => t.status === 'completed');
  const completionRate = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  if (loading) return <div className="min-h-screen flex items-center justify-center text-nolan-gold tracking-widest animate-pulse">SYNCHRONIZING...</div>;

  return (
    <div className="pt-24 px-6 pb-12 max-w-7xl mx-auto space-y-10">
      
      {/* Header Banner - Cinema Scope */}
      <div className="relative h-64 w-full bg-pure-black overflow-hidden nolan-panel p-10 flex flex-col justify-end">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-dark-bg to-transparent opacity-60"></div>
        <div className="z-10 animate-cinematic">
          <h2 className="text-4xl text-white mb-2 uppercase tracking-[0.2em]">{user?.studyMode === 'Academic' ? 'Academic Command' : 'Strategic Initiative'}</h2>
          <p className="text-nolan-gold/70 uppercase text-xs tracking-widest">Protocol Version 1.0.4 - Logged as {user?.name}</p>
        </div>
        <div className="absolute top-10 right-10 flex items-center gap-8 text-right z-10">
          <div>
            <div className="text-3xl font-headings text-white">{tasks.length}</div>
            <div className="text-[10px] text-nolan-gold uppercase tracking-[0.2em]">Total Tasks</div>
          </div>
          <div className="w-px h-10 bg-white/10"></div>
          <div>
            <div className="text-3xl font-headings text-nolan-blue">{completionRate}%</div>
            <div className="text-[10px] text-nolan-gold uppercase tracking-[0.2em]">Efficiency</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Stats & AI */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Progress Overview */}
          <div className="nolan-panel p-6 space-y-4">
            <h3 className="text-xs uppercase tracking-widest text-nolan-gold flex items-center gap-2">
              <Clock size={14}/> Temporal Matrix
            </h3>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={getWeeklyStats()}>
                  <XAxis dataKey="name" stroke="#666" fontSize={10} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1F2833', border: '1px solid rgba(255,255,255,0.1)', fontSize: '10px' }}
                    itemStyle={{ color: '#C5A880' }}
                  />
                  <Bar dataKey="completed" fill="#C5A880" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[10px] text-white/40 text-center uppercase tracking-[0.1em]">Weekly Productivity Overview</p>
          </div>

          {/* AI Scheduler */}
          <div className="nolan-panel p-6 space-y-4 border-nolan-blue/30 bg-nolan-blue/5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs uppercase tracking-widest text-nolan-blue flex items-center gap-2">
                <BrainCircuit size={16}/> AI Synchronizer
              </h3>
              <button 
                onClick={generateAiSchedule}
                disabled={isAiLoading}
                className="text-[10px] uppercase tracking-widest bg-nolan-blue text-pure-black px-3 py-1 font-bold hover:brightness-110 disabled:opacity-50 transition-all"
              >
                {isAiLoading ? 'Analyzing...' : 'Generate Plan'}
              </button>
            </div>
            {aiSchedule ? (
              <div className="max-h-[300px] overflow-y-auto text-xs text-white/80 leading-relaxed pr-2 customized-scrollbar prose prose-invert prose-xs">
                 <div dangerouslySetInnerHTML={{ __html: aiSchedule.replace(/\n/g, '<br/>') }} />
              </div>
            ) : (
              <div className="h-[100px] flex flex-col items-center justify-center text-center">
                <AlertCircle size={20} className="text-nolan-blue/30 mb-2" />
                <p className="text-[10px] uppercase tracking-widest text-nolan-blue/40">Awaiting System Trigger</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Task Management */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Controls & Filter */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsAddingTask(true)}
                className="btn-nolan text-[10px] flex items-center gap-2"
              >
                <Plus size={14} /> New Objective
              </button>
              
              <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 border border-white/10">
                <Filter size={12} className="text-nolan-gold" />
                <select 
                  className="bg-transparent text-[10px] uppercase tracking-widest text-white focus:outline-none"
                  value={filter.subject}
                  onChange={(e) => setFilter({ ...filter, subject: e.target.value })}
                >
                  <option value="all">Every Subject</option>
                  {subjects.map(sh => (
                    <option key={sh._id} value={sh._id} className="bg-dark-bg">{sh.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex bg-white/5 p-1 border border-white/5">
                {['pending', 'completed', 'all'].map(s => (
                  <button 
                    key={s}
                    onClick={() => setFilter({ ...filter, status: s })}
                    className={`px-3 py-1 text-[10px] uppercase tracking-widest transition-all ${filter.status === s ? 'bg-nolan-gold text-pure-black font-bold' : 'text-light-gray/40 hover:text-white'}`}
                  >
                    {s}
                  </button>
                ))}
            </div>
          </div>

          {/* New Task Form Overlay */}
          {isAddingTask && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-pure-black/90 backdrop-blur-sm p-4">
              <div className="w-full max-w-xl nolan-panel p-8 space-y-8 animate-cinematic">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl uppercase tracking-widest text-nolan-gold">New Objective Activation</h3>
                  <button onClick={() => setIsAddingTask(false)} className="text-white/40 hover:text-white">&times; Cancel</button>
                </div>
                <form onSubmit={handleAddTask} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[10px] uppercase tracking-widest text-nolan-gold mb-1">Subject</label>
                        <select 
                          className="nolan-input !bg-dark-panel/40" 
                          value={newTask.subject}
                          onChange={(e) => setNewTask({ ...newTask, subject: e.target.value })}
                          required
                        >
                          <option value="">Select Domain</option>
                          {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-widest text-nolan-gold mb-1">Priority</label>
                        <select 
                          className="nolan-input"
                          value={newTask.priority}
                          onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-widest text-nolan-gold mb-1">Deadline</label>
                        <input 
                          type="date" 
                          className="nolan-input"
                          value={newTask.deadline}
                          onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
                          required 
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[10px] uppercase tracking-widest text-nolan-gold mb-1">Objective Title</label>
                        <input 
                          type="text" 
                          className="nolan-input"
                          placeholder="What needs to be done?"
                          value={newTask.title}
                          onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                          required 
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-widest text-nolan-gold mb-1">Analysis (Description)</label>
                        <textarea 
                          className="nolan-input h-[115px] resize-none"
                          placeholder="Target details..."
                          value={newTask.description}
                          onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                  <button type="submit" className="w-full btn-nolan-filled">Deploy Objective</button>
                </form>
              </div>
            </div>
          )}

          {/* Tasks List */}
          <div className="space-y-4">
            {filteredTasks.length > 0 ? (
              filteredTasks.sort((a,b) => new Date(a.deadline) - new Date(b.deadline)).map((task) => (
                <div 
                  key={task._id} 
                  className={`flex items-center gap-4 nolan-panel p-4 hover:border-white/20 transition-all ${task.status === 'completed' ? 'opacity-40 grayscale' : 'animate-cinematic'}`}
                  style={{ borderLeft: `4px solid ${task.subject?.colorTag || '#45A29E'}` }}
                >
                  <button 
                    onClick={() => toggleTaskStatus(task._id, task.status)}
                    className={`w-6 h-6 border-2 flex items-center justify-center transition-all ${task.status === 'completed' ? 'bg-nolan-gold border-nolan-gold' : 'border-white/20 hover:border-nolan-gold'}`}
                  >
                    {task.status === 'completed' && <CheckCircle size={14} className="text-pure-black" />}
                  </button>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h4 className={`text-sm uppercase tracking-widest ${task.status === 'completed' ? 'line-through' : ''}`}>
                        {task.title}
                      </h4>
                      <span className={`text-[8px] px-2 py-0.5 border border-white/20 rounded-full font-bold uppercase ${
                        task.priority === 'High' ? 'text-red-500 border-red-500/20' : 
                        task.priority === 'Medium' ? 'text-yellow-500 border-yellow-500/20' : 
                        'text-green-500 border-green-500/20'
                      }`}>
                        {task.priority}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-1">
                      <div className="flex items-center gap-1 text-[10px] text-white/40 uppercase tracking-widest">
                        <BookOpen size={10} /> {task.subject?.name || 'Unassigned'}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-white/40 uppercase tracking-widest font-bold">
                        <Calendar size={10} /> {format(new Date(task.deadline), 'MMM dd, yyyy')}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => deleteTask(task._id)} className="text-white/20 hover:text-red-500 transition-colors">
                        <Trash2 size={14} />
                      </button>
                  </div>

                  <div className="text-right">
                    <button 
                      onClick={() => toggleTaskStatus(task._id, task.status)}
                      className={`text-[10px] uppercase tracking-widest font-bold ${task.status === 'completed' ? 'text-nolan-gold' : 'text-white/40 hover:text-white'}`}
                    >
                      {task.status === 'completed' ? 'Retract' : 'Verify'}
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-[300px] border-2 border-dashed border-white/5 nolan-panel">
                 <AlertCircle size={32} className="text-white/10 mb-4" />
                 <p className="text-xs uppercase tracking-widest text-white/40">No active objectives detected</p>
                 <button onClick={() => setIsAddingTask(true)} className="mt-4 text-nolan-gold text-[10px] uppercase tracking-widest hover:underline decoration-2 underline-offset-4">Initiate Deployment &rarr;</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const BookOpen = ({ size, className }) => <BookOpenIcon size={size} className={className} />;
import { BookOpen as BookOpenIcon } from 'lucide-react';

export default Dashboard;

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Trash2, Edit2, LayoutGrid, List } from 'lucide-react';

const SubjectsPage = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddingSubject, setIsAddingSubject] = useState(false);
  const [newSubject, setNewSubject] = useState({ name: '', colorTag: '#45A29E' });

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const { data } = await axios.get('/api/subjects');
      setSubjects(data);
    } catch (error) {
      console.error('Fetch subjects error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/subjects', newSubject);
      setIsAddingSubject(false);
      setNewSubject({ name: '', colorTag: '#45A29E' });
      fetchSubjects();
    } catch (error) {
      console.error('Add subject error:', error);
    }
  };

  const deleteSubject = async (id) => {
    if (window.confirm('WARNING: All data associated with this domain will be erased. Proceed?')) {
      try {
        await axios.delete(`/api/subjects/${id}`);
        fetchSubjects();
      } catch (error) {
        console.error('Delete subject error:', error);
      }
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-nolan-gold tracking-widest animate-pulse">SYNCHRONIZING...</div>;

  return (
    <div className="pt-24 px-6 pb-12 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-12">
        <div className="animate-cinematic">
          <h2 className="text-3xl font-headings text-white uppercase tracking-widest">DOMAIN ARCHIVE</h2>
          <p className="text-nolan-gold/70 uppercase text-[10px] tracking-widest mt-1">Manage core study subjects and protocols</p>
        </div>
        <button 
          onClick={() => setIsAddingSubject(true)}
          className="btn-nolan-filled flex items-center gap-2 text-xs"
        >
          <Plus size={16} /> New Domain
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map((sub) => (
          <div key={sub._id} className="nolan-panel p-6 group transition-all hover:border-nolan-gold animate-cinematic">
            <div className="flex items-center justify-between mb-6">
              <div 
                className="w-12 h-1.5 rounded-full" 
                style={{ backgroundColor: sub.colorTag }}
              ></div>
              <button 
                onClick={() => deleteSubject(sub._id)}
                className="text-white/10 group-hover:text-red-500/60 transition-colors"
                title="Dismantle Domain"
              >
                <Trash2 size={16} />
              </button>
            </div>
            
            <h3 className="text-lg uppercase tracking-[0.2em] mb-2">{sub.name}</h3>
            <div className="flex items-center justify-between mt-8">
              <div className="text-[10px] uppercase tracking-widest text-white/40">Status: Integrated</div>
              <div 
                className="text-[10px] uppercase tracking-widest font-bold px-2 py-1 border border-white/10"
                style={{ color: sub.colorTag }}
              >
                {sub.colorTag}
              </div>
            </div>
          </div>
        ))}

        {subjects.length === 0 && (
          <div className="col-span-full h-64 border-2 border-dashed border-white/5 flex flex-col items-center justify-center nolan-panel">
            <LayoutGrid size={32} className="text-white/10 mb-4" />
            <p className="text-xs uppercase tracking-widest text-white/40">No study domains identified</p>
            <button onClick={() => setIsAddingSubject(true)} className="mt-4 text-nolan-gold text-[10px] uppercase tracking-widest hover:underline decoration-2-offset-4">Register Domain &rarr;</button>
          </div>
        )}
      </div>

      {isAddingSubject && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-pure-black/90 backdrop-blur-sm p-4">
          <div className="w-full max-w-md nolan-panel p-8 space-y-8 animate-cinematic">
            <div className="flex items-center justify-between">
              <h3 className="text-xl uppercase tracking-widest text-nolan-gold">New Domain Deployment</h3>
              <button onClick={() => setIsAddingSubject(false)} className="text-white/40 hover:text-white">&times;</button>
            </div>
            <form onSubmit={handleAddSubject} className="space-y-6">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-nolan-gold mb-1">Domain Name</label>
                <input 
                  type="text" 
                  className="nolan-input"
                  placeholder="e.g. Physics, Law, Aptitude"
                  value={newSubject.name}
                  onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })}
                  required 
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-nolan-gold mb-2">Protocol Identification (Color)</label>
                <div className="flex flex-wrap gap-3">
                  {['#C5A880', '#45A29E', '#E53E3E', '#38A169', '#3182CE', '#805AD5'].map(c => (
                    <button 
                      key={c}
                      type="button"
                      onClick={() => setNewSubject({ ...newSubject, colorTag: c })}
                      className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${newSubject.colorTag === c ? 'border-white scale-110' : 'border-transparent'}`}
                      style={{ backgroundColor: c }}
                    ></button>
                  ))}
                  <input 
                      type="color" 
                      className="w-8 h-8 bg-transparent border-0 cursor-pointer"
                      value={newSubject.colorTag}
                      onChange={(e) => setNewSubject({...newSubject, colorTag: e.target.value})}
                  />
                </div>
              </div>
              <button type="submit" className="w-full btn-nolan-filled mt-4">Execute Integration</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubjectsPage;

import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    studyMode: 'Academic'
  });
  const [error, setError] = useState('');
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await register(formData.name, formData.email, formData.password, formData.studyMode);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen relative overflow-hidden bg-pure-black px-4">
      <div className="absolute inset-0 bg-gradient-to-tr from-dark-bg via-pure-black to-dark-panel opacity-80" />
      <div className="absolute bottom-0 left-0 w-1/2 h-full bg-nolan-gold opacity-5 blur-[100px] rounded-full -translate-x-1/2" />
      
      <div className="z-10 w-full max-w-md p-8 nolan-panel animate-cinematic">
        <div className="text-center mb-8">
          <h1 className="text-4xl mb-2">INITIALIZE</h1>
          <p className="text-nolan-gold tracking-[0.2em] text-xs uppercase">New Protocol Activation</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border-l-4 border-red-500 p-4 mb-6 text-red-500 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs uppercase tracking-widest text-nolan-gold mb-1">Full Name</label>
            <input 
              type="text" 
              className="nolan-input" 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required 
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest text-nolan-gold mb-1">Email</label>
            <input 
              type="email" 
              className="nolan-input" 
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required 
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest text-nolan-gold mb-1">Password</label>
            <input 
              type="password" 
              className="nolan-input" 
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required 
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest text-nolan-gold mb-1">Study Mode</label>
            <div className="flex gap-4 mt-2">
              <button 
                type="button"
                onClick={() => setFormData({ ...formData, studyMode: 'Academic' })}
                className={`flex-1 py-2 text-xs uppercase tracking-widest border-2 border-white/20 transition-all duration-300 ${formData.studyMode === 'Academic' ? 'border-nolan-gold text-nolan-gold bg-white/5' : 'text-light-gray/50'}`}
              >
                Academic
              </button>
              <button 
                type="button"
                onClick={() => setFormData({ ...formData, studyMode: 'Competitive' })}
                className={`flex-1 py-2 text-xs uppercase tracking-widest border-2 border-white/20 transition-all duration-300 ${formData.studyMode === 'Competitive' ? 'border-nolan-gold text-nolan-gold bg-white/5' : 'text-light-gray/50'}`}
              >
                Competitive
              </button>
            </div>
          </div>
          <button type="submit" className="w-full btn-nolan-filled mt-6">
            Register Agent
          </button>
        </form>

        <p className="text-center mt-8 text-xs text-light-gray/60 tracking-widest uppercase">
          Already active? <Link to="/login" className="text-nolan-gold hover:underline decoration-nolan-gold decoration-2">Resume Session</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;

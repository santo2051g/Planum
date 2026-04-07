import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(email, password);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen relative overflow-hidden bg-pure-black">
      {/* Background Decorative Element */}
      <div className="absolute inset-0 bg-gradient-to-br from-dark-bg via-pure-black to-dark-panel opacity-80" />
      <div className="absolute top-0 right-0 w-1/2 h-full bg-nolan-blue opacity-5 blur-[100px] rounded-full translate-x-1/2" />
      
      <div className="z-10 w-full max-w-md p-8 nolan-panel animate-cinematic">
        <div className="text-center mb-10">
          <h1 className="text-4xl mb-2">PLANUM</h1>
          <p className="text-nolan-gold tracking-[0.2em] text-xs uppercase">The Workspace of Focus</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border-l-4 border-red-500 p-4 mb-6 text-red-500 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="block text-xs uppercase tracking-widest text-nolan-gold mb-1">Email</label>
            <input 
              type="email" 
              className="nolan-input" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest text-nolan-gold mb-1">Password</label>
            <input 
              type="password" 
              className="nolan-input" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>
          <button type="submit" className="w-full btn-nolan-filled mt-4">
            Initiate Session
          </button>
        </form>

        <p className="text-center mt-10 text-xs text-light-gray/60 tracking-widest uppercase">
          New to the project? <Link to="/register" className="text-nolan-gold hover:underline decoration-nolan-gold decoration-2">Create Protocol</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;

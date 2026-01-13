
import React, { useState } from 'react';
import { storage } from '../services/storageService';
import { User } from '../types';
import { Zap, Mail, Lock, ArrowRight, Sparkles, RefreshCw } from 'lucide-react';

interface AuthManagerProps {
  onAuthSuccess: (user: User) => void;
}

type AuthView = 'login' | 'signup' | 'forgot';

const AuthManager: React.FC<AuthManagerProps> = ({ onAuthSuccess }) => {
  const [view, setView] = useState<AuthView>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isResetting, setIsResetting] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [simulatedCode, setSimulatedCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (view === 'login') {
        const user = await storage.getUserByEmail(email);
        if (user && user.password === password) {
          onAuthSuccess(user);
        } else {
          setError('Invalid email or password.');
        }
      } else if (view === 'signup') {
        const existing = await storage.getUserByEmail(email);
        if (existing) {
          setError('Email already registered.');
        } else {
          const newUser: User = {
            id: Math.random().toString(36).substr(2, 9),
            email,
            password,
            resumes: []
          };
          await storage.saveUser(newUser);
          onAuthSuccess(newUser);
        }
      }
    } catch (err) {
      setError('Database connection error. Please check your settings.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return setError('Enter email first.');
    const user = await storage.getUserByEmail(email);
    if (!user) return setError('Email not found.');
    
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setSimulatedCode(code);
    setIsResetting(true);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resetCode !== simulatedCode) return setError('Invalid code.');
    const user = await storage.getUserByEmail(email);
    if (user) {
      user.password = password;
      await storage.saveUser(user);
      setError('');
      alert('Password updated successfully! Please login.');
      setView('login');
      setIsResetting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-indigo-600 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-purple-600 rounded-full blur-[120px]"></div>
      </div>

      <div className="w-full max-w-md relative z-10 animate-in fade-in zoom-in duration-500">
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-10 shadow-2xl">
          <div className="flex flex-col items-center mb-10">
            <div className="bg-indigo-600 p-3 rounded-2xl shadow-xl shadow-indigo-500/20 mb-4">
              <Zap size={32} className="text-white" fill="currentColor" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              {view === 'login' ? 'Welcome Back' : view === 'signup' ? 'Create Account' : 'Recover Account'}
            </h1>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl text-xs font-bold mb-6 flex items-center gap-2">
              <span className="w-1 h-1 bg-red-500 rounded-full"></span>
              {error}
            </div>
          )}

          <form onSubmit={isResetting ? handleResetPassword : (view === 'forgot' ? handleForgot : handleAuth)} className="space-y-5">
            <div className="relative group">
              <input 
                type="email" 
                required 
                placeholder="Email Address" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isResetting || loading}
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pl-12 text-white text-sm focus:border-indigo-500 focus:outline-none transition-all placeholder:text-slate-500"
              />
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
            </div>

            {isResetting && (
               <div className="relative group">
                <input 
                  type="text" 
                  required 
                  placeholder="Verification Code" 
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pl-12 text-white text-sm focus:border-indigo-500 focus:outline-none transition-all placeholder:text-slate-500"
                />
                <RefreshCw className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
              </div>
            )}

            {(view !== 'forgot' || isResetting) && (
              <div className="relative group">
                <input 
                  type="password" 
                  required 
                  placeholder={isResetting ? "New Password" : "Password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pl-12 text-white text-sm focus:border-indigo-500 focus:outline-none transition-all placeholder:text-slate-500"
                />
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" size={18} />
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-indigo-600 text-white p-4 rounded-2xl font-bold text-sm shadow-xl shadow-indigo-500/20 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
            >
              {loading ? <RefreshCw className="animate-spin" /> : (
                <>
                  {isResetting ? 'Update Password' : (view === 'login' ? 'Sign In' : view === 'signup' ? 'Create Account' : 'Send Recovery Code')}
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 flex flex-col items-center gap-4">
            <button onClick={() => setView(view === 'login' ? 'signup' : 'login')} className="text-sm font-bold text-white hover:text-indigo-400 transition-colors">
              {view === 'login' ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthManager;

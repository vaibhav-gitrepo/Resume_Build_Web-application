import React, { useState } from 'react';
import { storage } from '~/services/storageService';
import { User } from '@/types';
import { Mail, Lock, ArrowRight, RefreshCw, Sparkles } from 'lucide-react';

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
      setError('Database connection error.');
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
      alert('Password updated successfully!');
      setView('login');
      setIsResetting(false);
    }
  };

  return (
    /* Perfectly centered container */
    <div className="min-h-screen w-full flex items-center justify-center p-6 relative font-sans">
      
      <div className="w-full max-w-md z-10 animate-bounce-in">
        {/* Main Body - Clean White Surface */}
        <div className="bg-white rounded-[2.5rem] p-10 md:p-12 shadow-2xl border border-white/20">
          
          {/* Header Section */}
          <div className="flex flex-col items-center mb-10 text-center">
            <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center mb-6 shadow-xl animate-pulse-glow">
              <Sparkles className="text-white" size={28} />
            </div>
            
            <h1 className="text-4xl font-black text-slate-900 mb-2 tracking-tight font-display">
              {view === 'login' ? 'Welcome' : view === 'signup' ? 'Sign Up' : 'Recover'}
            </h1>
            <p className="text-slate-500 font-medium">
              {view === 'login' ? 'Login to your account' : view === 'signup' ? 'Create a new account' : 'Reset your password'}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm mb-6 font-semibold border-l-4 border-red-500 animate-slide-in-right">
              {error}
            </div>
          )}

          <form onSubmit={isResetting ? handleResetPassword : (view === 'forgot' ? handleForgot : handleAuth)} className="space-y-5">
            
            {/* White Input Fields */}
            <div className="relative">
              <input
                type="email"
                required
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isResetting || loading}
                className="w-full bg-white border-2 border-slate-100 rounded-2xl p-4 pl-12 text-slate-900 font-semibold focus:border-slate-900 focus:ring-0 transition-all focus-ring"
              />
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            </div>

            {isResetting && (
              <div className="relative animate-fade-in-up">
                <input
                  type="text"
                  required
                  placeholder="Reset Code"
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  className="w-full bg-white border-2 border-slate-100 rounded-2xl p-4 pl-12 text-slate-900 font-bold tracking-[0.3em] focus:border-slate-900 transition-all focus-ring"
                />
                <RefreshCw className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              </div>
            )}

            {(view !== 'forgot' || isResetting) && (
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder={isResetting ? "New Password" : "Password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white border-2 border-slate-100 rounded-2xl p-4 pl-12 text-slate-900 font-semibold focus:border-slate-900 focus:ring-0 transition-all focus-ring"
                />
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
              </div>
            )}

            {/* Dark Button with WHITE text */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-slate-900 text-white p-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 hover-lift hover-scale shadow-lg active:scale-95 transition-all"
            >
              {loading ? <RefreshCw className="animate-spin text-white" /> : (
                <>
                  <span className="text-white">
                    {isResetting ? 'Update Password' : (view === 'login' ? 'Sign In' : view === 'signup' ? 'Get Started' : 'Send Code')}
                  </span>
                  <ArrowRight size={20} className="text-white" />
                </>
              )}
            </button>
          </form>

          {/* Footer Links */}
          <div className="mt-10 flex flex-col items-center gap-4 border-t border-slate-50 pt-8">
            <button 
              onClick={() => { setView(view === 'login' ? 'signup' : 'login'); setIsResetting(false); }} 
              className="text-slate-600 hover:text-slate-900 transition-colors font-bold text-sm"
            >
              {view === 'login' ? (
                <>Don't have an account? <span className="underline decoration-slate-300 underline-offset-4">Create one</span></>
              ) : (
                <>Already a member? <span className="underline decoration-slate-300 underline-offset-4">Sign in</span></>
              )}
            </button>
            
            {view === 'login' && (
              <button 
                onClick={() => setView('forgot')} 
                className="text-slate-400 hover:text-slate-600 text-xs font-bold uppercase tracking-widest transition-all"
              >
                Forgot Password?
              </button>
            )}
          </div>
        </div>

        {/* Outer Brand Label */}
        <p className="mt-8 text-center text-white/60 font-mono text-xs uppercase tracking-widest">
          Secure Personal Portal
        </p>
      </div>
    </div>
  );
};

export default AuthManager;
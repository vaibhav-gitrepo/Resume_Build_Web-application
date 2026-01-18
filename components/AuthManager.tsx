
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Enhanced Background Effects */}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-[500px] h-[500px] bg-gradient-to-r from-indigo-600/40 to-purple-600/40 rounded-full blur-[150px] animate-pulse"></div>
        <div className="absolute bottom-1/4 -right-32 w-[500px] h-[500px] bg-gradient-to-r from-pink-600/40 to-orange-600/40 rounded-full blur-[150px] animate-pulse" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-gradient-to-r from-cyan-600/20 to-blue-600/20 rounded-full blur-[100px] animate-pulse" style={{animationDelay: '4s'}}></div>
      </div>

      {/* Subtle Floating Particles Effect */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-blue-200/20 rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${3 + Math.random() * 2}s`
            }}
          />
        ))}
      </div>

      <div className="w-full max-w-lg relative z-10 animate-fade-in-up">
        <div className="bg-white/10 backdrop-blur-3xl border border-white/20 rounded-[3rem] p-12 shadow-2xl shadow-black/50 hover-lift transition-all duration-500">
          <div className="flex flex-col items-center mb-12">
            <div className="relative mb-6">
              <div className="bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 p-4 rounded-3xl shadow-2xl shadow-blue-500/30 animate-bounce-in">
                <Zap size={40} className="text-white" fill="currentColor" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full animate-pulse-glow"></div>
            </div>
            <h1 className="text-3xl font-black text-gray-800 tracking-tight mb-2 font-display">
              {view === 'login' ? 'Welcome Back' : view === 'signup' ? 'Create Account' : 'Recover Account'}
            </h1>
            <p className="text-gray-600 text-sm font-medium text-center max-w-xs">
              {view === 'login' ? 'Sign in to continue building amazing resumes' : view === 'signup' ? 'Join thousands creating professional resumes' : 'We\'ll help you get back in'}
            </p>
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
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pl-12 text-gray-800 text-sm focus:border-blue-500 focus:outline-none transition-all placeholder:text-gray-400"
                />
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={18} />
            </div>

            {isResetting && (
               <div className="relative group">
                <input
                  type="text"
                  required
                  placeholder="Verification Code"
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pl-12 text-gray-800 text-sm focus:border-blue-500 focus:outline-none transition-all placeholder:text-gray-400"
                />
                <RefreshCw className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={18} />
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
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 pl-12 text-gray-800 text-sm focus:border-blue-500 focus:outline-none transition-all placeholder:text-gray-400"
                />
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={18} />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white p-4 rounded-2xl font-bold text-sm shadow-xl shadow-blue-500/20 hover:bg-blue-700 transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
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
            <button onClick={() => setView(view === 'login' ? 'signup' : 'login')} className="text-sm font-bold text-gray-700 hover:text-blue-600 transition-colors">
              {view === 'login' ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthManager;

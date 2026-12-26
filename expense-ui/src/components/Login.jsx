import React, { useState } from 'react';
import { CreditCard, Loader2, Lock, Mail, User } from 'lucide-react';
import { authService } from '../services/api';

function Login({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      if (isLogin) {
        // LOGIN
        if (!email || !password) {
          throw new Error('Please enter email and password');
        }

        console.log('🔐 Logging in with:', { email, password });
        const userData = await authService.login({
          username: email,
          password: password
        });

        console.log('✅ Login successful:', userData);
        onLoginSuccess(userData);
      } else {
        // REGISTER
        if (!name || !email || !password) {
          throw new Error('Please fill in all fields');
        }
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters');
        }

        console.log('📝 Registering with:', { name, email, password });
        const response = await authService.register({
          name: name,
          username: email,
          email: email,
          password: password
        });

        console.log('✅ Registration successful:', response);
        setSuccessMessage('✅ Account created! Please sign in.');
        setIsLogin(true);
        setName('');
        setEmail('');
        setPassword('');
      }
    } catch (err) {
      console.error('❌ Auth error:', err);
      setError(err.response?.data?.message || err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans antialiased">
      <div className="sm:mx-auto w-full max-w-md">
        <div className="flex items-center justify-center gap-2.5 mb-6">
          <div className="p-2 bg-white border border-slate-200 rounded-xl text-slate-800 shadow-sm">
            <CreditCard size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">FinTrack Pro</h1>
            <p className="text-[11px] text-slate-400 font-medium tracking-wide uppercase">Gateway Security</p>
          </div>
        </div>
      </div>

      <div className="mt-2 sm:mx-auto w-full max-w-md">
        <div className="bg-white py-8 px-4 border border-slate-200 sm:rounded-xl shadow-sm sm:px-10">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              {isLogin ? 'Sign in to workspace' : 'Create your account'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {isLogin ? 'Enter your administrative credentials.' : 'Fill in your details to register.'}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 rounded-lg text-xs font-medium">
              ❌ {error}
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-lg text-xs font-medium">
              {successMessage}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Full Name - Only on Sign Up */}
            {!isLogin && (
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                  <User size={13} className="text-slate-400" /> Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ayush Prajapati"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all disabled:opacity-50"
                  required
                  disabled={isLoading}
                />
              </div>
            )}

            {/* Email Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                <Mail size={13} className="text-slate-400" />
                {isLogin ? 'Username / Email' : 'Email Address'}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isLogin ? "name@example.com" : "your.email@example.com"}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all disabled:opacity-50"
                required
                disabled={isLoading}
              />
            </div>

            {/* Password Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                <Lock size={13} className="text-slate-400" /> Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all disabled:opacity-50"
                required
                disabled={isLoading}
              />
              {!isLogin && (
                <p className="text-xs text-slate-400">Minimum 6 characters</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white py-2 px-4 border border-transparent rounded-lg text-sm font-medium shadow-sm transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-4"
            >
              {isLoading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  {isLogin ? 'Signing in...' : 'Creating account...'}
                </>
              ) : isLogin ? (
                'Authenticate Session'
              ) : (
                'Register Account'
              )}
            </button>
          </form>

          {/* Toggle Between Login and Sign Up */}
          <div className="mt-5 pt-4 border-t border-slate-100 text-center">
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
                setSuccessMessage('');
                setName('');
                setEmail('');
                setPassword('');
              }}
              className="text-xs text-blue-600 hover:text-blue-700 font-medium cursor-pointer bg-transparent border-none outline-none"
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
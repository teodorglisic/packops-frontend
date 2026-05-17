import { useState, useEffect } from 'react';
import { Eye, EyeOff, User, Lock, AlertCircle, Wifi } from 'lucide-react';
import axios, { Axios } from 'axios';
import api from '../api';

export function LoginPage({
                              isLoggedIn,
                          }: {
    isLoggedIn: (loggedIn: boolean) => void;
}) {
    const [showPassword, setShowPassword] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const handleLogin = (e: FormEvent) => {
        e.preventDefault();
        setErrorMessage("");

export function LoginPage({ isLoggedIn, setLoginData }: { isLoggedIn: (loggedIn: boolean) => void, setLoginData: (loginData: any) => void }) {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [serverAvailable, setServerAvailable] = useState(true);

  // Check server availability on component mount
  useEffect(() => {
    const checkServerAvailability = async () => {
      try {
        const response = await axios.get('/api/ping', { timeout: 5000 });
        if (response.data?.ping === true) {
          setServerAvailable(true);
        } else {
          setServerAvailable(false);
        }
      } catch (error) {
        console.error('Server ping failed:', error);
        setServerAvailable(false);
      }
    };

    checkServerAvailability();
    // Optionally, check periodically
    const interval = setInterval(checkServerAvailability, 10000); // Check every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); // Clear previous errors
   
    if (username && password) {
      axios.post("/api/auth/login", {
      "username": username,
      "password": password
    }).then(response => {
      if (response.status === 200) {
        console.log(response.data)
        isLoggedIn(true);
        sessionStorage.setItem('usertoken', response.data.usertoken);
        setLoginData(() => response.data);
      }
    }).catch(error => {
      console.error("Login failed:", error);
      isLoggedIn(false);
      
      // Set error message based on response status
      if (error.response?.status === 401) {
        setError('Benutzername oder Passwort ist falsch');
      } else if (error.response?.status === 404) {
        setError('Benutzer nicht gefunden');
      } else {
        setError('Anmeldung fehlgeschlagen. Bitte versuchen Sie es später erneut.');
      }
    });
    }
  };

  const clearError = () => {
    setError('');
  };

  return (
    <div className="min-h-[calc(100vh)] flex items-center justify-center p-8 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-2xl p-8 border border-indigo-100">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <User className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mb-2">Anmelden</h1>
            <p className="text-slate-500">Melden Sie sich mit Ihren Zugangsdaten an</p>
          </div>

          {/* Server Unavailable Warning */}
          {!serverAvailable && (
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
              <Wifi className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-amber-800 font-medium text-sm">Der Server ist nicht verfügbar</p>
                <p className="text-amber-700 text-xs mt-1">Bitte überprüfen Sie Ihre Internetverbindung oder versuchen Sie es später erneut.</p>
              </div>
            </div>
          )}

          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-red-800 font-medium text-sm">{error}</p>
              </div>
              <button
                type="button"
                onClick={clearError}
                className="text-red-400 hover:text-red-600 transition-colors"
              >
                ✕
              </button>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            {/* Username Input */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-slate-700 mb-2">
                Benutzername
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    clearError();
                  }}
                  className="w-full pl-11 pr-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="admin"
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                Passwort
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearError();
                  }}
                  className="w-full pl-11 pr-12 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={!serverAvailable}
              className={`w-full py-3 rounded-xl font-semibold transition-all text-white ${
                !serverAvailable
                  ? 'bg-slate-400 cursor-not-allowed opacity-60'
                  : 'bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]'
              }`}
            >
              Anmelden
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 text-center text-sm text-slate-500">
            <p>Keine Zugangsdaten? Kontaktieren Sie Ihren Administrator.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

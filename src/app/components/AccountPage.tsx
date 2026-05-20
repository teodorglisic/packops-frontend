import { useState } from 'react';
import { User, Lock, Mail, Calendar, CheckCircle, Shield, Settings as SettingsIcon, Eye, LogOut, KeyRound, AlertTriangle, Clock } from 'lucide-react';
import api from '../api';

export function AccountPage({ loginData, userData }: { loginData: any; userData: any }) {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const onLogout = () => {
    api.post("/api/auth/logout")
      .then((response) => {
        if (response.status === 204 || response.status === 200) {
          sessionStorage.removeItem('usertoken');
          sessionStorage.clear();
          window.location.href = "/";
        }
      })
      .catch((error) => {
        console.error("Logout failed:", error);
        sessionStorage.removeItem('usertoken');
        sessionStorage.clear();
        window.location.href = "/";
      });
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!oldPassword || !newPassword || !confirmPassword) {
      setPasswordError('Alle Felder müssen ausgefüllt werden');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Passwörter stimmen nicht überein');
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError('Neues Passwort muss mindestens 8 Zeichen lang sein');
      return;
    }

    setIsLoading(true);
    setPasswordError('');
    setPasswordSuccess('');

    try {
      const response = await api.put(`/api/users/${userData.userId}`, {
        oldPassword,
        password: newPassword
      });

      if (response.status === 200) {
        setPasswordSuccess('Passwort erfolgreich aktualisiert!');
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setTimeout(() => setPasswordSuccess(''), 4000);
      }
    } catch (error: any) {
      if (error.response?.status === 403) {
        setPasswordError('Aktuelles Passwort ist falsch oder Sie haben keine Berechtigung');
      } else if (error.response?.data?.message) {
        setPasswordError(error.response.data.message);
      } else if (error.response?.data) {
        setPasswordError(error.response.data);
      } else {
        setPasswordError('Passwort konnte nicht aktualisiert werden');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleDetails = (role: string) => {
    const r = (role || '').toLowerCase();
    if (r === 'admin') {
      return {
        label: 'Administrator',
        icon: <Shield className="w-6 h-6 text-white" />,
        badgeColor: 'bg-rose-100 text-rose-700 border-rose-200',
        gradient: 'from-rose-500 to-red-600',
        permissions: [
          'Vollzugriff auf alle Systembereiche',
          'Benutzerverwaltung (Erstellen, Bearbeiten, Löschen)',
          'Globale Systemeinstellungen ändern',
          'Produktions- und Mischregeln anpassen',
          'Maschinensteuerung und Überwachung'
        ]
      };
    } else if (r === 'operator') {
      return {
        label: 'Operator',
        icon: <SettingsIcon className="w-6 h-6 text-white" />,
        badgeColor: 'bg-indigo-100 text-indigo-700 border-indigo-200',
        gradient: 'from-indigo-500 to-blue-600',
        permissions: [
          'Maschine starten und stoppen',
          'Aktives Produkt für die Produktion wechseln',
          'Maschinenparameter (Toleranz, Speed) anpassen',
          'Produktionsstatistiken einsehen'
        ]
      };
    } else {
      return {
        label: 'Viewer',
        icon: <Eye className="w-6 h-6 text-white" />,
        badgeColor: 'bg-slate-100 text-slate-700 border-slate-200',
        gradient: 'from-slate-500 to-slate-600',
        permissions: [
          'Lesezugriff auf das Dashboard',
          'Einsicht in Produktionsstatistiken',
          'Keine Berechtigung zum Starten der Maschine',
          'Keine Berechtigung Parameter zu ändern'
        ]
      };
    }
  };

  const roleDetails = getRoleDetails(userData?.role);

  return (
    <div className="min-h-[calc(100vh)] p-6 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 overflow-y-auto">
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* Header Profil Karte */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-indigo-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
            {roleDetails.icon}
          </div>
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-6">
              <div className={`w-24 h-24 bg-gradient-to-br ${roleDetails.gradient} rounded-2xl flex items-center justify-center shadow-lg transform rotate-3`}>
                <span className="text-3xl font-bold text-white transform -rotate-3">
                  {userData?.username?.substring(0, 2).toUpperCase() || 'US'}
                </span>
              </div>
              
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-3xl font-bold text-slate-900">{userData?.username}</h1>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${roleDetails.badgeColor}`}>
                    {roleDetails.label}
                  </span>
                </div>
                
                <div className="flex items-center gap-4 text-slate-600 mt-2">
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-indigo-400" />
                    <span>{userData?.email}</span>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="px-6 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-rose-50 hover:text-rose-600 transition-all flex items-center gap-2"
            >
              <LogOut className="w-5 h-5" />
              Abmelden
            </button>
          </div>
        </div>

        {/* Info Grid: Berechtigungen & Account Details nebeneinander */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Berechtigungen Karte */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-indigo-100 flex flex-col h-full">
            <div className="flex items-center gap-3 mb-5">
              <div className={`w-10 h-10 bg-gradient-to-br ${roleDetails.gradient} rounded-lg flex items-center justify-center`}>
                {roleDetails.icon}
              </div>
              <h2 className="text-xl font-bold text-slate-900">Ihre Berechtigungen</h2>
            </div>
            
            <div className="space-y-3 flex-1">
              {roleDetails.permissions.map((permission, index) => (
                <div key={index} className="flex items-start gap-2.5 text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-sm leading-relaxed">{permission}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Account Info Karte */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-indigo-100 flex flex-col h-full">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-gradient-to-br from-slate-100 to-slate-200 rounded-lg flex items-center justify-center border border-slate-200">
                <User className="w-5 h-5 text-slate-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Account Details</h2>
            </div>

            <div className="space-y-4 flex-1">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Erstellt am</label>
                <div className="text-slate-800 font-medium flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  {new Date(userData?.createdAt).toLocaleDateString('de-CH', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                </div>
              </div>
              
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Letzter Login</label>
                <div className="text-slate-800 font-medium flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400" />
                  {userData?.lastLogin ? new Date(userData.lastLogin).toLocaleString('de-CH') : 'Gerade eben'}
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Zentrierter Passwort ändern Bereich */}
        <div className="max-w-xl mx-auto pt-6 pb-12">
          <div className="bg-white rounded-3xl shadow-xl p-8 border border-indigo-100 relative overflow-hidden">
            
            <div className="flex flex-col items-center text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-md mb-4 transform rotate-3">
                <KeyRound className="w-8 h-8 text-white transform -rotate-3" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Passwort ändern</h2>
              <p className="text-sm text-slate-500 mt-2">Schützen Sie Ihren Account mit einem sicheren Passwort</p>
            </div>

            <form onSubmit={handlePasswordChange} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Aktuelles Passwort
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Neues Passwort
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Passwort bestätigen
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {/* Status Messages */}
              {passwordError && (
                <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 shrink-0" />
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div className="px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-sm font-medium flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 shrink-0" />
                  {passwordSuccess}
                </div>
              )}

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-xl font-bold hover:from-indigo-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
                >
                  {isLoading ? 'Wird aktualisiert...' : 'Passwort speichern'}
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
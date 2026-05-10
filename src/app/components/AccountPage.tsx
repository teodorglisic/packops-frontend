import axios from 'axios';
import { Shield, User, Lock, Mail, Calendar, CheckCircle } from 'lucide-react';



export function AccountPage({token}: {token: string}) {
  // Mock user data
  const userData = {
    username: 'Admin',
    email: 'admin@weighing-system.com',
    role: 'Administrator',
    permissions: ['Maschine steuern', 'Einstellungen ändern', 'Statistiken einsehen', 'Benutzer verwalten'],
    lastLogin: '24.02.2026, 14:32 Uhr',
    accountCreated: '01.01.2025',
  };

  console.log("AccountPage token:", token);

    const onLogout = () => {
      axios.post("/api/auth/logout?token=" + token).then(response => {
        if (response.status === 200) {
          console.log("Logout successful");
          window.location.href = "/account";
        }
    }).catch(error => {
        console.error("Logout failed:", error);
      });
    }



  return (
    <div className="min-h-[calc(100vh-4rem)] p-8 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header Card */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-indigo-100">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center">
                <User className="w-10 h-10 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-2">{userData.username}</h1>
                <div className="flex items-center gap-2 text-slate-600">
                  <Mail className="w-4 h-4" />
                  <span>{userData.email}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-500 text-sm mt-1">
                  <Calendar className="w-4 h-4" />
                  <span>Letzter Login: {userData.lastLogin}</span>
                </div>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="px-6 py-2 bg-slate-100 text-slate-700 rounded-xl font-medium hover:bg-slate-200 transition-colors"
            >
              Abmelden
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Role & Permissions */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-indigo-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Rolle & Berechtigungen</h2>
            </div>
            
            <div className="mb-4">
              <div className="inline-block px-4 py-2 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-lg font-semibold text-sm">
                {userData.role}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-700 mb-3">Berechtigungen:</p>
              {userData.permissions.map((permission, index) => (
                <div key={index} className="flex items-center gap-2 text-slate-600">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  <span className="text-sm">{permission}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Account Details */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-indigo-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Account Details</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-500">Benutzername</label>
                <p className="text-slate-900 font-medium mt-1">{userData.username}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-slate-500">E-Mail</label>
                <p className="text-slate-900 font-medium mt-1">{userData.email}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-500">Account erstellt</label>
                <p className="text-slate-900 font-medium mt-1">{userData.accountCreated}</p>
              </div>
            </div>
          </div>

          {/* Password Change */}
          <div className="bg-white rounded-2xl shadow-lg p-6 border border-indigo-100 md:col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Lock className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Passwort ändern</h2>
            </div>

            <form className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Aktuelles Passwort
                </label>
                <input
                  type="password"
                  className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Neues Passwort
                </label>
                <input
                  type="password"
                  className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Passwort bestätigen
                </label>
                <input
                  type="password"
                  className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="••••••••"
                />
              </div>

              <div className="md:col-span-3">
                <button
                  type="button"
                  className="px-6 py-2 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-xl font-semibold hover:from-indigo-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  Passwort aktualisieren
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

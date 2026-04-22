import { TrendingUp, Target, Scale, Clock, CheckCircle, XCircle } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function StatisticsPage() {
  // Mock Daten für Charts
  const hourlyData = [
    { time: '08:00', portionen: 450, genauigkeit: 96 },
    { time: '09:00', portionen: 520, genauigkeit: 94 },
    { time: '10:00', portionen: 480, genauigkeit: 97 },
    { time: '11:00', portionen: 510, genauigkeit: 95 },
    { time: '12:00', portionen: 380, genauigkeit: 93 },
    { time: '13:00', portionen: 490, genauigkeit: 96 },
    { time: '14:00', portionen: 530, genauigkeit: 98 },
    { time: '15:00', portionen: 500, genauigkeit: 95 },
  ];

  const gewichtsverteilung = [
    { bereich: '70-75g', anzahl: 120 },
    { bereich: '75-80g', anzahl: 2450 },
    { bereich: '80-85g', anzahl: 2380 },
    { bereich: '85-90g', anzahl: 150 },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] p-4 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center">
      <div className="max-w-7xl mx-auto w-full">
        {/* Header */}
        <div className="mb-3">
          <h1 className="text-xl font-bold text-slate-900">Statistiken</h1>
          <p className="text-xs text-slate-500">Übersicht der Produktionsleistung</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-3">
          {/* Heute produziert */}
          <div className="bg-white rounded-xl shadow-lg p-3 border border-indigo-100">
            <div className="flex items-center gap-1.5 mb-1.5">
              <div className="w-6 h-6 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Target className="w-3 h-3 text-white" />
              </div>
              <h3 className="text-[10px] font-semibold text-slate-600">Heute produziert</h3>
            </div>
            <div className="text-xl font-bold text-slate-900">3,860</div>
            <div className="text-[10px] text-emerald-600 flex items-center gap-0.5 mt-0.5">
              <TrendingUp className="w-2.5 h-2.5" />
              <span>+12% vs gestern</span>
            </div>
          </div>

          {/* Durchschnittsgewicht */}
          <div className="bg-white rounded-xl shadow-lg p-3 border border-indigo-100">
            <div className="flex items-center gap-1.5 mb-1.5">
              <div className="w-6 h-6 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Scale className="w-3 h-3 text-white" />
              </div>
              <h3 className="text-[10px] font-semibold text-slate-600">Ø Gewicht</h3>
            </div>
            <div className="text-xl font-bold text-slate-900 font-mono">79.8g</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Ziel: 80g</div>
          </div>

          {/* Genauigkeit */}
          <div className="bg-white rounded-xl shadow-lg p-3 border border-indigo-100">
            <div className="flex items-center gap-1.5 mb-1.5">
              <div className="w-6 h-6 bg-gradient-to-br from-emerald-500 to-green-600 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-3 h-3 text-white" />
              </div>
              <h3 className="text-[10px] font-semibold text-slate-600">Genauigkeit</h3>
            </div>
            <div className="text-xl font-bold text-emerald-600">96.2%</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Im Toleranzbereich</div>
          </div>

          {/* Durchsatz */}
          <div className="bg-white rounded-xl shadow-lg p-3 border border-indigo-100">
            <div className="flex items-center gap-1.5 mb-1.5">
              <div className="w-6 h-6 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Clock className="w-3 h-3 text-white" />
              </div>
              <h3 className="text-[10px] font-semibold text-slate-600">Durchsatz</h3>
            </div>
            <div className="text-xl font-bold text-slate-900">64/min</div>
            <div className="text-[10px] text-slate-500 mt-0.5">Portionen pro Minute</div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* Produktion & Genauigkeit über Zeit */}
          <div className="bg-white rounded-2xl shadow-lg p-3 border border-indigo-100">
            <h3 className="text-xs font-bold text-slate-900 mb-2">Stündliche Produktion</h3>
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={hourlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis 
                  dataKey="time" 
                  tick={{ fontSize: 9 }}
                  stroke="#94a3b8"
                />
                <YAxis 
                  tick={{ fontSize: 9 }}
                  stroke="#94a3b8"
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '10px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="portionen" 
                  stroke="#6366f1" 
                  strokeWidth={2}
                  dot={{ fill: '#6366f1', r: 2 }}
                  name="Portionen"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Gewichtsverteilung */}
          <div className="bg-white rounded-2xl shadow-lg p-3 border border-indigo-100">
            <h3 className="text-xs font-bold text-slate-900 mb-2">Gewichtsverteilung</h3>
            <ResponsiveContainer width="100%" height={140}>
              <BarChart data={gewichtsverteilung}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis 
                  dataKey="bereich" 
                  tick={{ fontSize: 9 }}
                  stroke="#94a3b8"
                />
                <YAxis 
                  tick={{ fontSize: 9 }}
                  stroke="#94a3b8"
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '10px'
                  }}
                />
                <Bar 
                  dataKey="anzahl" 
                  fill="#6366f1"
                  radius={[6, 6, 0, 0]}
                  name="Anzahl"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Fehleranalyse */}
          <div className="bg-white rounded-2xl shadow-lg p-3 border border-indigo-100">
            <h3 className="text-xs font-bold text-slate-900 mb-2">Fehleranalyse</h3>
            <div className="space-y-2">
              {/* Zu leicht */}
              <div>
                <div className="flex items-center justify-between mb-0.5">
                  <div className="flex items-center gap-1.5">
                    <XCircle className="w-3 h-3 text-amber-500" />
                    <span className="text-[10px] font-medium text-slate-700">Zu leicht (&lt;75g)</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-900">2.8%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5">
                  <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: '2.8%' }}></div>
                </div>
              </div>

              {/* Im Bereich */}
              <div>
                <div className="flex items-center justify-between mb-0.5">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="w-3 h-3 text-emerald-500" />
                    <span className="text-[10px] font-medium text-slate-700">Im Bereich (75-85g)</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-900">96.2%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5">
                  <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '96.2%' }}></div>
                </div>
              </div>

              {/* Zu schwer */}
              <div>
                <div className="flex items-center justify-between mb-0.5">
                  <div className="flex items-center gap-1.5">
                    <XCircle className="w-3 h-3 text-red-500" />
                    <span className="text-[10px] font-medium text-slate-700">Zu schwer (&gt;85g)</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-900">1.0%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5">
                  <div className="bg-red-500 h-1.5 rounded-full" style={{ width: '1%' }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Wochenübersicht */}
          <div className="bg-white rounded-2xl shadow-lg p-3 border border-indigo-100">
            <h3 className="text-xs font-bold text-slate-900 mb-2">Wochenübersicht</h3>
            <div className="space-y-1.5">
              {[
                { tag: 'Montag', portionen: 28500, prozent: 95 },
                { tag: 'Dienstag', portionen: 29200, prozent: 97 },
                { tag: 'Mittwoch', portionen: 27800, prozent: 93 },
                { tag: 'Donnerstag', portionen: 30100, prozent: 100 },
                { tag: 'Freitag', portionen: 26400, prozent: 88 },
              ].map((item) => (
                <div key={item.tag} className="flex items-center justify-between p-1.5 bg-slate-50 rounded-lg">
                  <div>
                    <div className="text-[10px] font-semibold text-slate-900">{item.tag}</div>
                    <div className="text-[9px] text-slate-500">{item.portionen.toLocaleString()} Portionen</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-16 bg-slate-200 rounded-full h-1">
                      <div 
                        className="bg-gradient-to-r from-indigo-500 to-blue-600 h-1 rounded-full" 
                        style={{ width: `${item.prozent}%` }}
                      ></div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-700 w-7 text-right">{item.prozent}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
import { useState, useEffect } from 'react';
import { BarChart3, TrendingDown, Target, AlertTriangle, PackageCheck, Scale, Activity, Lightbulb, Clock, ArrowRight } from 'lucide-react';
import api from '../api';

interface StatsData {
  totalPackages: number;
  goodPackages: number;
  yieldPercent: number;
  averageWeight: number;
  targetWeight: number;
  averageGiveaway: number;
  packagesPerMinute: number;
  totalDeadlocks: number;
  weightDistribution: { label: string; count: number; isTarget: boolean }[];
}

export function StatisticsPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<StatsData | null>(null);

  // Simuliere oder lade echte Daten vom Backend
  useEffect(() => {
    // In einer echten App würde hier ein api.get('/api/statistics') stehen.
    // Wir simulieren hier realistische Maschinendaten für das Dashboard.
    const fetchStats = () => {
      setLoading(true);
      setTimeout(() => {
        setStats({
          totalPackages: 12450,
          goodPackages: 11952,
          yieldPercent: 96.0,
          targetWeight: 80,
          averageWeight: 81.2,
          averageGiveaway: 1.2,
          packagesPerMinute: 68,
          totalDeadlocks: 14,
          weightDistribution: [
            { label: '76g', count: 120, isTarget: false },
            { label: '77g', count: 350, isTarget: false },
            { label: '78g', count: 850, isTarget: false },
            { label: '79g', count: 1800, isTarget: false },
            { label: '80g', count: 3200, isTarget: true },
            { label: '81g', count: 2900, isTarget: false },
            { label: '82g', count: 1500, isTarget: false },
            { label: '83g', count: 900, isTarget: false },
            { label: '84g', count: 500, isTarget: false },
            { label: '85g', count: 330, isTarget: false },
          ]
        });
        setLoading(false);
      }, 800);
    };

    fetchStats();
  }, []);

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-full min-h-[calc(100vh)] bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium">Lade Statistiken...</p>
        </div>
      </div>
    );
  }

  // Berechnungen für Insights
  const totalGiveawayKg = ((stats.totalPackages * stats.averageGiveaway) / 1000).toFixed(1);
  const maxDistributionCount = Math.max(...stats.weightDistribution.map(d => d.count));

  return (
    <div className="min-h-[calc(100vh)] p-6 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto space-y-6">
        
        <div className="flex justify-between items-end mb-2">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-1">Produktions-Statistiken</h1>
            <p className="text-sm text-slate-500">Umfassende Analyse der aktuellen Schicht</p>
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-500 bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm">
            <Clock className="w-4 h-4" />
            Heute, 06:00 - Jetzt
          </div>
        </div>

        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-50 rounded-full transition-transform group-hover:scale-110"></div>
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                  <PackageCheck className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100">{stats.yieldPercent}% OEE</span>
              </div>
              <h3 className="text-slate-500 text-sm font-medium mb-1">Produzierte Einheiten</h3>
              <div className="text-3xl font-bold text-slate-900 font-mono">{stats.totalPackages.toLocaleString('de-CH')}</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-rose-50 rounded-full transition-transform group-hover:scale-110"></div>
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center">
                  <TrendingDown className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded-md border border-rose-100">+{stats.averageGiveaway}g / Pkg</span>
              </div>
              <h3 className="text-slate-500 text-sm font-medium mb-1">Produkt Giveaway</h3>
              <div className="text-3xl font-bold text-slate-900 font-mono">{totalGiveawayKg} <span className="text-lg text-slate-500 font-sans">kg</span></div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-50 rounded-full transition-transform group-hover:scale-110"></div>
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                  <Target className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md border border-indigo-100">Ziel: {stats.targetWeight}g</span>
              </div>
              <h3 className="text-slate-500 text-sm font-medium mb-1">Durchschnittsgewicht</h3>
              <div className="text-3xl font-bold text-slate-900 font-mono">{stats.averageWeight} <span className="text-lg text-slate-500 font-sans">g</span></div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-50 rounded-full transition-transform group-hover:scale-110"></div>
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                  <Activity className="w-5 h-5" />
                </div>
                {stats.totalDeadlocks > 10 && (
                  <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-md border border-amber-100 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> {stats.totalDeadlocks} Deadlocks
                  </span>
                )}
              </div>
              <h3 className="text-slate-500 text-sm font-medium mb-1">Aktueller Durchsatz</h3>
              <div className="text-3xl font-bold text-slate-900 font-mono">{stats.packagesPerMinute} <span className="text-lg text-slate-500 font-sans">PPM</span></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Chart: Gewichtsverteilung */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 lg:col-span-2 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-indigo-600" />
                  Gewichtsverteilung (Glockenkurve)
                </h2>
                <p className="text-sm text-slate-500 mt-1">Häufigkeit der Abfüllgewichte in Gramm</p>
              </div>
            </div>

            <div className="flex-1 flex items-end justify-between gap-2 mt-4 pt-4 border-t border-slate-100 min-h-[250px] relative">
              {/* Target Line im Hintergrund */}
              <div className="absolute left-0 top-0 w-full h-full pointer-events-none flex items-end pb-8">
                <div className="w-full border-t border-dashed border-slate-300 relative" style={{ bottom: '50%' }}></div>
              </div>

              {stats.weightDistribution.map((item, index) => {
                const heightPercent = (item.count / maxDistributionCount) * 100;
                return (
                  <div key={index} className="flex flex-col items-center flex-1 group">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity mb-2 text-xs font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded shadow-sm">
                      {item.count}
                    </div>
                    <div 
                      className={`w-full max-w-[40px] rounded-t-sm transition-all duration-500 ${
                        item.isTarget 
                          ? 'bg-gradient-to-t from-emerald-400 to-emerald-500 shadow-lg shadow-emerald-500/30' 
                          : 'bg-gradient-to-t from-indigo-400 to-blue-500 hover:opacity-80'
                      }`}
                      style={{ height: `${heightPercent}%`, minHeight: '4px' }}
                    ></div>
                    <div className={`mt-3 text-xs font-mono font-medium ${item.isTarget ? 'text-emerald-600 font-bold' : 'text-slate-500'}`}>
                      {item.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Smart Insights Panel */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl shadow-lg p-6 text-white flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <Lightbulb className="w-32 h-32" />
            </div>
            
            <h2 className="text-lg font-bold flex items-center gap-2 mb-6 text-emerald-400">
              <Lightbulb className="w-5 h-5" />
              Smart Insights
            </h2>

            <div className="space-y-4 flex-1 z-10">
              {/* Insight 1: Giveaway Alert */}
              {stats.averageGiveaway > 0 && (
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:bg-white/20 transition-colors">
                  <h3 className="font-semibold text-emerald-300 text-sm mb-2 flex items-center gap-2">
                    <TrendingDown className="w-4 h-4" /> Giveaway Reduktion
                  </h3>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    Die Maschine produziert im Schnitt <strong className="text-white">{stats.averageWeight}g</strong> pro Portion. 
                    Durch eine Reduktion des Durchschnittsgewichts um nur 1g könnten bei dieser Laufzeit <strong className="text-white">ca. 12.5 kg Produkt gespart</strong> werden.
                  </p>
                </div>
              )}

              {/* Insight 2: Yield Analysis */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:bg-white/20 transition-colors">
                <h3 className="font-semibold text-blue-300 text-sm mb-2 flex items-center gap-2">
                  <Scale className="w-4 h-4" /> Präzision
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed">
                  <strong className="text-white">{stats.yieldPercent}%</strong> der Packungen sind in der Toleranz. Die Verteilungskurve verschiebt sich leicht nach rechts (Übergewicht). Eine Neukalibrierung der Zufuhrkanäle wird empfohlen.
                </p>
              </div>

              {/* Insight 3: Performance */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:bg-white/20 transition-colors">
                <h3 className="font-semibold text-amber-300 text-sm mb-2 flex items-center gap-2">
                  <Activity className="w-4 h-4" /> Prozessstabilität
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Es wurden <strong className="text-white">{stats.totalDeadlocks} Deadlocks</strong> behoben. Der Durchsatz von <strong className="text-white">{stats.packagesPerMinute} PPM</strong> ist stabil und entspricht den Erwartungen für dieses Produkt.
                </p>
              </div>
            </div>

            <button className="mt-6 w-full py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2 z-10">
              Vollständigen Report exportieren <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
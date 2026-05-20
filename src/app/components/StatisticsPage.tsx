import { useState, useEffect } from 'react';
import { BarChart3, TrendingDown, Target, AlertTriangle, PackageCheck, Scale, Activity, Lightbulb, Clock, ArrowRight } from 'lucide-react';
import api from '../api';

// Chart.js Imports
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

// Chart.js Registrierung
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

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
  const [error, setError] = useState('');

  // Lade ECHTE Daten vom Backend
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/api/statistics');
        setStats(response.data);
      } catch (err) {
        console.error("Fehler beim Laden der Statistiken:", err);
        setError("Statistiken konnten nicht geladen werden.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 2000); // Refresh every 2 seconds
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[calc(100vh)] bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium">Lade Statistiken...</p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex items-center justify-center h-full min-h-[calc(100vh)] bg-slate-50 p-6">
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5" />
          <span className="font-medium">{error || 'Keine Daten verfügbar'}</span>
        </div>
      </div>
    );
  }

  const hasData = stats.totalPackages > 0;
  const totalGiveawayKg = ((stats.totalPackages * stats.averageGiveaway) / 1000).toFixed(2);

  if (!hasData) {
    return (
      <div className="flex items-center justify-center h-full min-h-[calc(100vh)] bg-slate-50 p-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-12 text-center max-w-md">
          <Activity className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-700">Keine Produktionsdaten</h3>
          <p className="text-slate-500 mt-2 text-sm">Starten Sie einen Produktionslauf auf dem Dashboard, um hier Auswertungen zu sehen.</p>
        </div>
      </div>
    );
  }

  // --- CHART.JS KONFIGURATION ---
  const chartData = {
    labels: stats.weightDistribution.map(d => d.label),
    datasets: [
      {
        label: 'Anzahl Pakete',
        data: stats.weightDistribution.map(d => d.count),
        // Farbe basierend darauf, ob es das Zielgewicht ist oder nicht
        backgroundColor: stats.weightDistribution.map(d => 
          d.isTarget ? 'rgba(16, 185, 129, 0.8)' : 'rgba(99, 102, 241, 0.8)' // emerald-500 vs indigo-500
        ),
        hoverBackgroundColor: stats.weightDistribution.map(d => 
          d.isTarget ? 'rgba(16, 185, 129, 1)' : 'rgba(99, 102, 241, 1)'
        ),
        borderRadius: 4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // Legende ausblenden, da es offensichtlich ist
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)', // slate-900
        padding: 12,
        titleFont: { size: 14, family: 'Inter, sans-serif' },
        bodyFont: { size: 13, family: 'Inter, sans-serif' },
        displayColors: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(241, 245, 249, 1)', // slate-100
        },
        ticks: {
          color: '#64748b', // slate-500
          font: { family: 'Inter, sans-serif' }
        }
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#64748b', // slate-500
          font: {
            family: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace', // Mono für Gewichte
            weight: 500
          }
        }
      },
    },
  };

  return (
    <div className="min-h-[calc(100vh)] p-6 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto space-y-6">
        
        <div className="flex justify-between items-end mb-2">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 mb-1">Produktions-Statistiken</h1>
            <p className="text-sm text-slate-500">Umfassende Analyse aller Produktionsläufe</p>
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-500 bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm">
            <Clock className="w-4 h-4" />
            Live Daten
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
                {stats.totalDeadlocks > 0 && (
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
          {/* Main Chart: Gewichtsverteilung mit Chart.js */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 lg:col-span-2 flex flex-col min-h-[400px]">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-indigo-600" />
                  Gewichtsverteilung (Glockenkurve)
                </h2>
                <p className="text-sm text-slate-500 mt-1">Häufigkeit der Abfüllgewichte in Gramm</p>
              </div>
            </div>

            {/* Hier wird das Chart.js Diagramm gerendert */}
            <div className="flex-1 w-full relative">
              <Bar data={chartData} options={chartOptions as any} />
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
              {stats.averageGiveaway > 0 && (
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:bg-white/20 transition-colors">
                  <h3 className="font-semibold text-emerald-300 text-sm mb-2 flex items-center gap-2">
                    <TrendingDown className="w-4 h-4" /> Giveaway Reduktion
                  </h3>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    Die Maschine produziert im Schnitt <strong className="text-white">{stats.averageWeight}g</strong> pro Portion. 
                    Aktuell haben wir <strong className="text-white">{totalGiveawayKg} kg</strong> verschenktes Produkt.
                  </p>
                </div>
              )}

              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:bg-white/20 transition-colors">
                <h3 className="font-semibold text-blue-300 text-sm mb-2 flex items-center gap-2">
                  <Scale className="w-4 h-4" /> Präzision
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed">
                  <strong className="text-white">{stats.yieldPercent}%</strong> der Packungen sind in der Toleranz. Das ist {stats.yieldPercent > 95 ? "ein hervorragender" : "ein verbesserungsfähiger"} Wert.
                </p>
              </div>

              {stats.totalDeadlocks > 0 && (
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/10 hover:bg-white/20 transition-colors">
                  <h3 className="font-semibold text-amber-300 text-sm mb-2 flex items-center gap-2">
                    <Activity className="w-4 h-4" /> Prozessstabilität
                  </h3>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    Es wurden <strong className="text-white">{stats.totalDeadlocks} Deadlocks</strong> registriert.
                  </p>
                </div>
              )}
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
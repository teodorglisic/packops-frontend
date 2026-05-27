/**
 * Mockup in Figma erstellt von: Mladen R.
 * Extraktion des Codes, Erweiterungen und Anbindung an das Backend: Teodor G.
 */


import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { BarChart3, TrendingDown, Target, AlertTriangle, PackageCheck, Activity, Clock } from 'lucide-react';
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
  totalProcesses: number;
  totalPackages: number;
  averageWeight: number;
  deadlocksDetected: number;
  goodPackages: number;
  yieldPercent: number;
  targetWeight: number;
  averageGiveaway: number;
  packagesPerMinute: number;
  weightDistribution: { label: string; count: number; isTarget: boolean }[];
  availableProcesses: { id: number; label: string }[];
  availableProducts: { id: number; name: string }[];
}

export function StatisticsPage() {
  const { t, i18n } = useTranslation();
  
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<StatsData | null>(null);
  const [error, setError] = useState('');
  
  const [selectedFilterType, setSelectedFilterType] = useState<'all' | 'process' | 'product'>('all');
  const [selectedFilterId, setSelectedFilterId] = useState<number | 'all'>('all');

  // Dynamic language code for formatting numbers
  const currentLangCode = i18n.language === 'en' ? 'en-US' : (i18n.language === 'fr' ? 'fr-FR' : 'de-CH');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Hänge die Sprache dynamisch an den Request an
        let url = `/api/statistics?language=${i18n.language}`;
        if (selectedFilterType === 'process' && selectedFilterId !== 'all') {
          url = `/api/statistics/${selectedFilterId}?language=${i18n.language}`;
        } else if (selectedFilterType === 'product' && selectedFilterId !== 'all') {
          url = `/api/statistics/product/${selectedFilterId}?language=${i18n.language}`;
        }
        
        const response = await api.get(url);
        setStats(response.data);
        setError('');
      } catch (err) {
        console.error("Fehler beim Laden der Statistiken:", err);
        setError(t('statisticsPage.errorLoading'));
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 2000); // Refresh every 2 seconds
    return () => clearInterval(interval);
  }, [selectedFilterType, selectedFilterId, i18n.language, t]);

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center h-full min-h-[calc(100vh)] bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium">{t('statisticsPage.loading')}</p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex items-center justify-center h-full min-h-[calc(100vh)] bg-slate-50 p-6">
        <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5" />
          <span className="font-medium">{error || t('statisticsPage.noDataAvailable')}</span>
        </div>
      </div>
    );
  }

  const hasData = stats.totalPackages > 0;
  const totalGiveawayKg = ((stats.totalPackages * stats.averageGiveaway) / 1000).toFixed(2);

  // Filter 0-count bins for Chart.js
  const filteredDistribution = stats.weightDistribution.filter(d => d.count > 0);

  // --- CHART.JS KONFIGURATION ---
  const chartData = {
    labels: filteredDistribution.map(d => d.label),
    datasets: [
      {
        label: t('statisticsPage.chart.packageCount'),
        data: filteredDistribution.map(d => d.count),
        backgroundColor: filteredDistribution.map(d => 
          d.isTarget ? 'rgba(16, 185, 129, 0.8)' : 'rgba(99, 102, 241, 0.8)'
        ),
        hoverBackgroundColor: filteredDistribution.map(d => 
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
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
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
          color: 'rgba(241, 245, 249, 1)',
        },
        ticks: {
          color: '#64748b',
          font: { family: 'Inter, sans-serif' }
        }
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#64748b',
          font: {
            family: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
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
            <h1 className="text-2xl font-bold text-slate-900 mb-1">{t('statisticsPage.header.title')}</h1>
            <p className="text-sm text-slate-500">
              {selectedFilterType === 'all' && t('statisticsPage.header.descAll')}
              {selectedFilterType === 'process' && t('statisticsPage.header.descProcess')}
              {selectedFilterType === 'product' && t('statisticsPage.header.descProduct')}
            </p>
          </div>
          <div className="flex flex-col md:flex-row items-end md:items-center gap-4">
            
            <select 
              className="text-sm font-medium text-slate-700 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-sm outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer hover:bg-slate-50 transition-colors"
              value={selectedFilterType === 'product' ? selectedFilterId : 'all'}
              onChange={(e) => {
                const val = e.target.value;
                if (val === 'all') {
                  setSelectedFilterType('all');
                  setSelectedFilterId('all');
                } else {
                  setSelectedFilterType('product');
                  setSelectedFilterId(Number(val));
                }
              }}
            >
              <option value="all">{t('statisticsPage.header.allProducts')}</option>
              {stats.availableProducts?.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <select 
              className="text-sm font-medium text-slate-700 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-sm outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer hover:bg-slate-50 transition-colors"
              value={selectedFilterType === 'process' ? selectedFilterId : 'all'}
              onChange={(e) => {
                const val = e.target.value;
                if (val === 'all') {
                  setSelectedFilterType('all');
                  setSelectedFilterId('all');
                } else {
                  setSelectedFilterType('process');
                  setSelectedFilterId(Number(val));
                }
              }}
            >
              <option value="all">{t('statisticsPage.header.allProcesses')}</option>
              {stats.availableProcesses?.map(p => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>

            <div className="flex items-center gap-2 text-sm font-medium text-slate-500 bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm">
              <Clock className="w-4 h-4" />
              {t('statisticsPage.header.liveData')}
            </div>
          </div>
        </div>

        {!hasData ? (
          <div className="flex items-center justify-center min-h-[500px] bg-slate-50/50 rounded-2xl border border-slate-100 p-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center max-w-md">
              <Activity className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-700">{t('statisticsPage.emptyState.title')}</h3>
              <p className="text-slate-500 mt-2 text-sm">{t('statisticsPage.emptyState.desc')}</p>
            </div>
          </div>
        ) : (
          <>
            {/* Top KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 relative overflow-hidden group">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-50 rounded-full transition-transform group-hover:scale-110"></div>
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                      <PackageCheck className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-100">{t('statisticsPage.kpi.oee', { value: stats.yieldPercent })}</span>
                  </div>
                  <h3 className="text-slate-500 text-sm font-medium mb-1">{t('statisticsPage.kpi.producedUnits')}</h3>
                  <div className="text-3xl font-bold text-slate-900 font-mono">{stats.totalPackages.toLocaleString(currentLangCode)}</div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 relative overflow-hidden group">
                <div className="absolute -right-4 -top-4 w-24 h-24 bg-rose-50 rounded-full transition-transform group-hover:scale-110"></div>
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 bg-rose-100 text-rose-600 rounded-xl flex items-center justify-center">
                      <TrendingDown className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded-md border border-rose-100">{t('statisticsPage.kpi.giveawayPerPkg', { value: stats.averageGiveaway })}</span>
                  </div>
                  <h3 className="text-slate-500 text-sm font-medium mb-1">{t('statisticsPage.kpi.giveaway')}</h3>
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
                    <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md border border-indigo-100">{t('statisticsPage.kpi.targetWeight', { value: stats.targetWeight })}</span>
                  </div>
                  <h3 className="text-slate-500 text-sm font-medium mb-1">{t('statisticsPage.kpi.averageWeight')}</h3>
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
                    {stats.deadlocksDetected > 0 && (
                      <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-md border border-amber-100 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> {t('statisticsPage.kpi.deadlocks', { value: stats.deadlocksDetected })}
                      </span>
                    )}
                  </div>
                  <h3 className="text-slate-500 text-sm font-medium mb-1">
                    {selectedFilterType === 'process' && selectedFilterId !== 'all' ? t('statisticsPage.kpi.currentThroughput') : t('statisticsPage.kpi.averageThroughput')}
                  </h3>
                  <div className="text-3xl font-bold text-slate-900 font-mono">{stats.packagesPerMinute} <span className="text-lg text-slate-500 font-sans">PPM</span></div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {/* Main Chart: Gewichtsverteilung mit Chart.js */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col min-h-[400px]">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-indigo-600" />
                      {t('statisticsPage.chart.weightDistributionTitle')}
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">{t('statisticsPage.chart.weightDistributionDesc')}</p>
                  </div>
                </div>

                {/* Hier wird das Chart.js Diagramm gerendert */}
                <div className="flex-1 w-full relative">
                  <Bar data={chartData} options={chartOptions as any} />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
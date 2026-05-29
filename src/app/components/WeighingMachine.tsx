/**
 * Mockup in Figma erstellt von: Mladen R.
 * Extraktion des Codes, Erweiterungen und Anbindung an das Backend: Teodor G.
 */

import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Home, User as UserIcon, BarChart3, Play, Square, Target, Scale, Users, Package, AlertTriangle, Activity, ListOrdered, ArrowDown, Check, Info, Sliders, Lock, X } from 'lucide-react';
import { AccountPage } from './AccountPage';
import { StatisticsPage } from './StatisticsPage';
import { UserManagementPage, type User } from './UserManagementPage';
import { ProductCatalogPage } from './ProductCatalogPage';
import type { Product } from './ProductCatalogPage';
import api from '../api';
import ErrorMessage from './ErrorMessage';

type TabType = 'home' | 'account' | 'statistics' | 'usermanagement' | 'products';

interface BucketSnapshot {
  bucketNr: number;
  empty: boolean;
  weight: number;
  iterations: number;
}

interface ProcessStatusData {
  processId: number;
  status: string;
  recentPortionWeight: number | null;
  unitsPacked: number;
  maxUnits: number;
  maxIterationsForReject: number;
  deadlocksDetected: number;
  // ANGEPASST: recentMessage ist nun ein Objekt mit den Sprachen
  recentMessage: Record<string, string>;
  bufferBuckets?: BucketSnapshot[];
  weighingBuckets?: BucketSnapshot[];
  memoryBuckets?: BucketSnapshot[];
  recentSelectedBuckets?: number[];
}

interface PackageUnit {
  id: number;
  measuredWeight: number;
  deviation: number;
  withinTolerance: boolean;
  createdAt: string;
}

const BucketView = ({
  type,
  data,
  maxIter = 3,
  isSelected = false
}: {
  type: 'buffer' | 'weigh' | 'memory',
  data?: BucketSnapshot,
  maxIter?: number,
  isSelected?: boolean
}) => {
  const sizeClasses = 'w-full aspect-[6/7]';

  if (!data) return <div className={`${sizeClasses} bg-slate-100 rounded-b-xl border border-slate-200`}></div>;

  const isFull = !data.empty;
  const isDeadlocked = data.iterations >= maxIter;

  let bgClass = 'bg-slate-50 border border-slate-200';
  let textClass = 'text-slate-400';

  if (isFull) {
    if (type === 'buffer') { bgClass = 'bg-sky-400 shadow-md shadow-sky-400/30 border-sky-500'; textClass = 'text-white'; }
    if (type === 'weigh') { bgClass = 'bg-blue-500 shadow-md shadow-blue-500/40 border-blue-600'; textClass = 'text-white'; }
    if (type === 'memory') { bgClass = 'bg-indigo-500 shadow-md shadow-indigo-500/40 border-indigo-600'; textClass = 'text-white'; }
  }

  if (isSelected) {
    bgClass = 'bg-emerald-50 border-emerald-400 ring-4 ring-emerald-400 ring-offset-1 scale-110 z-10 shadow-xl shadow-emerald-400/50';
  }

  const fontSizeClass = type === 'memory'
    ? 'text-[6px] sm:text-[7px] md:text-[9px] lg:text-[10px] xl:text-xs 2xl:text-sm'
    : 'text-[7px] sm:text-[8px] md:text-[10px] lg:text-xs xl:text-sm 2xl:text-base';

  return (
    <div className={`${sizeClasses} rounded-b-xl rounded-t-sm flex flex-col items-center justify-center relative transition-all duration-300 ${bgClass}`}>
      {isSelected ? (
        <Check className="w-2/3 h-2/3 text-emerald-500 animate-bounce" strokeWidth={3} />
      ) : isFull ? (
        <span className={`font-bold ${fontSizeClass} ${textClass}`}>{data.weight}g</span>
      ) : (
        <span className={`${fontSizeClass} text-slate-300`}>-</span>
      )}

      {type === 'memory' && data.iterations > 0 && !isSelected && (
        <div className="absolute bottom-0 w-full h-1.5 rounded-b-xl overflow-hidden bg-slate-800/10">
          <div className={`h-full w-full ${isDeadlocked ? 'bg-red-500' : 'bg-amber-400'}`} style={{ opacity: data.iterations / maxIter }}></div>
        </div>
      )}
    </div>
  );
};

export default function WeighingMachine({ userData, users, products, setProducts, language, categories, refreshProducts, refreshCategories }: { userData: any; users: User[]; products: Product[]; setProducts: (products: Product[]) => void; language: string; categories: any[]; refreshProducts: () => void; refreshCategories: () => void }) {
  const { t, i18n } = useTranslation();

  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('home');

  const [targetWeight, setTargetWeight] = useState(80);
  const [tolerance, setTolerance] = useState(5);
  const [maxPortions, setMaxPortions] = useState(100);
  const [maxAttempts, setMaxAttempts] = useState(3);

  const [selectedProductId, setSelectedProductId] = useState<string | undefined>(undefined);
  const [selectedProductName, setSelectedProductName] = useState<string>('Manuell');
  const [errorMessage, setErrorMessage] = useState('');

  const [process, setProcess] = useState<any>(null);
  const [statusData, setStatusData] = useState<ProcessStatusData | null>(null);

  // ANGEPASST: messageLog speichert nun Record<string, string> für die Übersetzungen
  const [messageLog, setMessageLog] = useState<{ time: string, msg: Record<string, string> }[]>([]);
  const [recentPackages, setRecentPackages] = useState<PackageUnit[]>([]);

  const prevMessageRef = useRef<string>('');

  useEffect(() => {
    const savedTargetWeight = sessionStorage.getItem('targetWeight');
    const savedTolerance = sessionStorage.getItem('tolerance');
    const savedMaxPortions = sessionStorage.getItem('maxPortions');
    const savedMaxAttempts = sessionStorage.getItem('maxAttempts');
    const savedProductId = sessionStorage.getItem('selectedProductId');
    const savedProductName = sessionStorage.getItem('selectedProductName');

    if (savedTargetWeight) setTargetWeight(parseInt(savedTargetWeight));
    if (savedTolerance) setTolerance(parseInt(savedTolerance));
    if (savedMaxPortions) setMaxPortions(parseInt(savedMaxPortions));
    if (savedMaxAttempts) setMaxAttempts(parseInt(savedMaxAttempts));

    if (savedProductId && savedProductId !== 'undefined') setSelectedProductId(savedProductId);
    if (savedProductName && savedProductName !== 'undefined') setSelectedProductName(savedProductName);
  }, [activeTab]);

  const getTranslationForLanguage = (product: Product, languageCode: string) => {
    const translation = product.translations.find(t => t.languageCode === languageCode);
    return { name: translation?.name || '', description: translation?.description || '' }
  };

  const handleProductSelect = (product: Product) => {
    setSelectedProductId(product.id);
    setSelectedProductName(getTranslationForLanguage(product, language).name);
    setTargetWeight(product.defaultTargetWeight);
    setTolerance(product.defaultTolerance);

    sessionStorage.setItem('targetWeight', product.defaultTargetWeight.toString());
    sessionStorage.setItem('tolerance', product.defaultTolerance.toString());
    sessionStorage.setItem('selectedProductId', product.id);
    sessionStorage.setItem('selectedProductName', getTranslationForLanguage(product, language).name);
  };

  const handleDeselectProduct = () => {
    setSelectedProductId(undefined);
    setSelectedProductName('Manuell');

    sessionStorage.removeItem('selectedProductId');
    sessionStorage.removeItem('selectedProductName');
  };

  const updateSessionParameter = (key: string, value: number) => {
    sessionStorage.setItem(key, value.toString());
  };

  const toggleMachine = () => {
    if (!isRunning) {
      const startPayload = {
        productConfigurationId: selectedProductId ? parseInt(selectedProductId) : null,
        targetWeight: targetWeight,
        tolerance: tolerance,
        maxUnits: maxPortions,
        maxIterationsForReject: maxAttempts
      };

      api.post("/api/process/start", startPayload)
        .then(response => {
          if (response.status === 200) {
            setIsRunning(true);
            setProcess(response.data);

            // ANGEPASST: Manuelles Start-Event als mehrsprachiges Objekt
            setMessageLog([{
              time: new Date().toLocaleTimeString(), msg: {
                de: 'Maschine gestartet',
                fr: 'Machine démarrée',
                en: 'Machine started'
              }
            }]);

            setRecentPackages([]);
            fetchStatus(response.data.processId);
          }
        })
        .catch(error => {
          const errorMsg = error.response?.data || "";
          const specificError = errorMsg.includes("configuration")
            ? t('weighingMachine.messages.checkParameters')
            : (errorMsg || t('weighingMachine.messages.unknownError'));

          setErrorMessage(t('weighingMachine.messages.startError') + specificError);
          setTimeout(() => setErrorMessage(''), 5000);
        });
    } else {
      const processIdToStop = process?.processId || statusData?.processId;
      if (!processIdToStop) return;

      api.post(`/api/process/${processIdToStop}/stop`, {})
        .then(response => {
          if (response.status === 204) {
            setIsRunning(false);
            setProcess(null);
            setStatusData(prev => prev ? { ...prev, status: "STOPPED" } : null);

            // ANGEPASST: Manuelles Stopp-Event als mehrsprachiges Objekt
            addLogMessage({
              de: 'Maschine gestoppt',
              fr: 'Machine arrêtée',
              en: 'Machine stopped'
            });
          }
        })
        .catch(() => {
          setErrorMessage(t('weighingMachine.messages.stopError'));
          setTimeout(() => setErrorMessage(''), 5000);
        });
    }
  };

  // ANGEPASST: Erwartet nun Record<string, string>
  const addLogMessage = (msg: Record<string, string>) => {
    setMessageLog(prev => [{ time: new Date().toLocaleTimeString(), msg }, ...prev].slice(0, 8));
  };

  const fetchStatus = (processId: string | number) => {
    api.get(`/api/process/${processId}/status`)
      .then(response => {
        if (response.status === 200) {
          const data: ProcessStatusData = response.data;
          setStatusData(data);
          console.log("Status data:", response.data);
          if (data.recentMessage) {
            // ANGEPASST: Wir vergleichen den deutschen String, um zu prüfen ob es eine NEUE Nachricht ist
            const currentMsgDe = data.recentMessage['de'];
            if (currentMsgDe && currentMsgDe !== prevMessageRef.current) {
              addLogMessage(data.recentMessage);
              prevMessageRef.current = currentMsgDe;
            }
          }

          if (data.status === "FINISHED" || data.status === "STOPPED") {
            setIsRunning(false);
            setProcess(null);
          }
        }
      })
      .catch(console.error);
  };

  const fetchProcessDetails = (processId: string | number) => {
    api.get(`/api/process/${processId}`)
      .then(response => {
        if (response.status === 200 && response.data.packages) {
          const pkgs = response.data.packages;
          setRecentPackages(pkgs.slice(-20));
        }
      })
      .catch(console.error);
  };

  useEffect(() => {
    let statusIntervalId: any;
    let detailIntervalId: any;

    if (isRunning && (process?.processId || statusData?.processId)) {
      const currentId = process?.processId || statusData?.processId;

      statusIntervalId = setInterval(() => {
        fetchStatus(currentId);
      }, 250);

      detailIntervalId = setInterval(() => {
        fetchProcessDetails(currentId);
      }, 2500);
    }

    return () => {
      if (statusIntervalId) clearInterval(statusIntervalId);
      if (detailIntervalId) clearInterval(detailIntervalId);
    };
  }, [isRunning, process]);


  useEffect(() => {
    let intervalId: any;
    if (!isRunning) {
      intervalId = setInterval(() => {
        api.get("/api/process/active").then(response => {
          if (response.status === 200 && response.data) {
            setIsRunning(true);
            setProcess(response.data);
            fetchStatus(response.data.processId);
          }
        }).catch(() => {
        });
      }, 2000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isRunning]);

  // Synchronize process parameters to local state when an active process is running
  useEffect(() => {
    if (process) {
      if (process.targetWeight) setTargetWeight(process.targetWeight);
      if (process.tolerance) setTolerance(process.tolerance);
      if (process.maxUnits !== undefined) setMaxPortions(process.maxUnits);
      if (process.maxIterationsForReject) setMaxAttempts(process.maxIterationsForReject);

      const activeProdId = process.productConfigurationId?.toString();
      setSelectedProductId(activeProdId || undefined);
    }
  }, [process]);

  // Dynamically resolve product name and keep it in sync with language / product changes
  useEffect(() => {
    if (selectedProductId) {
      const prod = products.find(p => p.id?.toString() === selectedProductId);
      if (prod) {
        setSelectedProductName(getTranslationForLanguage(prod, language).name);
      } else {
        setSelectedProductName(`Product #${selectedProductId}`);
      }
    } else {
      setSelectedProductName('Manuell');
    }
  }, [selectedProductId, products, language]);

  const userRole = userData?.role?.toUpperCase() || '';
  const hasPermission = userRole === 'ADMIN' || userRole === 'OPERATOR';
  const hasProduct = selectedProductId !== undefined && selectedProductId !== null && selectedProductId !== '' && selectedProductId !== 'undefined';
  const hasValidSettings = targetWeight > 0 && tolerance > 0 && maxPortions >= 0 && maxAttempts > 0;

  const canStart = hasPermission && hasValidSettings;
  const isStartDisabled = !isRunning && !canStart;

  const isViewer = userRole === 'VIEWER';
  const isProcessOwner = process?.userId === userData?.userId;
  const canStop = userRole === 'ADMIN' || isProcessOwner;
  const isStopDisabled = isRunning && !canStop;

  const tabs = [
    { id: 'home' as TabType, icon: Home, label: t('weighingMachine.tabs.home') },
    ...(!isViewer ? [{ id: 'products' as TabType, icon: Package, label: t('weighingMachine.tabs.products') }] : []),
    { id: 'statistics' as TabType, icon: BarChart3, label: t('weighingMachine.tabs.statistics') },
    ...(userRole === 'ADMIN' ? [{ id: 'usermanagement' as TabType, icon: Users, label: t('weighingMachine.tabs.users') }] : []),
    { id: 'account' as TabType, icon: UserIcon, label: t('weighingMachine.tabs.account') }
  ];

  // Infinity calculation logic
  const currentMaxUnits = statusData ? statusData.maxUnits : maxPortions;
  const isInfinite = currentMaxUnits === 0;
  const displayMaxUnits = isInfinite ? '∞' : currentMaxUnits;

  const progressPercent = isInfinite
    ? 100
    : (statusData && statusData.maxUnits > 0
      ? Math.min(100, Math.round((statusData.unitsPacked / statusData.maxUnits) * 100))
      : 0);

  const yieldPercent = recentPackages.length > 0
    ? Math.round((recentPackages.filter(p => p.withinTolerance).length / recentPackages.length) * 100)
    : 100;

  return (
    <div className="flex flex-col h-full bg-slate-50">
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <nav className="flex justify-around items-center h-16">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 px-6 py-2 rounded-lg transition-all ${activeTab === tab.id ? 'text-indigo-600 bg-indigo-50' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                  }`}
              >
                <Icon className="w-6 h-6" />
                <span className="text-xs">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {activeTab === 'account' ? <AccountPage userData={userData} /> :
        activeTab === 'usermanagement' ? <UserManagementPage users={users} /> :
          activeTab === 'products' ? <ProductCatalogPage selectedProductId={selectedProductId} onProductSelect={handleProductSelect} products={products} setProducts={setProducts} role={userData?.role} language={language} categories={categories} refreshProducts={refreshProducts} refreshCategories={refreshCategories} /> :
            activeTab === 'statistics' ? <StatisticsPage /> :
              activeTab === 'home' ? (
                <main className="flex-1 p-6 relative flex flex-col gap-6 overflow-y-auto">
                  {errorMessage && (
                    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-md">
                      <ErrorMessage message={errorMessage} />
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className={`bg-gradient-to-br rounded-2xl shadow-lg p-6 text-white flex flex-col justify-center relative overflow-hidden transition-colors ${hasProduct ? 'from-indigo-600 to-blue-700' : 'from-slate-600 to-slate-700'
                      }`}>
                      <div className="absolute top-0 right-0 p-4 opacity-20">
                        <Target className="w-24 h-24" />
                      </div>
                      <div className="text-white/80 text-sm font-medium mb-1 z-10">{t('weighingMachine.dashboard.currentProgram')}</div>
                      <div className="text-4xl font-mono font-bold z-10">{targetWeight > 0 ? `${targetWeight}g` : '--'}</div>
                      <div className="flex items-center gap-4 mt-4 z-10">
                        <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded text-xs">
                          <Scale className="w-3 h-3" /> ±{tolerance}g
                        </div>
                        <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded text-xs">
                          <Package className="w-3 h-3" /> {hasProduct ? selectedProductName : t('weighingMachine.dashboard.manualConfig')}
                          {hasProduct && !isRunning && (
                            <button
                              onClick={handleDeselectProduct}
                              className="ml-1 opacity-70 hover:opacity-100 hover:text-red-200 transition-opacity"
                              title={t('weighingMachine.dashboard.deselectProduct')}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 flex items-center justify-between">
                      <div>
                        <div className="text-slate-500 text-sm font-medium mb-1">{t('weighingMachine.dashboard.progress')}</div>
                        <div className="text-3xl font-bold text-slate-800 font-mono">
                          {statusData?.unitsPacked || 0} <span className="text-lg text-slate-400">/ {displayMaxUnits}</span>
                        </div>
                      </div>
                      <div className="relative w-20 h-20">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle cx="40" cy="40" r="32" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
                          <circle
                            cx="40" cy="40" r="32" stroke="currentColor" strokeWidth="8" fill="transparent"
                            strokeDasharray="201"
                            strokeDashoffset={201 - (201 * progressPercent) / 100}
                            className={`transition-all duration-500 ease-out ${isInfinite && isRunning ? 'text-indigo-400 animate-pulse' : 'text-indigo-600'}`}
                          />
                        </svg>
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-sm font-bold text-slate-700 flex items-center justify-center">
                          {isInfinite ? <span className="text-3xl font-normal leading-none mt-1">∞</span> : `${progressPercent}%`}
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="text-slate-500 text-sm font-medium mb-1">{t('weighingMachine.dashboard.yield')}</div>
                          <div className="text-2xl font-bold text-emerald-600 font-mono">{yieldPercent}%</div>
                        </div>
                        <Activity className="w-8 h-8 text-emerald-100" />
                      </div>
                      <div className="flex justify-between items-end mt-4 pt-4 border-t border-slate-100">
                        <div>
                          <div className="text-slate-500 text-xs font-medium">{t('weighingMachine.dashboard.deadlocks')}</div>
                          <div className="text-lg font-bold text-slate-800 font-mono">{statusData?.deadlocksDetected || 0}</div>
                        </div>
                        {statusData?.deadlocksDetected && statusData.deadlocksDetected > 0 ? (
                          <AlertTriangle className="w-5 h-5 text-amber-500" />
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 flex-1 min-h-[350px]">
                    <div className="xl:col-span-2 bg-white rounded-2xl shadow-md border border-slate-100 p-6 flex flex-col">
                      <div className="flex justify-between items-center mb-6">
                        <div className="text-slate-700 font-bold text-lg flex items-center gap-2">
                          <ArrowDown className="w-5 h-5 text-indigo-500" />
                          {t('weighingMachine.liveView.title')}
                        </div>
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${isRunning ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            {isRunning ? t('weighingMachine.liveView.systemActive') : t('weighingMachine.liveView.systemStopped')}
                          </span>
                        </div>
                      </div>

                      <div className="w-full h-full bg-slate-50 rounded-xl border border-slate-100 p-2 sm:p-4">
                        <div className="grid grid-cols-8 gap-1 sm:gap-2 md:gap-3 lg:gap-4 pb-2">
                          {[0, 1, 2, 3, 4, 5, 6, 7].map((channelIndex) => (
                            <div key={channelIndex} className="flex flex-col items-center gap-1 sm:gap-1.5 md:gap-2 p-1 sm:p-2 md:p-3 bg-white rounded-lg shadow-sm border border-slate-100 max-w-[150px] mx-auto w-full">
                              <div className="text-[9px] sm:text-[10px] md:text-xs lg:text-sm font-bold text-slate-400 mb-1 text-center">
                                <span className="hidden sm:inline">{t('weighingMachine.liveView.channel')} </span>
                                {channelIndex + 1}
                              </div>

                              <BucketView
                                type="buffer"
                                data={statusData?.bufferBuckets?.[channelIndex]}
                              />
                              <BucketView
                                type="weigh"
                                data={statusData?.weighingBuckets?.[channelIndex]}
                              />
                              <div className="flex w-full gap-1 sm:gap-1.5 mt-1.5 sm:mt-2">
                                <div className="flex-1 min-w-0">
                                  <BucketView
                                    type="memory"
                                    data={statusData?.memoryBuckets?.[channelIndex * 2]}
                                    maxIter={statusData?.maxIterationsForReject || maxAttempts}
                                    isSelected={statusData?.recentSelectedBuckets?.includes(statusData?.memoryBuckets?.[channelIndex * 2]?.bucketNr ?? -1)}
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <BucketView
                                    type="memory"
                                    data={statusData?.memoryBuckets?.[channelIndex * 2 + 1]}
                                    maxIter={statusData?.maxIterationsForReject || maxAttempts}
                                    isSelected={statusData?.recentSelectedBuckets?.includes(statusData?.memoryBuckets?.[channelIndex * 2 + 1]?.bucketNr ?? -1)}
                                  />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="xl:col-span-1 flex flex-col gap-6">

                      <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-5 flex flex-col">
                        <div className="text-slate-700 font-semibold flex items-center justify-between mb-4">
                          <div className="flex items-center gap-2">
                            <Sliders className="w-5 h-5 text-indigo-500" />
                            {t('weighingMachine.parameters.title')}
                          </div>
                        </div>

                        {hasProduct && (
                          <div className="mb-4 flex items-start justify-between gap-2 bg-indigo-50/50 text-indigo-600 px-3 py-2.5 rounded-lg border border-indigo-100 text-xs leading-relaxed">
                            <div className="flex items-start gap-2">
                              <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                              <span dangerouslySetInnerHTML={{ __html: t('weighingMachine.parameters.productLock', { name: selectedProductName }) }}></span>
                            </div>
                            {!isRunning && (
                              <button
                                onClick={handleDeselectProduct}
                                className="flex items-center gap-1 text-indigo-500 hover:text-indigo-700 bg-white hover:bg-indigo-50 px-2 py-1 rounded border border-indigo-200 transition-colors shadow-sm whitespace-nowrap"
                              >
                                <X className="w-3 h-3 text-red-600" />
                              </button>
                            )}
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                              {t('weighingMachine.parameters.weight')} {hasProduct && <Lock className="w-3 h-3 text-indigo-400" />}
                            </label>
                            <input
                              type="number"
                              value={targetWeight}
                              onChange={(e) => {
                                setTargetWeight(Number(e.target.value));
                                updateSessionParameter('targetWeight', Number(e.target.value));
                              }}
                              disabled={hasProduct || isRunning}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-slate-100"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                              {t('weighingMachine.parameters.tolerance')} {hasProduct && <Lock className="w-3 h-3 text-indigo-400" />}
                            </label>
                            <input
                              type="number"
                              value={tolerance}
                              onChange={(e) => {
                                setTolerance(Number(e.target.value));
                                updateSessionParameter('tolerance', Number(e.target.value));
                              }}
                              disabled={hasProduct || isRunning}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed disabled:bg-slate-100"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">{t('weighingMachine.parameters.targetAmount')}</label>
                            <input
                              type="number"
                              value={maxPortions}
                              onChange={(e) => {
                                setMaxPortions(Number(e.target.value));
                                updateSessionParameter('maxPortions', Number(e.target.value));
                              }}
                              disabled={isRunning}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">{t('weighingMachine.parameters.maxAttempts')}</label>
                            <input
                              type="number"
                              value={maxAttempts}
                              onChange={(e) => {
                                setMaxAttempts(Number(e.target.value));
                                updateSessionParameter('maxAttempts', Number(e.target.value));
                              }}
                              disabled={isRunning}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-6 flex flex-col items-center justify-center">

                        {isStopDisabled && isRunning && (
                          <div className="flex items-center gap-2 mb-4 text-xs font-medium text-amber-600 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200 w-full justify-center text-center">
                            <Info className="w-4 h-4 shrink-0" />
                            <span>{t('weighingMachine.messages.adminStopOnly')}</span>
                          </div>
                        )}

                        <button
                          onClick={(isStartDisabled || isStopDisabled) ? undefined : toggleMachine}
                          disabled={isStartDisabled || isStopDisabled}
                          className={`w-full py-5 rounded-xl font-bold text-xl text-white shadow-lg transition-all transform flex items-center justify-center gap-3 ${isRunning
                            ? isStopDisabled
                              ? 'bg-slate-300 cursor-not-allowed shadow-none'
                              : 'bg-rose-500 hover:bg-rose-600 shadow-rose-500/30 hover:scale-[1.02] active:scale-[0.98] cursor-pointer'
                            : isStartDisabled
                              ? 'bg-slate-300 cursor-not-allowed shadow-none'
                              : 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/30 hover:scale-[1.02] active:scale-[0.98] cursor-pointer'
                            }`}
                        >
                          {isRunning ? (
                            <><Square className="w-6 h-6 fill-current" /> {t('weighingMachine.buttons.stop')}</>
                          ) : (
                            <><Play className="w-6 h-6 fill-current" /> {t('weighingMachine.buttons.start')}</>
                          )}
                        </button>

                        {isStartDisabled && !isRunning && (
                          <div className="flex items-center gap-2 mt-4 text-xs font-medium text-amber-600 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200 w-full justify-center">
                            <Info className="w-4 h-4 shrink-0" />
                            <span>
                              {!hasPermission
                                ? t('weighingMachine.messages.noPermission')
                                : t('weighingMachine.messages.invalidParameters')}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-5 flex-1 flex flex-col max-h-[300px]">
                        <div className="text-slate-700 font-semibold flex items-center gap-2 mb-3">
                          <ListOrdered className="w-5 h-5 text-indigo-500" />
                          {t('weighingMachine.logs.title')}
                        </div>
                        <div className="overflow-y-auto pr-2 space-y-2 flex-1">
                          {messageLog.length === 0 ? (
                            <div className="text-slate-400 text-sm text-center mt-4">{t('weighingMachine.logs.empty')}</div>
                          ) : (
                            messageLog.map((log, index) => {
                              // ANGEPASST: Dynamisches Abrufen des passenden Textes basierend auf der aktuellen Sprache
                              const currentLang = i18n.language.substring(0, 2);
                              const localizedMsg = log.msg[currentLang] || log.msg['de'] || 'Unbekannte Nachricht';

                              return (
                                <div key={index} className="flex gap-2 text-xs p-2.5 rounded-lg bg-slate-50 border border-slate-100 animate-fadeIn">
                                  <span className="text-slate-400 font-mono shrink-0 mt-0.5">{log.time}</span>
                                  <span className="text-slate-700 font-medium leading-tight">{localizedMsg}</span>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </main>
              ) : (
                <div />
              )}
    </div>
  );
}
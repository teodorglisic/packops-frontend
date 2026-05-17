import { useState, useEffect } from 'react';
import { Home, User, Settings, BarChart3, Play, Square, Target, Gauge, Scale, Users, Package, Shuffle, Info } from 'lucide-react';
import { AccountPage } from './AccountPage';
import { SettingsPage } from './SettingsPage';
import { StatisticsPage } from './StatisticsPage';
import { UserManagementPage } from './UserManagementPage';
import { ProductCatalogPage } from './ProductCatalogPage';
import type { Product } from './ProductCatalogPage';
import { MixingRulesPage } from './MixingRulesPage';
import api from '../api';
import ErrorMessage from './ErrorMessage';

type TabType = 'home' | 'account' | 'settings' | 'statistics' | 'usermanagement' | 'products' | 'mixingrules';

interface User {
  userId?: number;
  username: string;
  email: string;
  role: string;
  createdAt: string;
  lastLogin?: string;
}

interface ProcessStatusData {
  processId: number;
  status: string;
  recentPortionWeight: number | null;
  unitsPacked: number;
  maxUnits: number;
  recentMessage: string;
}

interface PackageUnit {
  id: number;
  measuredWeight: number;
  deviation: number;
  withinTolerance: boolean;
  createdAt: string;
}

export function WeighingMachine({ loginData, userData, users, products, setProducts }: { loginData: any; userData: any; users: User[]; products: Product[]; setProducts: (products: Product[]) => void }) {
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [speed, setSpeed] = useState(0);
  const [targetWeight, setTargetWeight] = useState(80);
  const [language, setLanguage] = useState<'de' | 'en' | 'fr'>('de');
  const [tolerance, setTolerance] = useState(5);
  const [maxSpeed, setMaxSpeed] = useState(100);
  const [selectedProductId, setSelectedProductId] = useState<string | undefined>(undefined);
  const [selectedProductName, setSelectedProductName] = useState<string>('Manuell');
  const [errorMessage, setErrorMessage] = useState('');
  
  const [process, setProcess] = useState<any>(null);
  const [statusData, setStatusData] = useState<ProcessStatusData | null>(null);
  const [recentPackages, setRecentPackages] = useState<PackageUnit[]>([]);

  // Lade Settings aus sessionStorage
  useEffect(() => {
    const savedTargetWeight = sessionStorage.getItem('targetWeight');
    const savedTolerance = sessionStorage.getItem('tolerance');
    const savedSpeed = sessionStorage.getItem('maxSpeed');
    const savedProductId = sessionStorage.getItem('selectedProductId');
    const savedProductName = sessionStorage.getItem('selectedProductName');
    
    if (savedTargetWeight) setTargetWeight(parseInt(savedTargetWeight));
    if (savedTolerance) setTolerance(parseInt(savedTolerance));
    if (savedSpeed) setMaxSpeed(parseInt(savedSpeed));
    
    if (savedProductId && savedProductId !== 'undefined') setSelectedProductId(savedProductId);
    if (savedProductName && savedProductName !== 'undefined') setSelectedProductName(savedProductName);
  }, [activeTab]);

  const handleProductSelect = (product: Product) => {
    setSelectedProductId(product.id);
    setSelectedProductName(product.name);
    setTargetWeight(product.defaultTargetWeight);
    setTolerance(product.defaultTolerance);
    
    sessionStorage.setItem('targetWeight', product.defaultTargetWeight.toString());
    sessionStorage.setItem('tolerance', product.defaultTolerance.toString());
    sessionStorage.setItem('selectedProductId', product.id);
    sessionStorage.setItem('selectedProductName', product.name);
  };

  const toggleMachine = () => {
    if (!isRunning) {
      const startPayload = {
        productConfigurationId: selectedProductId ? parseInt(selectedProductId) : null,
        targetWeight: targetWeight,
        tolerance: tolerance,
        maxUnits: 100
      };

      api.post("/api/process/start", startPayload).then(response => {
        if (response.status === 200) {
          console.log("Process started successfully");
          setIsRunning(true);
          setProcess(response.data);
          setRecentPackages([]);
          fetchStatus(response.data.processId);
        }
      }).catch(error => {
        console.error("Failed to start process:", error);
        setErrorMessage('Fehler beim Starten der Maschine: ' + ((error.response?.data)?.includes("configuration") ? "Bitte setzen Sie die Parameter im Tab Einstellungen" : "Unbekannter Fehler"));
        setTimeout(() => {
          setErrorMessage('');
        }, 5000);
      });
    } else {
      const processIdToStop = process?.processId || statusData?.processId;
      if (!processIdToStop) return;

      api.post("/api/process/" + processIdToStop + "/stop", {}).then(response => {
        if (response.status === 204) {
          console.log("Process stopped successfully");
          setIsRunning(false);
          setProcess(null);
          setStatusData(prev => prev ? { ...prev, status: "STOPPED" } : null);
        }
      }).catch(error => {
        console.error("Failed to stop process:", error);
      });
    }
  };

  const fetchStatus = (processId: string | number) => {
    if (!processId) return;

    // Hole den Maschinenstatus
    api.get("/api/process/" + processId + "/status").then(response => {
      if (response.status === 200) {
        const data: ProcessStatusData = response.data;
        setStatusData(data);
        
        // Simuliere Geschwindigkeit für das Dashboard
        setSpeed(data.unitsPacked > 0 ? Math.floor(Math.random() * 15) + 50 : 0);
        
        if (data.status === "FINISHED" || data.status === "STOPPED") {
          console.log("Process finished successfully");
          setIsRunning(false);
          setProcess(null);
          setSpeed(0);
        }
      } 
    }).catch(error => {
      console.error("Failed to fetch process status:", error);
      setErrorMessage(error.response?.data || 'Fehler beim Abrufen des Maschinenstatus');
    });

    // Hole die Prozessdetails (inkl. Pakete), um das tatsächliche Paketgewicht anzuzeigen
    api.get("/api/process/" + processId).then(response => {
      if (response.status === 200 && response.data.packages) {
        setRecentPackages(response.data.packages);
      }
    }).catch(error => {
      console.error("Failed to fetch process details:", error);
    });
  };

  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    if (isRunning && (process?.processId || statusData?.processId)) {
      const currentId = process?.processId || statusData?.processId;
      intervalId = setInterval(() => {
        fetchStatus(currentId);
      }, 500); // Schnelles Update
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isRunning, process]);

  // Startbedingungen prüfen
  const userRole = userData?.role?.toUpperCase() || '';
  const hasPermission = userRole === 'ADMIN' || userRole === 'OPERATOR';
  const hasProduct = selectedProductId !== undefined && selectedProductId !== null && selectedProductId !== '' && selectedProductId !== 'undefined';
  const hasValidSettings = targetWeight > 0 && tolerance > 0;
  
  const canStart = hasPermission && hasProduct && hasValidSettings;
  const isStartDisabled = !isRunning && !canStart;

  // Letztes erstelltes Paket für die zentrale Anzeige finden
  const lastPackageWeight = recentPackages.length > 0 
    ? recentPackages[recentPackages.length - 1].measuredWeight 
    : null;

  const tabs = [
    { id: 'home' as TabType, icon: Home, label: 'Home' },
    { id: 'products' as TabType, icon: Package, label: 'Produkte' },
    { id: 'settings' as TabType, icon: Settings, label: 'Einstellungen' },
    { id: 'statistics' as TabType, icon: BarChart3, label: 'Statistiken' },
    ...(userRole === 'ADMIN' ? [{ id: 'usermanagement' as TabType, icon: Users, label: 'Benutzer' }] : []),
    { id: 'mixingrules' as TabType, icon: Shuffle, label: 'Mischregeln' },
    { id: 'account' as TabType, icon: User, label: 'Account' }
  ];

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <header className="bg-white/80 backdrop-blur-sm border-b border-indigo-100 shadow-sm">
        <nav className="flex justify-around items-center h-16">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 px-6 py-2 rounded-lg transition-all ${ 
                  activeTab === tab.id
                    ? 'text-indigo-600 bg-indigo-50'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-6 h-6" />
                <span className="text-xs">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {activeTab === 'account' ? (
        <AccountPage loginData={loginData} userData={userData} />
      ) : activeTab === 'usermanagement' ? (
        <UserManagementPage users={users} />
      ) : activeTab === 'products' ? (
        <ProductCatalogPage 
          selectedProductId={selectedProductId}
          onProductSelect={handleProductSelect}
          products={products}
          setProducts={setProducts}
          role={userData?.role}
        />
      ) : activeTab === 'home' ? (
        <main className="flex-1 p-8 relative">
          {errorMessage && (
            <div className="absolute top-8 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-md">
              <ErrorMessage message={errorMessage} />
            </div>
          )}

          {/* Oben Links: Set weight */}
          <div className="absolute top-8 left-8">
            <div className={`bg-gradient-to-br rounded-xl shadow-lg p-6 text-white transition-colors ${hasProduct ? 'from-indigo-500 to-blue-600' : 'from-slate-400 to-slate-500'}`}>
              <div className="text-sm opacity-90 mb-1">Zielgewicht</div>
              <div className="text-4xl font-mono font-bold">{targetWeight > 0 ? `${targetWeight}g` : '--'}</div>
              <div className="text-xs opacity-75 mt-2 flex items-center gap-1">
                <Package className="w-3 h-3" />
                {hasProduct ? selectedProductName : 'Kein Produkt gewählt'}
              </div>
            </div>
          </div>

          {/* Oben Rechts: Aktive Parameter */}
          <div className="absolute top-8 right-8">
            <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border border-indigo-100 min-w-[200px]">
              <div className="text-xs font-semibold text-indigo-600 mb-3">Aktive Parameter</div>
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-gradient-to-br from-indigo-100 to-blue-100 rounded-lg flex items-center justify-center">
                    <Target className="w-3.5 h-3.5 text-indigo-600" />
                  </div>
                  <div className="flex-1">
                    <div className="text-[9px] text-slate-500">Zielgewicht</div>
                    <div className="text-sm font-bold text-slate-900 font-mono">{targetWeight}g</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-gradient-to-br from-indigo-100 to-blue-100 rounded-lg flex items-center justify-center">
                    <Scale className="w-3.5 h-3.5 text-indigo-600" />
                  </div>
                  <div className="flex-1">
                    <div className="text-[9px] text-slate-500">Toleranz</div>
                    <div className="text-sm font-bold text-slate-900 font-mono">±{tolerance}g</div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-gradient-to-br from-indigo-100 to-blue-100 rounded-lg flex items-center justify-center">
                    <Gauge className="w-3.5 h-3.5 text-indigo-600" />
                  </div>
                  <div className="flex-1">
                    <div className="text-[9px] text-slate-500">Max Speed</div>
                    <div className="text-sm font-bold text-slate-900 font-mono">{maxSpeed}%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Zentrale Anzeige */}
          <div className="flex items-center justify-center h-full">
            <div className="bg-white rounded-3xl shadow-2xl p-12 border border-indigo-100 min-w-[350px]">
              <div className="text-center">
                <div className="text-slate-500 mb-3 text-lg">Letztes Paketgewicht</div>
                <div className="font-mono font-bold bg-gradient-to-r from-indigo-500 to-blue-600 bg-clip-text text-transparent text-[64px]">
                  {isRunning && lastPackageWeight != null 
                    ? `${lastPackageWeight}g` 
                    : (isRunning ? "Produziert..." : "--g")
                  }
                </div>
              </div>
            </div>
          </div>

          {/* Unten Links: Status und Speed */}
          <div className="absolute bottom-8 left-8 space-y-4">
            <div className={`bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-5 border-l-4 ${isRunning ? 'border-emerald-500' : 'border-slate-300'}`}>
              <div className="text-xs text-slate-500 mb-2">Status</div>
              <div className="flex items-center gap-3">
                <div
                  className={`w-3 h-3 rounded-full ${
                    isRunning ? 'bg-emerald-500 animate-pulse shadow-lg shadow-emerald-500/50' : 'bg-slate-300'
                  }`}
                />
                <span className={`font-semibold ${isRunning ? 'text-emerald-600' : 'text-slate-600'}`}>
                  {isRunning ? 'Maschine läuft' : 'Maschine gestoppt'}
                </span>
              </div>
            </div>

            <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-5 border-l-4 border-indigo-500">
              <div className="text-xs text-slate-500 mb-2">Speed (PPM)</div>
              <div className="text-3xl font-mono font-bold text-slate-900">
                {isRunning ? speed : '--'}
              </div>
            </div>
          </div>

          {/* Unten Rechts: Start/Stopp Button & Hinweis */}
          <div className="absolute bottom-8 right-8 flex flex-col items-end gap-4">
            {isStartDisabled && (
              <div className="flex items-center gap-2 text-xs font-medium text-amber-600 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200 shadow-sm max-w-xs text-right">
                <Info className="w-4 h-4 shrink-0" />
                <span>
                  {!hasPermission 
                    ? 'Keine Berechtigung zum Starten.' 
                    : !hasProduct 
                      ? 'Bitte zuerst ein Produkt wählen.' 
                      : 'Bitte Gewicht und Toleranz einstellen.'}
                </span>
              </div>
            )}
            
            <button
              onClick={isStartDisabled ? undefined : toggleMachine}
              disabled={isStartDisabled}
              className={`w-36 h-36 rounded-full shadow-2xl flex flex-col items-center justify-center transition-all transform ${
                isRunning
                  ? 'bg-gradient-to-br from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 shadow-red-500/50 hover:scale-105 active:scale-95 cursor-pointer'
                  : isStartDisabled
                    ? 'bg-slate-300 cursor-not-allowed shadow-none'
                    : 'bg-gradient-to-br from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 shadow-emerald-500/50 hover:scale-105 active:scale-95 cursor-pointer'
              }`}
            >
              {isRunning ? (
                <>
                  <Square className="w-14 h-14 text-white fill-white" />
                  <span className="text-white font-bold mt-2 text-lg">STOPP</span>
                </>
              ) : (
                <>
                  <Play className="w-14 h-14 text-white fill-white translate-x-1" />
                  <span className="text-white font-bold mt-2 text-lg">START</span>
                </>
              )}
            </button>
          </div>
        </main>
      ) : activeTab === 'settings' ? (
        <SettingsPage
          targetWeight={targetWeight}
          onTargetWeightChange={setTargetWeight}
          tolerance={tolerance}
          onToleranceChange={setTolerance}
          language={language}
          onLanguageChange={setLanguage}
          isProductSelected={hasProduct}
        />
      ) : activeTab === 'statistics' ? (
        <StatisticsPage />
      ) : activeTab === 'mixingrules' ? (
        <MixingRulesPage />
      ) : (
        <main className="flex-1 p-8 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Coming Soon</h2>
            <p className="text-slate-500">Dieser Bereich ist noch in Entwicklung</p>
          </div>
        </main>
      )}
    </div>
  );
}
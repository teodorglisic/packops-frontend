import { useState, useEffect } from 'react';
import { Home, User, Settings, BarChart3, Play, Square, Target, Gauge, Scale, Users, Package, Shuffle } from 'lucide-react';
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

export function WeighingMachine( {loginData, userData, users, products, setProducts}: {loginData: any; userData: any; users: User[]; products: Product[]; setProducts: (products: Product[]) => void}) {
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [speed, setSpeed] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<'Admin' | 'Operator' | 'Viewer'>('Admin'); // For demo, default to Admin
  const [targetWeight, setTargetWeight] = useState(80);
  const [language, setLanguage] = useState<'de' | 'en' | 'fr'>('de');
  const [tolerance, setTolerance] = useState(5);
  const [maxSpeed, setMaxSpeed] = useState(100);
  const [selectedProductId, setSelectedProductId] = useState<string | undefined>(undefined);
  const [selectedProductName, setSelectedProductName] = useState<string>('Manuell');
  const [process, setProcess] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Lade Settings aus localStorage
  useEffect(() => {
    const savedTargetWeight = localStorage.getItem('targetWeight');
    const savedTolerance = localStorage.getItem('tolerance');
    const savedSpeed = localStorage.getItem('maxSpeed');
    const savedProductId = localStorage.getItem('selectedProductId');
    const savedProductName = localStorage.getItem('selectedProductName');
    
    if (savedTargetWeight) setTargetWeight(parseInt(savedTargetWeight));
    if (savedTolerance) setTolerance(parseInt(savedTolerance));
    if (savedSpeed) setMaxSpeed(parseInt(savedSpeed));
    if (savedProductId) setSelectedProductId(savedProductId);
    if (savedProductName) setSelectedProductName(savedProductName);
  }, [activeTab]); // Reload when switching tabs

  const handleProductSelect = (product: Product) => {
    setSelectedProductId(product.id);
    setSelectedProductName(product.name);
    setTargetWeight(product.defaultTargetWeight);
    setTolerance(product.defaultTolerance);
    
    // Save to localStorage
    localStorage.setItem('targetWeight', product.defaultTargetWeight.toString());
    localStorage.setItem('tolerance', product.defaultTolerance.toString());
    localStorage.setItem('selectedProductId', product.id);
    localStorage.setItem('selectedProductName', product.name);
  };


  const toggleMachine = () => {
    if (!isRunning) {
      api.post("/api/process/start", {}).then(response => {
      if (response.status === 200) {
        console.log("Process started successfully");
        console.log(response.data);
        setIsRunning(true);
        setProcess(response.data);
      }
    }).catch(error => {
      console.error("Failed to start process:", error);
      setErrorMessage('Fehler beim Starten der Maschine:' + ((error.response?.data)?.includes("configuration")? "Bitte setzen Sie die Parameter im Tab Einstellungen" : "Unbekannter Fehler"));
      setTimeout(() => {
        setErrorMessage('');
      }, 5000);
    });
    } else {
      api.post("/api/process/" + process?.id + "/stop", {}).then(response => {
        if (response.status === 200) {
          console.log("Process stopped successfully");
          console.log(response.data);
          setIsRunning(false);
          setProcess(null);
        }
      }).catch(error => {
        console.error("Failed to stop process:", error);
      });
    }

  };

  const tabs = [
    { id: 'home' as TabType, icon: Home, label: 'Home' },
    { id: 'products' as TabType, icon: Package, label: 'Produkte' },
    { id: 'account' as TabType, icon: User, label: 'Account' },
    { id: 'settings' as TabType, icon: Settings, label: 'Einstellungen' },
    { id: 'statistics' as TabType, icon: BarChart3, label: 'Statistiken' },
    // Only show User Management for Admins
    ...((userData?.role)?.toUpperCase() === 'Admin'.toUpperCase() ? [{ id: 'usermanagement' as TabType, icon: Users, label: 'Benutzer' }] : []),
    { id: 'mixingrules' as TabType, icon: Shuffle, label: 'Mischregeln' },
  ];

  

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header mit Tabs */}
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

      
    
      {/* Content basierend auf aktiven Tab */}
      {activeTab === 'account' ? (
        <AccountPage
          loginData={loginData}
          userData={userData}
        />
      ) : activeTab === 'usermanagement' ? (
        <UserManagementPage users={users} />
      ) : activeTab === 'products' ? (
        <ProductCatalogPage 
          selectedProductId={selectedProductId}
          onProductSelect={handleProductSelect}
          products={products}
          setProducts={setProducts}
          role = {userData?.role}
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
            <div className="bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
              <div className="text-sm opacity-90 mb-1">Zielgewicht</div>
              <div className="text-4xl font-mono font-bold">{targetWeight}g</div>
              {selectedProductName && (
                <div className="text-xs opacity-75 mt-2 flex items-center gap-1">
                  <Package className="w-3 h-3" />
                  {selectedProductName}
                </div>
              )}
            </div>
          </div>

          {/* Oben Rechts: Aktive Parameter */}
          <div className="absolute top-8 right-8">
            <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-4 border border-indigo-100 min-w-[200px]">
              <div className="text-xs font-semibold text-indigo-600 mb-3">Aktive Parameter</div>
              <div className="space-y-2.5">
                {/* Zielgewicht */}
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-gradient-to-br from-indigo-100 to-blue-100 rounded-lg flex items-center justify-center">
                    <Target className="w-3.5 h-3.5 text-indigo-600" />
                  </div>
                  <div className="flex-1">
                    <div className="text-[9px] text-slate-500">Zielgewicht</div>
                    <div className="text-sm font-bold text-slate-900 font-mono">{targetWeight}g</div>
                  </div>
                </div>

                {/* Toleranz */}
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-gradient-to-br from-indigo-100 to-blue-100 rounded-lg flex items-center justify-center">
                    <Scale className="w-3.5 h-3.5 text-indigo-600" />
                  </div>
                  <div className="flex-1">
                    <div className="text-[9px] text-slate-500">Toleranz</div>
                    <div className="text-sm font-bold text-slate-900 font-mono">±{tolerance}g</div>
                  </div>
                </div>

                {/* Max Speed */}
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
            {/* Letzte Portion Display */}
            <div className="bg-white rounded-3xl shadow-2xl p-12 border border-indigo-100">
              
              <div className="text-center">
                <div className="text-slate-500 mb-3 text-lg">Letzte Portion</div>
                <div className="font-mono font-bold bg-gradient-to-r from-indigo-500 to-blue-600 bg-clip-text text-transparent text-[64px]">
                  {isRunning ? "Fetch API" : '--g'}
                </div>
              </div>
            </div>
          </div>

          {/* Unten Links: Status und Speed */}
          <div className="absolute bottom-8 left-8 space-y-4">
            {/* Status Anzeige */}
            <div className={`bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-5 border-l-4 ${isRunning ? 'border-emerald-500' : 'border-slate-300'}`}>
              <div className="text-xs text-slate-500 mb-2">Status</div>
              <div className="flex items-center gap-3">
                <div
                  className={`w-3 h-3 rounded-full ${
                    isRunning ? 'bg-emerald-500 animate-pulse shadow-lg shadow-emerald-500/50' : 'bg-slate-300'
                  }`}
                />
                <span className={`font-semibold ${isRunning ? 'text-emerald-600' : 'text-slate-600'}`}>
                  {isRunning ? 'Machine running' : 'Machine stopped'}
                </span>
              </div>
            </div>

            {/* Speed Anzeige */}
            <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-5 border-l-4 border-indigo-500">
              <div className="text-xs text-slate-500 mb-2">Speed</div>
              <div className="text-3xl font-mono font-bold text-slate-900">
                {isRunning ? speed : '--'}
              </div>
            </div>
          </div>

          {/* Unten Rechts: Start/Stopp Button */}
          <div className="absolute bottom-8 right-8">
            <button
              onClick={toggleMachine}
              className={`w-36 h-36 rounded-full shadow-2xl flex flex-col items-center justify-center transition-all transform hover:scale-105 active:scale-95 ${
                isRunning
                  ? 'bg-gradient-to-br from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 shadow-red-500/50'
                  : 'bg-gradient-to-br from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 shadow-emerald-500/50'
              }`}
            >
              {isRunning ? (
                <>
                  <Square className="w-14 h-14 text-white fill-white" />
                  <span className="text-white font-bold mt-2 text-lg">STOPP</span>
                </>
              ) : (
                <>
                  <Play className="w-14 h-14 text-white fill-white" />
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
          language={language}
          onLanguageChange={setLanguage}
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
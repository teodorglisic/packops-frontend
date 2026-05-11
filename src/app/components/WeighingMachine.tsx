import { useState, useEffect } from "react";
import {
    Home,
    User,
    Settings,
    BarChart3,
    Play,
    Square,
    Target,
    Gauge,
    Scale,
    Users,
    Package,
    Shuffle,
} from "lucide-react";

import { AccountPage } from "./AccountPage";
import { SettingsPage } from "./SettingsPage";
import { StatisticsPage } from "./StatisticsPage";
import { UserManagementPage } from "./UserManagementPage";
import { ProductCatalogPage } from "./ProductCatalogPage";
import type { Product } from "./ProductCatalogPage";
import { MixingRulesPage } from "./MixingRulesPage";
import { api, getStoredRole } from "../../api";

type TabType =
    | "home"
    | "account"
    | "settings"
    | "statistics"
    | "usermanagement"
    | "products"
    | "mixingrules";

function getStoredNumber(key: string, fallback: number): number {
    const value = localStorage.getItem(key);
    return value ? parseInt(value, 10) : fallback;
}

export function WeighingMachine() {
    const [isRunning, setIsRunning] = useState(false);
    const [activeTab, setActiveTab] = useState<TabType>("home");
    const [speed, setSpeed] = useState(0);
    const [targetWeight, setTargetWeight] = useState(() =>
        getStoredNumber("targetWeight", 80)
    );
    const [language, setLanguage] = useState<"de" | "en" | "fr">("de");
    const [tolerance, setTolerance] = useState(() =>
        getStoredNumber("tolerance", 5)
    );
    const [maxSpeed] = useState(() => getStoredNumber("maxSpeed", 100));
    const [selectedProductId, setSelectedProductId] = useState<
        string | undefined
    >(() => localStorage.getItem("selectedProductId") ?? undefined);
    const [selectedProductName, setSelectedProductName] = useState(
        () => localStorage.getItem("selectedProductName") ?? "Manuell"
    );
    const [currentProcessId, setCurrentProcessId] = useState<number | null>(null);
    const [lastPortion, setLastPortion] = useState("--");
    const [userRole] = useState(() => getStoredRole());

    const isAdmin = userRole === "admin";
    const isOperator = userRole === "operator";
    const canControlMachine = isAdmin || isOperator;

    useEffect(() => {
        if (!isRunning) {
            return;
        }

        const interval = window.setInterval(() => {
            setSpeed(Math.floor(Math.random() * 100) + 50);
            const value =
                targetWeight + Math.floor(Math.random() * tolerance * 2) - tolerance;
            setLastPortion(`${value}g`);
        }, 2000);

        return () => window.clearInterval(interval);
    }, [isRunning, targetWeight, tolerance]);

    const handleProductSelect = (product: Product) => {
        setSelectedProductId(product.id);
        setSelectedProductName(product.name);
        setTargetWeight(product.targetWeight);
        setTolerance(product.tolerance);

        localStorage.setItem("targetWeight", product.targetWeight.toString());
        localStorage.setItem("tolerance", product.tolerance.toString());
        localStorage.setItem("selectedProductId", product.id);
        localStorage.setItem("selectedProductName", product.name);
    };

    const toggleMachine = async () => {
        if (!canControlMachine) {
            console.warn("Viewer darf den Prozess nicht starten oder stoppen.");
            return;
        }

        try {
            if (!isRunning) {
                const response = await api.post("/api/process/start", {
                    targetWeight,
                    tolerance,
                    maxSpeed,
                    productId: selectedProductId,
                });

                const processId =
                    response.data?.id ??
                    response.data?.processId ??
                    response.data?.process_id ??
                    null;

                setCurrentProcessId(processId);
                setIsRunning(true);
                return;
            }

            if (currentProcessId !== null) {
                await api.post(`/api/process/${currentProcessId}/stop`);
            } else {
                console.warn("No process id available. Stop only updates frontend state.");
            }

            setIsRunning(false);
            setCurrentProcessId(null);
            setSpeed(0);
            setLastPortion("--");
        } catch (error) {
            console.error("Process action failed:", error);
        }
    };

    const tabs = [
        { id: "home" as TabType, icon: Home, label: "Home" },
        { id: "products" as TabType, icon: Package, label: "Produkte" },
        { id: "account" as TabType, icon: User, label: "Account" },
        ...(isAdmin || isOperator
            ? [{ id: "settings" as TabType, icon: Settings, label: "Einstellungen" }]
            : []),
        { id: "statistics" as TabType, icon: BarChart3, label: "Statistiken" },
        ...(isAdmin
            ? [{ id: "usermanagement" as TabType, icon: Users, label: "Benutzer" }]
            : []),
        { id: "mixingrules" as TabType, icon: Shuffle, label: "Mischregeln" },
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
                                        ? "text-indigo-600 bg-indigo-50"
                                        : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
                                }`}
                            >
                                <Icon className="w-6 h-6" />
                                <span className="text-xs">{tab.label}</span>
                            </button>
                        );
                    })}
                </nav>
            </header>

            {activeTab === "account" ? (
                <AccountPage />
            ) : activeTab === "usermanagement" ? (
                <UserManagementPage />
            ) : activeTab === "products" ? (
                <ProductCatalogPage
                    selectedProductId={selectedProductId}
                    onProductSelect={handleProductSelect}
                />
            ) : activeTab === "home" ? (
                <main className="flex-1 p-8 relative">
                    <div className="absolute top-8 left-8">
                        <div className="bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
                            <div className="text-sm opacity-90 mb-1">Zielgewicht</div>
                            <div className="text-4xl font-mono font-bold">
                                {targetWeight}g
                            </div>

                            {selectedProductName && (
                                <div className="text-xs opacity-75 mt-2 flex items-center gap-1">
                                    <Package className="w-3 h-3" />
                                    {selectedProductName}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="absolute top-8 right-8 space-y-4 w-72">
                        <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-5 border-l-4 border-blue-500">
                            <div className="flex items-center gap-3 mb-3">
                                <Target className="w-5 h-5 text-blue-600" />
                                <div>
                                    <div className="text-xs text-slate-500">Toleranz</div>
                                    <div className="text-xl font-bold text-slate-900">
                                        ±{tolerance}g
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-5 border-l-4 border-purple-500">
                            <div className="flex items-center gap-3 mb-3">
                                <Gauge className="w-5 h-5 text-purple-600" />
                                <div>
                                    <div className="text-xs text-slate-500">Max Speed</div>
                                    <div className="text-xl font-bold text-slate-900">
                                        {maxSpeed}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-5 border-l-4 border-slate-500">
                            <div className="text-xs text-slate-500 mb-2">Rolle</div>
                            <div className="text-xl font-bold text-slate-900">
                                {userRole || "unbekannt"}
                            </div>
                        </div>
                    </div>

                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <div className="bg-white rounded-3xl shadow-2xl p-12 border border-indigo-100">
                            <div className="flex items-center justify-center mb-6">
                                <div
                                    className={`relative w-48 h-48 rounded-full flex items-center justify-center ${
                                        isRunning
                                            ? "bg-gradient-to-br from-emerald-100 to-green-200 animate-pulse"
                                            : "bg-gradient-to-br from-slate-100 to-slate-200"
                                    }`}
                                >
                                    <Scale
                                        className={`w-24 h-24 ${
                                            isRunning ? "text-emerald-600" : "text-slate-400"
                                        }`}
                                    />
                                </div>
                            </div>

                            <div className="text-center">
                                <div className="text-sm text-slate-500 mb-2">Letzte Portion</div>
                                <div className="text-5xl font-mono font-bold text-slate-900">
                                    {lastPortion}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="absolute bottom-8 left-8 space-y-4">
                        <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-5 border-l-4 border-emerald-500">
                            <div className="text-xs text-slate-500 mb-2">Status</div>
                            <div className="flex items-center gap-3">
                                <div
                                    className={`w-4 h-4 rounded-full ${
                                        isRunning
                                            ? "bg-emerald-500 animate-pulse shadow-lg shadow-emerald-500/50"
                                            : "bg-slate-300"
                                    }`}
                                />
                                <span
                                    className={`font-semibold ${
                                        isRunning ? "text-emerald-600" : "text-slate-600"
                                    }`}
                                >
                  {isRunning ? "Machine running" : "Machine stopped"}
                </span>
                            </div>
                        </div>

                        <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg p-5 border-l-4 border-indigo-500">
                            <div className="text-xs text-slate-500 mb-2">Speed</div>
                            <div className="text-3xl font-mono font-bold text-slate-900">
                                {isRunning ? speed : "--"}
                            </div>
                        </div>
                    </div>

                    <div className="absolute bottom-8 right-8">
                        <button
                            onClick={toggleMachine}
                            disabled={!canControlMachine}
                            className={`w-36 h-36 rounded-full shadow-2xl flex flex-col items-center justify-center transition-all transform ${
                                canControlMachine
                                    ? "hover:scale-105 active:scale-95"
                                    : "opacity-50 cursor-not-allowed"
                            } ${
                                isRunning
                                    ? "bg-gradient-to-br from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 shadow-red-500/50"
                                    : "bg-gradient-to-br from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 shadow-emerald-500/50"
                            }`}
                        >
                            {isRunning ? (
                                <>
                                    <Square className="w-14 h-14 text-white fill-white" />
                                    <span className="text-white font-bold mt-2 text-lg">
                    STOPP
                  </span>
                                </>
                            ) : (
                                <>
                                    <Play className="w-14 h-14 text-white fill-white" />
                                    <span className="text-white font-bold mt-2 text-lg">
                    START
                  </span>
                                </>
                            )}
                        </button>
                    </div>
                </main>
            ) : activeTab === "settings" ? (
                <SettingsPage
                    targetWeight={targetWeight}
                    onTargetWeightChange={setTargetWeight}
                    language={language}
                    onLanguageChange={setLanguage}
                />
            ) : activeTab === "statistics" ? (
                <StatisticsPage />
            ) : activeTab === "mixingrules" ? (
                <MixingRulesPage />
            ) : (
                <main className="flex-1 p-8 flex items-center justify-center">
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-slate-900 mb-2">
                            Coming Soon
                        </h2>
                        <p className="text-slate-500">
                            Dieser Bereich ist noch in Entwicklung
                        </p>
                    </div>
                </main>
            )}
        </div>
    );
}
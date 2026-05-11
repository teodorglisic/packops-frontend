import { useEffect, useState } from "react";
import {
    Settings,
    Save,
    Scale,
    Sliders,
    Gauge,
    Globe,
    CheckCircle,
    AlertCircle,
} from "lucide-react";
import { api } from "../../api";

interface SettingsPageProps {
    targetWeight: number;
    onTargetWeightChange: (value: number) => void;
    language: "de" | "en" | "fr";
    onLanguageChange: (value: "de" | "en" | "fr") => void;
}

interface ConfigurationDto {
    targetWeight: number;
    tolerance: number;
    maxUnits: number;
    maxIterationsForReject: number;
    language: string;
}

export function SettingsPage({
                                 targetWeight,
                                 onTargetWeightChange,
                                 language,
                                 onLanguageChange,
                             }: SettingsPageProps) {
    const [localTargetWeight, setLocalTargetWeight] = useState(targetWeight);
    const [tolerance, setTolerance] = useState(5);
    const [maxUnits, setMaxUnits] = useState(100);
    const [maxIterationsForReject, setMaxIterationsForReject] = useState(3);
    const [localLanguage, setLocalLanguage] = useState<"de" | "en" | "fr">(language);
    const [isSaved, setIsSaved] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const loadConfiguration = async () => {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const response = await api.get<ConfigurationDto>("/api/configuration");
                const config = response.data;

                setLocalTargetWeight(config.targetWeight ?? targetWeight);
                setTolerance(config.tolerance ?? 5);
                setMaxUnits(config.maxUnits ?? 100);
                setMaxIterationsForReject(config.maxIterationsForReject ?? 3);

                const configLanguage = config.language as "de" | "en" | "fr";
                if (configLanguage === "de" || configLanguage === "en" || configLanguage === "fr") {
                    setLocalLanguage(configLanguage);
                }
            } catch (error) {
                console.error("Configuration could not be loaded:", error);
                setErrorMessage("Konfiguration konnte nicht geladen werden.");
            } finally {
                setIsLoading(false);
            }
        };

        void loadConfiguration();
    }, [targetWeight]);

    const handleSave = async () => {
        setIsSaved(false);
        setErrorMessage("");

        const dto: ConfigurationDto = {
            targetWeight: localTargetWeight,
            tolerance,
            maxUnits,
            maxIterationsForReject,
            language: localLanguage,
        };

        try {
            const response = await api.put<ConfigurationDto>("/api/configuration", dto);
            const savedConfig = response.data;

            onTargetWeightChange(savedConfig.targetWeight ?? localTargetWeight);
            onLanguageChange((savedConfig.language as "de" | "en" | "fr") ?? localLanguage);

            localStorage.setItem("targetWeight", String(savedConfig.targetWeight ?? localTargetWeight));
            localStorage.setItem("tolerance", String(savedConfig.tolerance ?? tolerance));
            localStorage.setItem("maxSpeed", String(savedConfig.maxUnits ?? maxUnits));

            setIsSaved(true);

            window.setTimeout(() => {
                setIsSaved(false);
            }, 2500);
        } catch (error) {
            console.error("Configuration could not be saved:", error);
            setErrorMessage("Konfiguration konnte nicht gespeichert werden.");
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] p-8 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="bg-white rounded-3xl shadow-xl p-8 border border-indigo-100">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center">
                            <Settings className="w-8 h-8 text-white" />
                        </div>

                        <div>
                            <h1 className="text-3xl font-bold text-slate-900">Einstellungen</h1>
                            <p className="text-slate-500">
                                Maschinen- und Prozessparameter verwalten
                            </p>
                        </div>
                    </div>

                    {isLoading && (
                        <div className="mb-6 bg-blue-50 border border-blue-200 text-blue-700 rounded-xl px-4 py-3 text-sm">
                            Konfiguration wird geladen...
                        </div>
                    )}

                    {errorMessage && (
                        <div className="mb-6 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                            <AlertCircle className="w-5 h-5" />
                            {errorMessage}
                        </div>
                    )}

                    {isSaved && (
                        <div className="mb-6 flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl px-4 py-3 text-sm">
                            <CheckCircle className="w-5 h-5" />
                            Einstellungen wurden gespeichert.
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                            <div className="flex items-center gap-3 mb-4">
                                <Scale className="w-6 h-6 text-indigo-600" />
                                <h2 className="text-xl font-bold text-slate-900">Zielgewicht</h2>
                            </div>

                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Zielgewicht in Gramm
                            </label>

                            <input
                                type="number"
                                min="1"
                                value={localTargetWeight}
                                onChange={(e) => setLocalTargetWeight(Number(e.target.value))}
                                className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono"
                            />
                        </div>

                        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                            <div className="flex items-center gap-3 mb-4">
                                <Sliders className="w-6 h-6 text-indigo-600" />
                                <h2 className="text-xl font-bold text-slate-900">Toleranz</h2>
                            </div>

                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Erlaubte Abweichung in Gramm
                            </label>

                            <input
                                type="number"
                                min="0"
                                value={tolerance}
                                onChange={(e) => setTolerance(Number(e.target.value))}
                                className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono"
                            />
                        </div>

                        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                            <div className="flex items-center gap-3 mb-4">
                                <Gauge className="w-6 h-6 text-indigo-600" />
                                <h2 className="text-xl font-bold text-slate-900">Max Units</h2>
                            </div>

                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Maximale Anzahl Einheiten
                            </label>

                            <input
                                type="number"
                                min="1"
                                value={maxUnits}
                                onChange={(e) => setMaxUnits(Number(e.target.value))}
                                className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono"
                            />
                        </div>

                        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                            <div className="flex items-center gap-3 mb-4">
                                <AlertCircle className="w-6 h-6 text-indigo-600" />
                                <h2 className="text-xl font-bold text-slate-900">
                                    Reject Iterationen
                                </h2>
                            </div>

                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Maximale Iterationen bis Rückführung
                            </label>

                            <input
                                type="number"
                                min="1"
                                value={maxIterationsForReject}
                                onChange={(e) => setMaxIterationsForReject(Number(e.target.value))}
                                className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono"
                            />
                        </div>

                        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 md:col-span-2">
                            <div className="flex items-center gap-3 mb-4">
                                <Globe className="w-6 h-6 text-indigo-600" />
                                <h2 className="text-xl font-bold text-slate-900">Sprache</h2>
                            </div>

                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Systemsprache
                            </label>

                            <select
                                value={localLanguage}
                                onChange={(e) =>
                                    setLocalLanguage(e.target.value as "de" | "en" | "fr")
                                }
                                className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            >
                                <option value="de">Deutsch</option>
                                <option value="en">English</option>
                                <option value="fr">Français</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex justify-end mt-8">
                        <button
                            onClick={() => void handleSave()}
                            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-xl font-semibold hover:from-indigo-600 hover:to-blue-700 transition-all shadow-lg shadow-indigo-500/30"
                        >
                            <Save className="w-5 h-5" />
                            Speichern
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
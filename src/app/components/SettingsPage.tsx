import { Scale, Globe, Sliders, RotateCcw, Save, Lightbulb, Layers, AlertTriangle } from 'lucide-react';
import { useState, useEffect } from 'react';
import api from '../api';
import ErrorMessage from './ErrorMessage';
import InformationMessage from './InformationMessage';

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
  language: 'de' | 'en' | 'fr';
}

export function SettingsPage({ 
  targetWeight, 
  onTargetWeightChange,
  language,
  onLanguageChange 
}: SettingsPageProps) {
  const [maxAttempts, setMaxAttempts] = useState(3);
  const [maxPortions, setMaxPortions] = useState(100);
  const [tolerance, setTolerance] = useState(5);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');


  const handleSaveSettings = () => {
    console.log("Saving settings:", {
      targetWeight,
      tolerance,
      maxAttempts,
      maxPortions,
      language
    });

    api.put('/api/configuration', {
      targetWeight,
      tolerance,
      maxUnits: maxPortions,
      maxIterationsForReject: maxAttempts,
      language
    } as ConfigurationDto).then(response => {
      if (response.status === 200) {
        console.log("Settings saved successfully");
        setSuccessMessage('Einstellungen erfolgreich gespeichert');
        // Clear the success message after 5 seconds
        setTimeout(() => {
          setSuccessMessage('');
        }, 5000);
      }
    }).catch(error => {
      console.error("Failed to save settings:", error);
      console.log(error.response?.data);
      setErrorMessage(() => error.response?.data);
      setTimeout(() => {
          setErrorMessage('');
        }, 5000);
    });

  };

  const handleReset = () => {
    setMaxAttempts(3);
    setMaxPortions(100);
    setTolerance(5);
    onTargetWeightChange(80);
  };

  const languages = [
    { code: 'de' as const, name: 'Deutsch', flag: '🇩🇪' },
    { code: 'en' as const, name: 'English', flag: '🇬🇧' },
    { code: 'fr' as const, name: 'Français', flag: '🇫🇷' },
  ];

  return (
    <div className="min-h-[calc(100vh)] p-6 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center">
      
      <div className="max-w-7xl mx-auto w-full">
        {errorMessage && <ErrorMessage message={errorMessage} />}
        {successMessage && <InformationMessage message={successMessage} />}
        {/* Header */}
        <div className="mb-5">
          <h1 className="text-2xl font-bold text-slate-900 mb-1">Einstellungen</h1>
          <p className="text-sm text-slate-500">Konfigurieren Sie Ihre Wiegemaschine</p>
        </div>

        {/* Grid 3x2 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-5">
          {/* Zielgewicht */}
          <div className="bg-white rounded-2xl shadow-lg p-4 border border-indigo-100">
            <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Scale className="w-4 h-4 text-white" />
              </div>
              Zielgewicht
            </h3>
            <div className="space-y-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Gewicht (Gramm)
                </label>
                <input
                  type="number"
                  value={targetWeight}
                  onChange={(e) => onTargetWeightChange(Number(e.target.value))}
                  min="1"
                  max="1000"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-lg font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Schnellauswahl
                </label>
                <input
                  type="range"
                  value={targetWeight}
                  onChange={(e) => onTargetWeightChange(Number(e.target.value))}
                  min="10"
                  max="500"
                  step="10"
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-0.5">
                  <span>10g</span>
                  <span>500g</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Voreinstellungen
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[50, 80, 100, 150].map((preset) => (
                    <button
                      key={preset}
                      onClick={() => onTargetWeightChange(preset)}
                      className={`py-1 px-1 rounded-lg font-mono font-semibold text-xs transition-all ${
                        targetWeight === preset
                          ? 'bg-gradient-to-r from-indigo-500 to-blue-600 text-white shadow-lg'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {preset}g
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Toleranzbereich */}
          <div className="bg-white rounded-2xl shadow-lg p-4 border border-indigo-100">
            <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Sliders className="w-4 h-4 text-white" />
              </div>
              Toleranzbereich
            </h3>
            <div className="space-y-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Abweichung (±g)
                </label>
                <select
                  value={tolerance}
                  onChange={(e) => setTolerance(Number(e.target.value))}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
                >
                  <option value="1">±1g (Sehr genau)</option>
                  <option value="2">±2g (Genau)</option>
                  <option value="5">±5g (Standard)</option>
                  <option value="10">±10g (Tolerant)</option>
                </select>
              </div>

              <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg p-2">
                <Lightbulb className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                <span className="text-xs text-amber-900">
                  <span className="font-semibold">Empfohlen:</span> ±5g
                </span>
              </div>

              <div className="bg-indigo-50 rounded-lg p-2.5 border border-indigo-200">
                <p className="text-xs text-slate-700">
                  <span className="font-semibold">Akzeptierter Bereich:</span>
                  <br />
                  <span className="font-mono text-indigo-700 text-sm">
                    {targetWeight - tolerance}g - {targetWeight + tolerance}g
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Geschwindigkeit */}
          <div className="bg-white rounded-2xl shadow-lg p-4 border border-indigo-100">
            <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
                <RotateCcw className="w-4 h-4 text-white" />
              </div>
              Geschwindigkeit
            </h3>
            <div className="space-y-1.5">
              <button className="w-full p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-all text-left">
                <div className="font-semibold text-slate-900 text-sm">Langsam</div>
                <div className="text-xs text-slate-500">30-50 Portionen/Min</div>
              </button>
              
              <button className="w-full p-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 text-white shadow-lg text-left">
                <div className="font-semibold text-sm">Mittel</div>
                <div className="text-xs opacity-90">50-80 Portionen/Min</div>
              </button>

              <button className="w-full p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-all text-left">
                <div className="font-semibold text-slate-900 text-sm">Schnell</div>
                <div className="text-xs text-slate-500">80-120 Portionen/Min</div>
              </button>
            </div>
          </div>

          {/* Abbruchkriterien */}
          <div className="bg-white rounded-2xl shadow-lg p-4 border border-indigo-100">
            <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-white" />
              </div>
              Maximale Portionen
            </h3>
            <div className="space-y-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Maximale Anzahl Portionen
                </label>
                <input
                  type="number"
                  value={maxPortions}
                  onChange={(e) => setMaxPortions(Number(e.target.value))}
                  min="1"
                  max="10000"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-lg font-mono"
                />
              </div>

              <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg p-2">
                <Lightbulb className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                <span className="text-xs text-amber-900">
                  <span className="font-semibold">Hinweis:</span> Maschine stoppt nach dieser Anzahl Portionen
                </span>
              </div>
            </div>
          </div>

          {/* Behälter */}
          <div className="bg-white rounded-2xl shadow-lg p-4 border border-indigo-100">
            <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Layers className="w-4 h-4 text-white" />
              </div>
              Max. Versuche
            </h3>
            <div className="space-y-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Maximale Versuche pro Portion
                </label>
                <input
                  type="number"
                  value={maxAttempts}
                  onChange={(e) => setMaxAttempts(Number(e.target.value))}
                  min="1"
                  max="10"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-lg font-mono"
                />
              </div>
            </div>
          </div>

          {/* Sprache */}
          <div className="bg-white rounded-2xl shadow-lg p-4 border border-indigo-100">
            <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Globe className="w-4 h-4 text-white" />
              </div>
              Sprache
            </h3>
            <div className="space-y-1.5">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => onLanguageChange(lang.code)}
                  className={`w-full flex items-center gap-2 p-2 rounded-xl transition-all ${
                    language === lang.code
                      ? 'bg-gradient-to-r from-indigo-500 to-blue-600 text-white shadow-lg'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  <span className="text-xl">{lang.flag}</span>
                  <span className="font-semibold text-sm">{lang.name}</span>
                  {language === lang.code && (
                    <div className="ml-auto w-4 h-4 bg-white rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-indigo-600 rounded-full" />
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
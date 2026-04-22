import { Scale, Globe, Sliders, RotateCcw, Save, Lightbulb, Layers, AlertTriangle } from 'lucide-react';
import { useState, useEffect } from 'react';

interface SettingsPageProps {
  targetWeight: number;
  onTargetWeightChange: (weight: number) => void;
  language: 'de' | 'en' | 'fr';
  onLanguageChange: (lang: 'de' | 'en' | 'fr') => void;
}

export function SettingsPage({ 
  targetWeight, 
  onTargetWeightChange,
  language,
  onLanguageChange 
}: SettingsPageProps) {
  const [bucketCount, setBucketCount] = useState(4);
  const [maxAttempts, setMaxAttempts] = useState(3);
  const [abortCriteria, setAbortCriteria] = useState<'weight' | 'time' | 'attempts'>('attempts');
  const [abortValue, setAbortValue] = useState(3);
  const [tolerance, setTolerance] = useState(5);

  // Load settings from localStorage
  useEffect(() => {
    const savedBucketCount = localStorage.getItem('bucketCount');
    const savedMaxAttempts = localStorage.getItem('maxAttempts');
    const savedAbortCriteria = localStorage.getItem('abortCriteria');
    const savedAbortValue = localStorage.getItem('abortValue');
    const savedTolerance = localStorage.getItem('tolerance');

    if (savedBucketCount) setBucketCount(parseInt(savedBucketCount));
    if (savedMaxAttempts) setMaxAttempts(parseInt(savedMaxAttempts));
    if (savedAbortCriteria) setAbortCriteria(savedAbortCriteria as 'weight' | 'time' | 'attempts');
    if (savedAbortValue) setAbortValue(parseInt(savedAbortValue));
    if (savedTolerance) setTolerance(parseInt(savedTolerance));
  }, []);

  const handleSaveSettings = () => {
    localStorage.setItem('bucketCount', bucketCount.toString());
    localStorage.setItem('maxAttempts', maxAttempts.toString());
    localStorage.setItem('abortCriteria', abortCriteria);
    localStorage.setItem('abortValue', abortValue.toString());
    localStorage.setItem('tolerance', tolerance.toString());
    localStorage.setItem('targetWeight', targetWeight.toString());
    alert('Einstellungen erfolgreich gespeichert!');
  };

  const handleReset = () => {
    setBucketCount(4);
    setMaxAttempts(3);
    setAbortCriteria('attempts');
    setAbortValue(3);
    setTolerance(5);
    onTargetWeightChange(80);
  };

  const languages = [
    { code: 'de' as const, name: 'Deutsch', flag: '🇩🇪' },
    { code: 'en' as const, name: 'English', flag: '🇬🇧' },
    { code: 'fr' as const, name: 'Français', flag: '🇫🇷' },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] p-6 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center">
      <div className="max-w-7xl mx-auto w-full">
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
              Abbruchkriterien
            </h3>
            <div className="space-y-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Kriterium
                </label>
                <select
                  value={abortCriteria}
                  onChange={(e) => setAbortCriteria(e.target.value as 'weight' | 'time' | 'attempts')}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
                >
                  <option value="weight">Gewicht</option>
                  <option value="time">Zeit (Sekunden)</option>
                  <option value="attempts">Versuche</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {abortCriteria === 'weight' ? 'Maximales Gewicht (g)' : 
                   abortCriteria === 'time' ? 'Max. Zeit (Sek.)' : 
                   'Max. Anzahl'}
                </label>
                <input
                  type="number"
                  value={abortValue}
                  onChange={(e) => setAbortValue(Number(e.target.value))}
                  min="1"
                  max={abortCriteria === 'weight' ? '1000' : abortCriteria === 'time' ? '60' : '10'}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-lg font-mono"
                />
              </div>
            </div>
          </div>

          {/* Behälter */}
          <div className="bg-white rounded-2xl shadow-lg p-4 border border-indigo-100">
            <h3 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Layers className="w-4 h-4 text-white" />
              </div>
              Behälter
            </h3>
            <div className="space-y-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Anzahl Eimer
                </label>
                <input
                  type="number"
                  value={bucketCount}
                  onChange={(e) => setBucketCount(Number(e.target.value))}
                  min="1"
                  max="10"
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-lg font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Max. Versuche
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
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3">
          <button
            onClick={handleReset}
            className="px-5 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-all text-sm"
          >
            Zurücksetzen
          </button>
          <button
            onClick={handleSaveSettings}
            className="px-5 py-2 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-xl font-semibold hover:from-indigo-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98] flex items-center gap-2 text-sm"
          >
            <Save className="w-4 h-4" />
            Einstellungen speichern
          </button>
        </div>
      </div>
    </div>
  );
}
/**
 * Erstellt von: Teodor Glisic
 */

import { AlertCircle, X } from 'lucide-react';
import { useState } from 'react';

export default function ErrorMessage({ message }: { message: string }) {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="mb-4 bg-gradient-to-r from-red-50 to-red-100 border border-red-300 rounded-xl shadow-md overflow-hidden">
      <div className="flex items-start gap-3 p-4">
        <div className="flex-shrink-0 mt-0.5">
          <AlertCircle className="w-5 h-5 text-red-600" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-red-900 text-sm">Fehler</h3>
          <p className="text-red-800 text-sm mt-0.5">{message}</p>
        </div>
        <button
          onClick={() => setIsVisible(false)}
          className="flex-shrink-0 text-red-600 hover:text-red-800 transition-colors p-1 hover:bg-red-200 rounded-lg"
          aria-label="Schließen"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
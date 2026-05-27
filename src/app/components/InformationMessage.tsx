/**
 * Erstellt von: Teodor Glisic
 */

import { CheckCircle, X } from 'lucide-react';
import { useState } from 'react';

export default function InformationMessage({ message }: { message: string }) {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="mb-4 bg-gradient-to-r from-green-50 to-green-100 border border-green-300 rounded-xl shadow-md overflow-hidden">
      <div className="flex items-start gap-3 p-4">
        <div className="flex-shrink-0 mt-0.5">
          <CheckCircle className="w-5 h-5 text-green-600" />
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-green-900 text-sm">Erfolg</h3>
          <p className="text-green-800 text-sm mt-0.5">{message}</p>
        </div>
        <button
          onClick={() => setIsVisible(false)}
          className="flex-shrink-0 text-green-600 hover:text-green-800 transition-colors p-1 hover:bg-green-200 rounded-lg"
          aria-label="Schließen"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
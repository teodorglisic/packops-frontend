import { useState, useEffect } from 'react';
import { Shuffle, Plus, Edit2, Trash2, X, Package, Percent, AlertCircle } from 'lucide-react';

export interface MixingRule {
  id: string;
  name: string;
  description: string;
  products: {
    productId: string;
    productName: string;
    minPercentage: number;
    maxPercentage: number;
    icon: string;
    color: string;
  }[];
  active: boolean;
}

export function MixingRulesPage() {
  const [mixingRules, setMixingRules] = useState<MixingRule[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<MixingRule | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    products: [] as {
      productId: string;
      productName: string;
      minPercentage: number;
      maxPercentage: number;
      icon: string;
      color: string;
    }[],
    active: true,
  });

  // Load mixing rules from localStorage
  useEffect(() => {
    const savedRules = localStorage.getItem('mixingRules');
    if (savedRules) {
      setMixingRules(JSON.parse(savedRules));
    } else {
      // Default mixing rules
      const defaultRules: MixingRule[] = [
        {
          id: '1',
          name: 'Kaffee Mix Premium',
          description: 'Mindestens 30% Premium Arabica und 50% Standard',
          products: [
            {
              productId: '1',
              productName: 'Kaffee Bohnen Premium',
              minPercentage: 30,
              maxPercentage: 50,
              icon: '☕',
              color: 'from-amber-500 to-orange-600',
            },
            {
              productId: '2',
              productName: 'Kaffee Bohnen Standard',
              minPercentage: 50,
              maxPercentage: 70,
              icon: '☕',
              color: 'from-amber-500 to-orange-600',
            },
          ],
          active: true,
        },
        {
          id: '2',
          name: 'Nuss Mix',
          description: 'Ausgewogene Mischung verschiedener Nüsse',
          products: [
            {
              productId: '9',
              productName: 'Nüsse Mix',
              minPercentage: 40,
              maxPercentage: 60,
              icon: '🥜',
              color: 'from-amber-600 to-brown-700',
            },
          ],
          active: false,
        },
      ];
      setMixingRules(defaultRules);
      localStorage.setItem('mixingRules', JSON.stringify(defaultRules));
    }
  }, []);

  // Save mixing rules to localStorage
  useEffect(() => {
    if (mixingRules.length > 0) {
      localStorage.setItem('mixingRules', JSON.stringify(mixingRules));
    }
  }, [mixingRules]);

  const openModal = (rule?: MixingRule) => {
    if (rule) {
      setEditingRule(rule);
      setFormData({
        name: rule.name,
        description: rule.description,
        products: rule.products,
        active: rule.active,
      });
    } else {
      setEditingRule(null);
      setFormData({
        name: '',
        description: '',
        products: [],
        active: true,
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingRule(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate that total percentages are valid
    const totalMin = formData.products.reduce((sum, p) => sum + p.minPercentage, 0);
    if (totalMin > 100) {
      alert('Die Summe der Mindestprozentsätze darf 100% nicht überschreiten!');
      return;
    }

    if (editingRule) {
      setMixingRules(mixingRules.map(r => 
        r.id === editingRule.id 
          ? { ...r, ...formData }
          : r
      ));
    } else {
      const newRule: MixingRule = {
        id: Date.now().toString(),
        ...formData,
      };
      setMixingRules([...mixingRules, newRule]);
    }

    closeModal();
  };

  const handleDelete = (id: string) => {
    setMixingRules(mixingRules.filter(r => r.id !== id));
    setDeleteConfirmId(null);
  };

  const toggleActive = (id: string) => {
    setMixingRules(mixingRules.map(r =>
      r.id === id ? { ...r, active: !r.active } : r
    ));
  };

  const addProductToForm = () => {
    const availableProducts = JSON.parse(localStorage.getItem('products') || '[]');
    if (availableProducts.length === 0) {
      alert('Bitte erstellen Sie zuerst Produkte im Produktkatalog!');
      return;
    }

    const newProduct = {
      productId: '',
      productName: '',
      minPercentage: 0,
      maxPercentage: 100,
      icon: '📦',
      color: 'from-indigo-500 to-blue-600',
    };

    setFormData({
      ...formData,
      products: [...formData.products, newProduct],
    });
  };

  const removeProductFromForm = (index: number) => {
    setFormData({
      ...formData,
      products: formData.products.filter((_, i) => i !== index),
    });
  };

  const updateProductInForm = (index: number, field: string, value: any) => {
    const updatedProducts = [...formData.products];
    updatedProducts[index] = { ...updatedProducts[index], [field]: value };
    setFormData({
      ...formData,
      products: updatedProducts,
    });
  };

  const selectProductForForm = (index: number, productId: string) => {
    const availableProducts = JSON.parse(localStorage.getItem('products') || '[]');
    const selectedProduct = availableProducts.find((p: any) => p.id === productId);
    
    if (selectedProduct) {
      const updatedProducts = [...formData.products];
      updatedProducts[index] = {
        ...updatedProducts[index],
        productId: selectedProduct.id,
        productName: selectedProduct.name,
        icon: selectedProduct.icon,
        color: selectedProduct.color,
      };
      setFormData({
        ...formData,
        products: updatedProducts,
      });
    }
  };

  const availableProducts = JSON.parse(localStorage.getItem('products') || '[]');

  return (
    <div className="min-h-[calc(100vh-4rem)] p-6 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Shuffle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Mischregeln</h1>
                <p className="text-sm text-slate-500">Verwalten Sie Mischverhältnisse für Verpackungseinheiten</p>
              </div>
            </div>
            <button
              onClick={() => openModal()}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-xl font-semibold hover:from-indigo-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-5 h-5" />
              Neue Mischregel
            </button>
          </div>
        </div>

        {/* Info Box */}
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-900 text-sm mb-1">Mischregeln definieren</h3>
            <p className="text-xs text-blue-800">
              Legen Sie fest, wie verschiedene Produkte in Verpackungseinheiten gemischt werden sollen. 
              Beispiel: Mindestens 30% Produkt A und mindestens 50% Produkt B pro Verpackungseinheit.
            </p>
          </div>
        </div>

        {/* Mixing Rules List */}
        <div className="space-y-4">
          {mixingRules.map((rule) => (
            <div
              key={rule.id}
              className={`bg-white rounded-2xl shadow-lg border-2 transition-all ${
                rule.active
                  ? 'border-indigo-200'
                  : 'border-slate-200 opacity-60'
              }`}
            >
              {/* Rule Header */}
              <div className="p-6 border-b border-slate-100">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-slate-900">{rule.name}</h3>
                      <button
                        onClick={() => toggleActive(rule.id)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                          rule.active
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {rule.active ? 'Aktiv' : 'Inaktiv'}
                      </button>
                    </div>
                    <p className="text-sm text-slate-600">{rule.description}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openModal(rule)}
                      className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      title="Bearbeiten"
                    >
                      <Edit2 className="w-5 h-5" />
                    </button>
                    {deleteConfirmId === rule.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleDelete(rule.id)}
                          className="px-3 py-1.5 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                        >
                          ✓
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-3 py-1.5 text-xs bg-slate-200 text-slate-700 rounded hover:bg-slate-300 transition-colors"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirmId(rule.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Löschen"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Products in Rule */}
              <div className="p-6">
                <h4 className="text-sm font-semibold text-slate-700 mb-3">Produkte in dieser Mischung</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {rule.products.map((product, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200"
                    >
                      <div className={`w-12 h-12 bg-gradient-to-br ${product.color} rounded-lg flex items-center justify-center text-2xl shadow-sm`}>
                        {product.icon}
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-slate-900 text-sm">{product.productName}</div>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex items-center gap-1 text-xs">
                            <Percent className="w-3 h-3 text-indigo-600" />
                            <span className="font-mono font-semibold text-indigo-700">
                              {product.minPercentage}% - {product.maxPercentage}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Total Percentage Info */}
                <div className="mt-4 p-3 bg-indigo-50 rounded-lg border border-indigo-200">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-700">Mindestprozent gesamt:</span>
                    <span className="font-mono font-bold text-indigo-700">
                      {rule.products.reduce((sum, p) => sum + p.minPercentage, 0)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* No Rules */}
        {mixingRules.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl shadow-lg">
            <Shuffle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 mb-2">Keine Mischregeln vorhanden</h3>
            <p className="text-slate-500 mb-4">Erstellen Sie Ihre erste Mischregel</p>
            <button
              onClick={() => openModal()}
              className="px-6 py-2.5 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-xl font-semibold hover:from-indigo-600 hover:to-blue-700 transition-all shadow-lg"
            >
              Neue Mischregel erstellen
            </button>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-200 sticky top-0 bg-white rounded-t-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
                  {editingRule ? <Edit2 className="w-5 h-5 text-white" /> : <Plus className="w-5 h-5 text-white" />}
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingRule ? 'Mischregel bearbeiten' : 'Neue Mischregel'}
                </h2>
              </div>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Regelname
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="z.B. Kaffee Mix Premium"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Beschreibung
                </label>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                  rows={3}
                  placeholder="z.B. Mindestens 30% Premium Arabica und 50% Standard"
                />
              </div>

              {/* Products */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-semibold text-slate-700">
                    Produkte in Mischung
                  </label>
                  <button
                    type="button"
                    onClick={addProductToForm}
                    className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-semibold hover:bg-indigo-100 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Produkt
                  </button>
                </div>

                <div className="space-y-3">
                  {formData.products.map((product, index) => (
                    <div key={index} className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                      <div className="flex items-start gap-3">
                        <div className="flex-1 space-y-3">
                          {/* Product Select */}
                          <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">
                              Produkt
                            </label>
                            <select
                              value={product.productId}
                              onChange={(e) => selectProductForForm(index, e.target.value)}
                              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm"
                              required
                            >
                              <option value="">Produkt auswählen...</option>
                              {availableProducts.map((p: any) => (
                                <option key={p.id} value={p.id}>
                                  {p.icon} {p.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Percentages */}
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-slate-700 mb-1">
                                Min. Prozent
                              </label>
                              <input
                                type="number"
                                required
                                min="0"
                                max="100"
                                value={product.minPercentage}
                                onChange={(e) => updateProductInForm(index, 'minPercentage', Number(e.target.value))}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-mono text-sm"
                                placeholder="0"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-slate-700 mb-1">
                                Max. Prozent
                              </label>
                              <input
                                type="number"
                                required
                                min="0"
                                max="100"
                                value={product.maxPercentage}
                                onChange={(e) => updateProductInForm(index, 'maxPercentage', Number(e.target.value))}
                                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-mono text-sm"
                                placeholder="100"
                              />
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeProductFromForm(index)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {formData.products.length === 0 && (
                  <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-xl">
                    <Package className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                    <p className="text-sm text-slate-500">Fügen Sie Produkte zur Mischung hinzu</p>
                  </div>
                )}
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
                <input
                  type="checkbox"
                  id="active"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
                />
                <label htmlFor="active" className="text-sm font-medium text-slate-700 cursor-pointer">
                  Regel ist aktiv
                </label>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-all"
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-xl font-semibold hover:from-indigo-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  {editingRule ? 'Speichern' : 'Erstellen'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

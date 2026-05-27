/**
 * Mockup in Figma erstellt von: Mladen R.
 * Extraktion des Codes, Erweiterungen und Anbindung an das Backend: Teodor G.
 */

import { useState, useEffect } from 'react';
import { Package, Search, CheckCircle, Scale, Sliders, Info, Plus, Edit2, Trash2, X, RefreshCw } from 'lucide-react';
import api from '../api';
import ErrorMessage from './ErrorMessage';
import { useTranslation } from 'react-i18next';

export interface Product {
  id: string;
  categoryName?: string; // Optional, falls noch vom Backend gesendet
  categoryId?: number | string; // Kann nun eine Nummer aus dem JSON sein
  defaultTargetWeight: number;
  defaultTolerance: number;
  icon: string;
  color: string;
  active?: boolean;
  translations: Array<Translation>;
}

export interface Translation {
  id?: string | number;
  description: string;
  languageCode: string;
  name: string;
}

export interface Category {
  id: number | string;
  createdAt?: string | null;
  translations: Array<{
    languageCode: string;
    name: string;
  }>;
}

interface ProductCatalogPageProps {
  selectedProductId?: string;
  onProductSelect: (product: Product) => void;
  products: Product[];
  setProducts: (products: Product[]) => void;
  role: string;
  language: string;
  categories: Category[];
  refreshProducts: () => void;
  refreshCategories: () => void;
}

const colorOptions = [
  { label: 'Amber-Orange', value: 'from-amber-500 to-orange-600' },
  { label: 'Gelb-Amber', value: 'from-yellow-500 to-amber-600' },
  { label: 'Grau', value: 'from-slate-400 to-slate-600' },
  { label: 'Gelb-Orange', value: 'from-yellow-400 to-orange-500' },
  { label: 'Hell Amber', value: 'from-amber-300 to-amber-500' },
  { label: 'Hellgrau', value: 'from-slate-100 to-slate-300' },
  { label: 'Blau', value: 'from-blue-200 to-blue-400' },
  { label: 'Braun', value: 'from-amber-600 to-brown-700' },
  { label: 'Grün', value: 'from-green-600 to-emerald-700' },
  { label: 'Rot-Orange', value: 'from-red-400 to-orange-600' },
  { label: 'Indigo-Blau', value: 'from-indigo-500 to-blue-600' },
  { label: 'Lila', value: 'from-purple-500 to-pink-600' },
];

export function ProductCatalogPage({ selectedProductId, onProductSelect, products: initialProducts, setProducts: setParentProducts, role, language, categories, refreshProducts, refreshCategories }: ProductCatalogPageProps) {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Alle');
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const isAdmin = role.toUpperCase() === 'ADMIN';

  // Category State - now managed in parent App.tsx
  const [availableCategories, setAvailableCategories] = useState<Category[]>(categories);
  const [isNewCategoryMode, setIsNewCategoryMode] = useState(false);
  const [newCategoryData, setNewCategoryData] = useState({
    translations: { de: '', fr: '', en: '' }
  });

  // Form State inkl. Übersetzungen und categoryId
  const [formData, setFormData] = useState({
    categoryId: '',
    defaultTargetWeight: 100,
    defaultTolerance: 5,
    icon: '📦',
    color: 'from-indigo-500 to-blue-600',
    translations: {
      de: { name: '', description: '' },
      fr: { name: '', description: '' },
      en: { name: '', description: '' }
    }
  });

  const [activeFormTab, setActiveFormTab] = useState<'de' | 'fr' | 'en'>('de');

  // Produkte updaten, wenn Props wechseln
  useEffect(() => {
    setProducts(initialProducts);
  }, [initialProducts]);

  // Update available categories when prop changes
  useEffect(() => {
    setAvailableCategories(categories);
  }, [categories]);

  // Hilfsfunktion, um den übersetzten Kategorienamen anhand der ID zu bekommen
  const getCategoryNameById = (categoryId?: string | number) => {
    if (!categoryId) return 'Unbekannt';
    const cat = availableCategories.find(c => String(c.id) === String(categoryId));
    return cat?.translations?.[0]?.name || 'Unbekannt';
  };

  const getTranslationForLanguage = (product: Product, languageCode: string) => {
    const translation = product.translations?.find(t => t.languageCode === languageCode);
    return { name: translation?.name || '', description: translation?.description || '' };
  };

  const openModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        categoryId: product.categoryId ? String(product.categoryId) : '',
        defaultTargetWeight: product.defaultTargetWeight,
        defaultTolerance: product.defaultTolerance,
        icon: product.icon,
        color: product.color,
        translations: {
          de: getTranslationForLanguage(product, 'de'),
          fr: getTranslationForLanguage(product, 'fr'),
          en: getTranslationForLanguage(product, 'en')
        }
      });
    } else {
      setEditingProduct(null);
      setFormData({
        categoryId: '',
        defaultTargetWeight: 100,
        defaultTolerance: 5,
        icon: '📦',
        color: 'from-indigo-500 to-blue-600',
        translations: {
          de: { name: '', description: '' },
          fr: { name: '', description: '' },
          en: { name: '', description: '' }
        }
      });
    }
    setActiveFormTab('de');
    setIsNewCategoryMode(false);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const handleCreateCategory = () => {
    if (!newCategoryData.translations.de) {
      setErrorMessage("Bitte mindestens den deutschen Kategorienamen eingeben.");
      setTimeout(() => setErrorMessage(''), 3000);
      return;
    }

    const payload = {
      translations: Object.entries(newCategoryData.translations).map(([lang, name]) => ({
        languageCode: lang,
        name: name
      }))
    };

    console.log(payload)

    api.post('/api/category', payload)
      .then(res => {
        const updatedCategories = [...availableCategories, res.data];
        setAvailableCategories(updatedCategories);
        setFormData({ ...formData, categoryId: String(res.data.id) });
        setNewCategoryData({ translations: { de: '', fr: '', en: '' } });
        setIsNewCategoryMode(false);
        console.log(res.data)
        // Notify parent to refresh canonical categories list
        try { refreshCategories(); } catch (e) { /**/ }
      })
      .catch(err => {
        console.warn("Backend for creating categories not ready. Using dummy creation.", err);
        // Dummy API Creation Logic matching new interface
        const mockNewCat: Category = { 
          id: Date.now(), 
          translations: [{
            languageCode: language,
            name: newCategoryData.translations[language as keyof typeof newCategoryData.translations] || newCategoryData.translations.de 
          }]
        };
        setAvailableCategories([...availableCategories, mockNewCat]);
        setFormData({ ...formData, categoryId: String(mockNewCat.id) });
        setNewCategoryData({ translations: { de: '', fr: '', en: '' } });
        setIsNewCategoryMode(false);
        try { refreshCategories(); } catch (e) { /**/ }
      });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const payload = {
      categoryId: formData.categoryId ? Number(formData.categoryId) : null,
      targetWeight: formData.defaultTargetWeight,
      tolerance: formData.defaultTolerance,
      icon: formData.icon,
      color: formData.color,
      translations: Object.entries(formData.translations).map(([lang, fields]) => ({
        languageCode: lang,
        name: fields.name,
        description: fields.description
      }))
    };
    
    if (editingProduct) {
      api.put(`/api/products/${editingProduct.id}`, payload)
        .then(response => {
          if (response.status >= 200 && response.status < 300) {
            const updatedProducts = products.map(p => p.id === editingProduct.id ? response.data : p);
            setProducts(updatedProducts);
            setParentProducts(updatedProducts);
            refreshProducts();
          }
        })
        .catch(error => {
          setErrorMessage(error.response?.data || 'Fehler beim Aktualisieren des Produkts');
          setTimeout(() => setErrorMessage(''), 5000);
        });
    } else {
      api.post('/api/products', payload)
        .then(response => {
          if (response.status >= 200 && response.status < 300) {
            const updatedProducts = [...products, response.data];
            setProducts(updatedProducts);
            setParentProducts(updatedProducts);
            refreshProducts();
          }
        })
        .catch(error => {
          setErrorMessage(error.response?.data || 'Fehler beim Erstellen des Produkts');
          setTimeout(() => setErrorMessage(''), 5000);
        });
    }
    
    closeModal();
  };

  const handleToggleStatus = (id: string) => {
    const updatedProducts = products.map(p => 
      p.id === id ? { ...p, active: p.active === false ? true : false } : p
    );
    setProducts(updatedProducts);
    setParentProducts(updatedProducts);
    setDeleteConfirmId(null);

    api.delete(`/api/products/${id}`)
      .then(response => {
        if (response.status >= 200 && response.status < 300) {
          refreshProducts();
        }
      })
      .catch(() => {
        setProducts(products);
        setParentProducts(products);
        setErrorMessage('Fehler beim Ändern des Produktstatus');
        setTimeout(() => setErrorMessage(''), 5000);
      });
  };

  // 1. Kategorien dynamisch aus den verfügbaren (übersetzten) extrahieren
  const filterCategories = ['Alle', ...Array.from(new Set(availableCategories.map(cat => cat.translations?.[0]?.name).filter(Boolean)))];

  // 2. Produkt-Filterung mit den aufgerufenen übersetzten Kategorienamen
  const filteredProducts = products.filter(product => {
    if (!isAdmin && product.active === false) return false;

    const currentTranslation = getTranslationForLanguage(product, language);
    const matchesSearch = currentTranslation.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          currentTranslation.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const translatedCatName = getCategoryNameById(product.categoryId);
    const matchesCategory = selectedCategory === 'Alle' || translatedCatName === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-[(100vh)] p-6 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="max-w-7xl mx-auto">
        {errorMessage && (
          <div className="absolute top-8 left-1/2 transform -translate-x-1/2 z-50 w-full max-w-md">
            <ErrorMessage message={errorMessage} />
          </div>
        )}
        
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{t('productCatalog.title')}</h1>
                <p className="text-sm text-slate-500">{t('productCatalog.subtitle')}</p>
              </div>
            </div>
            
            {isAdmin && (
              <button
                onClick={() => openModal()}
                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-xl font-semibold hover:from-indigo-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <Plus className="w-5 h-5" />
                {t('productCatalog.newProduct')}
              </button>
            )}
          </div>
        </div>

        {/* Search and Filter */}
        <div className="mb-6 space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder={t('productCatalog.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-indigo-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2">
            {filterCategories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-lg font-semibold text-sm whitespace-nowrap transition-all ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-indigo-500 to-blue-600 text-white shadow-lg'
                    : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.map((product) => {
            const isSelected = selectedProductId === product.id;
            const isDeactivated = product.active === false;
            const currentTranslation = getTranslationForLanguage(product, language);

            return (
              <div
                key={product.id}
                className={`bg-white rounded-2xl shadow-lg border-2 transition-all relative overflow-hidden ${
                  isSelected
                    ? 'border-indigo-500 ring-4 ring-indigo-100'
                    : 'border-indigo-100 hover:border-indigo-300'
                } ${isDeactivated ? 'opacity-60 grayscale bg-slate-100' : ''}`}
              >
                {isDeactivated && (
                  <div className="absolute top-0 right-0 bg-slate-700 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl z-10">
                    {t('productCatalog.deactivated')}
                  </div>
                )}

                <div className={`bg-gradient-to-r ${product.color} p-4 rounded-t-2xl relative`}>
                  <div className="flex items-center justify-between">
                    <div 
                      className={`flex items-center gap-3 flex-1 ${!isDeactivated ? 'cursor-pointer' : ''}`}
                      onClick={() => !isDeactivated && onProductSelect(product)}
                    >
                      <div className="text-4xl">{product.icon}</div>
                      <div>
                        <h3 className="text-lg font-bold text-white">{currentTranslation.name}</h3>
                        <span className="text-xs text-white/80 bg-black/20 px-2 py-0.5 rounded-full">
                          {getCategoryNameById(product.categoryId)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {isSelected && (
                        <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                          <CheckCircle className="w-5 h-5 text-indigo-600" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-4 space-y-3">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-slate-600">{currentTranslation.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
                        <Scale className="w-4 h-4 text-indigo-600" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">{t('productCatalog.targetWeight')}</div>
                        <div className="text-sm font-bold text-slate-900 font-mono">{product.defaultTargetWeight}g</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
                        <Sliders className="w-4 h-4 text-indigo-600" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-500">{t('productCatalog.tolerance')}</div>
                        <div className="text-sm font-bold text-slate-900 font-mono">±{product.defaultTolerance}g</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      onClick={() => onProductSelect(product)}
                      disabled={isDeactivated}
                      className={`flex-1 text-center py-2 rounded-lg text-xs font-semibold transition-all ${
                        isSelected
                          ? 'bg-indigo-50 text-indigo-700'
                          : isDeactivated
                            ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {isSelected ? t('productCatalog.activeProduct') : isDeactivated ? t('productCatalog.deactivated') : t('productCatalog.select')}
                    </button>
                    
                    {isAdmin && (
                      <button
                        onClick={() => openModal(product)}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title={t('productCatalog.modal.editTitle')}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                    
                    {deleteConfirmId === product.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleToggleStatus(product.id)}
                          className={`px-2 py-1 text-xs text-white rounded transition-colors ${
                            isDeactivated ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-red-500 hover:bg-red-600'
                          }`}
                        >
                          ✓
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-2 py-1 text-xs bg-slate-200 text-slate-700 rounded hover:bg-slate-300 transition-colors"
                        >
                          ✕
                        </button>
                      </div>
                    ) : ( 
                      isAdmin && (
                        <button
                          onClick={() => setDeleteConfirmId(product.id)}
                          className={`p-2 rounded-lg transition-colors ${
                            isDeactivated 
                              ? 'text-emerald-600 hover:bg-emerald-50' 
                              : 'text-red-600 hover:bg-red-50'
                          }`}
                          title={isDeactivated ? t('productCatalog.restore') : t('productCatalog.delete')}
                        >
                          {isDeactivated ? <RefreshCw className="w-4 h-4" /> : <Trash2 className="w-4 h-4" />}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-slate-900 mb-2">{t('productCatalog.noProductsFound')}</h3>
            <p className="text-slate-500">{t('productCatalog.searchHint')}</p>
          </div>
        )}

        <div className="mt-6 text-sm text-slate-500 text-center">
          {t('productCatalog.productCount', { filtered: filteredProducts.length, total: products.length })}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between p-6 border-b border-slate-200 sticky top-0 bg-white rounded-t-2xl z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
                  {editingProduct ? <Edit2 className="w-5 h-5 text-white" /> : <Plus className="w-5 h-5 text-white" />}
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingProduct ? t('productCatalog.modal.editTitle') : t('productCatalog.modal.newTitle')}
                </h2>
              </div>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              
              {/* Übersetzungs-Tabs */}
              <div className="col-span-1 md:col-span-2 border-b border-slate-200 pb-2 mb-2">
                <div className="flex gap-2">
                  {(['de', 'fr', 'en'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setActiveFormTab(lang)}
                      className={`px-4 py-2 font-semibold text-sm rounded-t-xl transition-all border-b-2 ${
                        activeFormTab === lang
                          ? 'border-indigo-500 text-indigo-600 bg-indigo-50/50'
                          : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {lang.toUpperCase()} {lang === 'de' && '🇩🇪'} {lang === 'fr' && '🇫🇷'} {lang === 'en' && '🇬🇧'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamische Übersetzungsfelder */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 col-span-1 md:col-span-2 bg-slate-50/50 p-4 rounded-xl border border-slate-100 mb-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    {t('productCatalog.modal.name')} ({activeFormTab.toUpperCase()})
                  </label>
                  <input
                    type="text"
                    required={activeFormTab === 'de'} 
                    value={formData.translations[activeFormTab].name}
                    onChange={(e) => setFormData({
                      ...formData,
                      translations: {
                        ...formData.translations,
                        [activeFormTab]: { ...formData.translations[activeFormTab], name: e.target.value }
                      }
                    })}
                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    placeholder={`Name auf ${activeFormTab.toUpperCase()}`}
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    {t('productCatalog.modal.description')} ({activeFormTab.toUpperCase()})
                  </label>
                  <textarea
                    required={activeFormTab === 'de'}
                    value={formData.translations[activeFormTab].description}
                    onChange={(e) => setFormData({
                      ...formData,
                      translations: {
                        ...formData.translations,
                        [activeFormTab]: { ...formData.translations[activeFormTab], description: e.target.value }
                      }
                    })}
                    className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                    rows={3}
                    placeholder={`Beschreibung auf ${activeFormTab.toUpperCase()}`}
                  />
                </div>
              </div>

              {/* Kategorie-Auswahl & Erstellung */}
              <div className="col-span-1 md:col-span-2 bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      {t('productCatalog.modal.category')}
                    </label>
                    <select
                      required
                      value={formData.categoryId}
                      onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    >
                      <option value="" disabled>-- Kategorie wählen --</option>
                      {availableCategories.map((cat) => (
                        <option key={cat.id} value={String(cat.id)}>
                          {cat.translations?.[0]?.name || 'Unbekannt'}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  {!isNewCategoryMode && (
                    <button
                      type="button"
                      onClick={() => setIsNewCategoryMode(true)}
                      className="px-4 py-2.5 bg-indigo-50 text-indigo-600 rounded-xl font-semibold hover:bg-indigo-100 transition-all flex items-center gap-1 h-[46px]"
                    >
                      <Plus className="w-4 h-4" /> Neu
                    </button>
                  )}
                </div>

                {isNewCategoryMode && (
                  <div className="p-4 bg-white rounded-xl border border-indigo-100 space-y-3 shadow-inner animate-fadeIn">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <h4 className="text-sm font-bold text-indigo-900">Neue Kategorie anlegen</h4>
                      <button 
                        type="button" 
                        onClick={() => setIsNewCategoryMode(false)}
                        className="text-xs text-slate-400 hover:text-slate-600"
                      >
                        Abbrechen
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">Name (DE) 🇩🇪</label>
                        <input
                          type="text"
                          value={newCategoryData.translations.de}
                          onChange={(e) => setNewCategoryData({
                            translations: { ...newCategoryData.translations, de: e.target.value }
                          })}
                          className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                          placeholder="z.B. Teigwaren"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">Name (FR) 🇫🇷</label>
                        <input
                          type="text"
                          value={newCategoryData.translations.fr}
                          onChange={(e) => setNewCategoryData({
                            translations: { ...newCategoryData.translations, fr: e.target.value }
                          })}
                          className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                          placeholder="z.B. Pâtes"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1">Name (EN) 🇬🇧</label>
                        <input
                          type="text"
                          value={newCategoryData.translations.en}
                          onChange={(e) => setNewCategoryData({
                            translations: { ...newCategoryData.translations, en: e.target.value }
                          })}
                          className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                          placeholder="z.B. Pasta"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        type="button"
                        onClick={handleCreateCategory}
                        className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 transition-all"
                      >
                        Kategorie speichern
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    {t('productCatalog.modal.weight')}
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.defaultTargetWeight}
                    onChange={(e) => setFormData({ ...formData, defaultTargetWeight: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-mono"
                    placeholder="250"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    {t('productCatalog.modal.toleranceLabel')}
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.defaultTolerance}
                    onChange={(e) => setFormData({ ...formData, defaultTolerance: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-mono"
                    placeholder="5"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    {t('productCatalog.modal.icon')}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={2}
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-2xl text-center"
                    placeholder="☕"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    {t('productCatalog.modal.color')}
                  </label>
                  <select
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  >
                    {colorOptions.map((color) => (
                      <option key={color.value} value={color.value}>
                        {color.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Preview */}
              <div className="border-t border-slate-200 pt-4 mt-6">
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  {t('productCatalog.modal.preview')}
                </label>
                <div className={`bg-gradient-to-r ${formData.color} p-4 rounded-xl`}>
                  <div className="flex items-center gap-3">
                    <div className="text-4xl">{formData.icon}</div>
                    <div>
                      <h3 className="text-lg font-bold text-white">
                        {formData.translations[activeFormTab].name || formData.translations['de'].name || 'Produktname'}
                      </h3>
                      <span className="text-xs text-white/80 bg-black/20 px-2 py-0.5 rounded-full">
                        {getCategoryNameById(formData.categoryId)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-all"
                >
                  {t('productCatalog.modal.cancel')}
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-xl font-semibold hover:from-indigo-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
                >
                  {editingProduct ? t('productCatalog.modal.save') : t('productCatalog.modal.create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
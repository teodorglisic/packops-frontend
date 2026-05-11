import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
    Package,
    Search,
    CheckCircle,
    Scale,
    Sliders,
    Info,
    Plus,
    Edit2,
    Trash2,
    X,
} from "lucide-react";
import { api, getStoredRole } from "../../api";

export interface Product {
    id: string;
    name: string;
    category: string;
    targetWeight: number;
    tolerance: number;
    description: string;
    icon: string;
    color: string;
}

interface ProductCatalogPageProps {
    selectedProductId?: string;
    onProductSelect: (product: Product) => void;
}

const defaultProducts: Product[] = [
    {
        id: "1",
        name: "Kaffee Bohnen Premium",
        category: "Kaffee",
        targetWeight: 250,
        tolerance: 5,
        description: "Premium Arabica Kaffeebohnen",
        icon: "☕",
        color: "from-amber-500 to-orange-600",
    },
    {
        id: "2",
        name: "Kaffee Bohnen Standard",
        category: "Kaffee",
        targetWeight: 500,
        tolerance: 10,
        description: "Standard Kaffeemischung",
        icon: "☕",
        color: "from-amber-500 to-orange-600",
    },
    {
        id: "3",
        name: "Müsli Mix",
        category: "Frühstück",
        targetWeight: 375,
        tolerance: 8,
        description: "Hafer, Nüsse und Trockenfrüchte",
        icon: "🥣",
        color: "from-yellow-500 to-amber-600",
    },
    {
        id: "4",
        name: "Reis Basmati",
        category: "Getreide",
        targetWeight: 1000,
        tolerance: 15,
        description: "Premium Langkorn Basmati Reis",
        icon: "🍚",
        color: "from-slate-400 to-slate-600",
    },
    {
        id: "5",
        name: "Nudeln Penne",
        category: "Pasta",
        targetWeight: 500,
        tolerance: 10,
        description: "Italienische Hartweizen Pasta",
        icon: "🍝",
        color: "from-yellow-400 to-orange-500",
    },
    {
        id: "6",
        name: "Mehl Type 405",
        category: "Backwaren",
        targetWeight: 1000,
        tolerance: 20,
        description: "Weizenmehl für Kuchen und Gebäck",
        icon: "🌾",
        color: "from-amber-300 to-amber-500",
    },
    {
        id: "7",
        name: "Zucker Weiß",
        category: "Süßungsmittel",
        targetWeight: 1000,
        tolerance: 15,
        description: "Kristallzucker raffiniert",
        icon: "🧂",
        color: "from-slate-100 to-slate-300",
    },
    {
        id: "8",
        name: "Salz Meersalz",
        category: "Gewürze",
        targetWeight: 500,
        tolerance: 10,
        description: "Natürliches Meersalz grob",
        icon: "🧂",
        color: "from-blue-200 to-blue-400",
    },
    {
        id: "9",
        name: "Nüsse Mix",
        category: "Snacks",
        targetWeight: 200,
        tolerance: 5,
        description: "Cashew, Mandeln, Walnüsse",
        icon: "🥜",
        color: "from-amber-600 to-brown-700",
    },
    {
        id: "10",
        name: "Tee Earl Grey",
        category: "Tee",
        targetWeight: 100,
        tolerance: 3,
        description: "Schwarztee mit Bergamotte",
        icon: "🍵",
        color: "from-green-600 to-emerald-700",
    },
    {
        id: "11",
        name: "Linsen Rot",
        category: "Hülsenfrüchte",
        targetWeight: 500,
        tolerance: 10,
        description: "Rote Linsen geschält",
        icon: "🫘",
        color: "from-red-400 to-orange-600",
    },
    {
        id: "12",
        name: "Haferflocken",
        category: "Frühstück",
        targetWeight: 500,
        tolerance: 10,
        description: "Kernige Haferflocken",
        icon: "🌾",
        color: "from-amber-400 to-yellow-600",
    },
];

const colorOptions = [
    { label: "Amber-Orange", value: "from-amber-500 to-orange-600" },
    { label: "Gelb-Amber", value: "from-yellow-500 to-amber-600" },
    { label: "Grau", value: "from-slate-400 to-slate-600" },
    { label: "Gelb-Orange", value: "from-yellow-400 to-orange-500" },
    { label: "Hell Amber", value: "from-amber-300 to-amber-500" },
    { label: "Hellgrau", value: "from-slate-100 to-slate-300" },
    { label: "Blau", value: "from-blue-200 to-blue-400" },
    { label: "Braun", value: "from-amber-600 to-brown-700" },
    { label: "Grün", value: "from-green-600 to-emerald-700" },
    { label: "Rot-Orange", value: "from-red-400 to-orange-600" },
    { label: "Indigo-Blau", value: "from-indigo-500 to-blue-600" },
    { label: "Lila", value: "from-purple-500 to-pink-600" },
];

function mapProductFromApi(item: any): Product {
    return {
        id: String(item.id ?? item.productId ?? item.product_id),
        name: item.name ?? item.productName ?? "",
        category: item.category ?? item.categoryName ?? "",
        targetWeight: Number(item.targetWeight ?? item.defaultTargetWeight ?? 100),
        tolerance: Number(item.tolerance ?? item.defaultTolerance ?? 5),
        description: item.description ?? "",
        icon: item.icon ?? "📦",
        color: item.color ?? "from-indigo-500 to-blue-600",
    };
}

function toCreateRequest(product: Product) {
    return {
        productName: product.name,
        category: product.category,
        targetWeight: product.targetWeight,
        tolerance: product.tolerance,
        description: product.description,
        icon: product.icon,
        color: product.color,
    };
}

export function ProductCatalogPage({
                                       selectedProductId,
                                       onProductSelect,
                                   }: ProductCatalogPageProps) {
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategory, setSelectedCategory] = useState<string>("Alle");
    const [products, setProducts] = useState<Product[]>(defaultProducts);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [userRole] = useState(() => getStoredRole());

    const isAdmin = userRole === "admin";

    const [formData, setFormData] = useState({
        name: "",
        category: "",
        targetWeight: 100,
        tolerance: 5,
        description: "",
        icon: "📦",
        color: "from-indigo-500 to-blue-600",
    });

    useEffect(() => {
        const loadProducts = async () => {
            try {
                const response = await api.get("/api/products");
                const data = Array.isArray(response.data)
                    ? response.data
                    : response.data?.products ?? [];

                const mappedProducts = data.map(mapProductFromApi);

                if (mappedProducts.length > 0) {
                    setProducts(mappedProducts);
                }
            } catch (error) {
                console.error("Products could not be loaded:", error);
                setErrorMessage(
                    "Produkte konnten nicht vom Backend geladen werden. Es werden Demo-Produkte angezeigt."
                );
            }
        };

        void loadProducts();
    }, []);

    const openModal = (product?: Product) => {
        if (!isAdmin) {
            return;
        }

        if (product) {
            setEditingProduct(product);
            setFormData({
                name: product.name,
                category: product.category,
                targetWeight: product.targetWeight,
                tolerance: product.tolerance,
                description: product.description,
                icon: product.icon,
                color: product.color,
            });
        } else {
            setEditingProduct(null);
            setFormData({
                name: "",
                category: "",
                targetWeight: 100,
                tolerance: 5,
                description: "",
                icon: "📦",
                color: "from-indigo-500 to-blue-600",
            });
        }

        setErrorMessage("");
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingProduct(null);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        if (!isAdmin) {
            setErrorMessage("Nur Administratoren dürfen Produkte verwalten.");
            return;
        }

        const productToSave: Product = {
            id: editingProduct?.id ?? "",
            ...formData,
        };

        try {
            if (editingProduct) {
                const response = await api.put(
                    `/api/products/${editingProduct.id}`,
                    toCreateRequest(productToSave)
                );

                const updatedProduct =
                    response.data && Object.keys(response.data).length > 0
                        ? mapProductFromApi(response.data)
                        : { ...editingProduct, ...formData };

                setProducts((currentProducts) =>
                    currentProducts.map((product) =>
                        product.id === editingProduct.id ? updatedProduct : product
                    )
                );
            } else {
                const response = await api.post(
                    "/api/products",
                    toCreateRequest(productToSave)
                );

                const createdProduct =
                    response.data && Object.keys(response.data).length > 0
                        ? mapProductFromApi(response.data)
                        : {
                            id: Date.now().toString(),
                            ...formData,
                        };

                setProducts((currentProducts) => [...currentProducts, createdProduct]);
            }

            closeModal();
        } catch (error) {
            console.error("Product could not be saved:", error);
            setErrorMessage("Produkt konnte nicht gespeichert werden.");
        }
    };

    const handleDelete = async (id: string) => {
        if (!isAdmin) {
            setErrorMessage("Nur Administratoren dürfen Produkte löschen.");
            return;
        }

        try {
            await api.delete(`/api/products/${id}`);

            setProducts((currentProducts) =>
                currentProducts.filter((product) => product.id !== id)
            );
            setDeleteConfirmId(null);
        } catch (error) {
            console.error("Product could not be deleted:", error);
            setErrorMessage("Produkt konnte nicht gelöscht werden.");
        }
    };

    const categories = [
        "Alle",
        ...Array.from(new Set(products.map((product) => product.category))),
    ];

    const filteredProducts = products.filter((product) => {
        const matchesSearch =
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.description.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesCategory =
            selectedCategory === "Alle" || product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    return (
        <div className="min-h-[calc(100vh-4rem)] p-6 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            <div className="max-w-7xl mx-auto">
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center">
                                <Package className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900">
                                    Produktkatalog
                                </h1>
                                <p className="text-sm text-slate-500">
                                    Wählen Sie ein Produkt zum Wiegen aus
                                </p>
                            </div>
                        </div>

                        {isAdmin && (
                            <button
                                onClick={() => openModal()}
                                className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-xl font-semibold hover:from-indigo-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
                            >
                                <Plus className="w-5 h-5" />
                                Neues Produkt
                            </button>
                        )}
                    </div>

                    {!isAdmin && (
                        <p className="text-sm text-slate-500 mt-2">
                            Sie können Produkte auswählen, aber nicht bearbeiten.
                        </p>
                    )}

                    {errorMessage && (
                        <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                            {errorMessage}
                        </div>
                    )}
                </div>

                <div className="mb-6 space-y-4">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Produkt suchen..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-white border border-indigo-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm"
                        />
                    </div>

                    <div className="flex gap-2 overflow-x-auto pb-2">
                        {categories.map((category) => (
                            <button
                                key={category}
                                onClick={() => setSelectedCategory(category)}
                                className={`px-4 py-2 rounded-lg font-semibold text-sm whitespace-nowrap transition-all ${
                                    selectedCategory === category
                                        ? "bg-gradient-to-r from-indigo-500 to-blue-600 text-white shadow-lg"
                                        : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200"
                                }`}
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredProducts.map((product) => {
                        const isSelected = selectedProductId === product.id;

                        return (
                            <div
                                key={product.id}
                                className={`bg-white rounded-2xl shadow-lg border-2 transition-all ${
                                    isSelected
                                        ? "border-indigo-500 ring-4 ring-indigo-100"
                                        : "border-indigo-100 hover:border-indigo-300"
                                }`}
                            >
                                <div
                                    className={`bg-gradient-to-r ${product.color} p-4 rounded-t-2xl relative`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div
                                            className="flex items-center gap-3 flex-1 cursor-pointer"
                                            onClick={() => onProductSelect(product)}
                                        >
                                            <div className="text-4xl">{product.icon}</div>
                                            <div>
                                                <h3 className="text-lg font-bold text-white">
                                                    {product.name}
                                                </h3>
                                                <span className="text-xs text-white/80 bg-black/20 px-2 py-0.5 rounded-full">
                          {product.category}
                        </span>
                                            </div>
                                        </div>

                                        {isSelected && (
                                            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                                                <CheckCircle className="w-5 h-5 text-indigo-600" />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="p-4 space-y-3">
                                    <div className="flex items-start gap-2">
                                        <Info className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                                        <p className="text-sm text-slate-600">
                                            {product.description}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
                                                <Scale className="w-4 h-4 text-indigo-600" />
                                            </div>
                                            <div>
                                                <div className="text-xs text-slate-500">Zielgewicht</div>
                                                <div className="text-sm font-bold text-slate-900 font-mono">
                                                    {product.targetWeight}g
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
                                                <Sliders className="w-4 h-4 text-indigo-600" />
                                            </div>
                                            <div>
                                                <div className="text-xs text-slate-500">Toleranz</div>
                                                <div className="text-sm font-bold text-slate-900 font-mono">
                                                    ±{product.tolerance}g
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 pt-2">
                                        <button
                                            onClick={() => onProductSelect(product)}
                                            className={`flex-1 text-center py-2 rounded-lg text-xs font-semibold transition-all ${
                                                isSelected
                                                    ? "bg-indigo-50 text-indigo-700"
                                                    : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                                            }`}
                                        >
                                            {isSelected ? "✓ Aktives Produkt" : "Auswählen"}
                                        </button>

                                        {isAdmin && (
                                            <>
                                                <button
                                                    onClick={() => openModal(product)}
                                                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                    title="Bearbeiten"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>

                                                {deleteConfirmId === product.id ? (
                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            onClick={() => void handleDelete(product.id)}
                                                            className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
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
                                                    <button
                                                        onClick={() => setDeleteConfirmId(product.id)}
                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Löschen"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </>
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
                        <h3 className="text-lg font-bold text-slate-900 mb-2">
                            Keine Produkte gefunden
                        </h3>
                        <p className="text-slate-500">
                            Versuchen Sie eine andere Suche oder Kategorie
                        </p>
                    </div>
                )}

                <div className="mt-6 text-sm text-slate-500 text-center">
                    {filteredProducts.length} von {products.length} Produkt
                    {products.length !== 1 ? "en" : ""}
                </div>
            </div>

            {isModalOpen && isAdmin && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between p-6 border-b border-slate-200 sticky top-0 bg-white rounded-t-2xl">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
                                    {editingProduct ? (
                                        <Edit2 className="w-5 h-5 text-white" />
                                    ) : (
                                        <Plus className="w-5 h-5 text-white" />
                                    )}
                                </div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    {editingProduct ? "Produkt bearbeiten" : "Neues Produkt"}
                                </h2>
                            </div>

                            <button
                                onClick={closeModal}
                                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5 text-slate-500" />
                            </button>
                        </div>

                        <form onSubmit={(event) => void handleSubmit(event)} className="p-6 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Produktname
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) =>
                                            setFormData({ ...formData, name: e.target.value })
                                        }
                                        className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                        placeholder="z.B. Kaffee Bohnen"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Kategorie
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.category}
                                        onChange={(e) =>
                                            setFormData({ ...formData, category: e.target.value })
                                        }
                                        className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                        placeholder="z.B. Kaffee"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Zielgewicht (g)
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        value={formData.targetWeight}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                targetWeight: Number(e.target.value),
                                            })
                                        }
                                        className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-mono"
                                        placeholder="250"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Toleranz (±g)
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="1"
                                        value={formData.tolerance}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                tolerance: Number(e.target.value),
                                            })
                                        }
                                        className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-mono"
                                        placeholder="5"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Icon (Emoji)
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        maxLength={2}
                                        value={formData.icon}
                                        onChange={(e) =>
                                            setFormData({ ...formData, icon: e.target.value })
                                        }
                                        className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-2xl text-center"
                                        placeholder="☕"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Farbe
                                    </label>
                                    <select
                                        value={formData.color}
                                        onChange={(e) =>
                                            setFormData({ ...formData, color: e.target.value })
                                        }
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

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    Beschreibung
                                </label>
                                <textarea
                                    required
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData({ ...formData, description: e.target.value })
                                    }
                                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                                    rows={3}
                                    placeholder="z.B. Premium Arabica Kaffeebohnen"
                                />
                            </div>

                            <div className="border-t border-slate-200 pt-4">
                                <label className="block text-sm font-semibold text-slate-700 mb-3">
                                    Vorschau
                                </label>
                                <div className={`bg-gradient-to-r ${formData.color} p-4 rounded-xl`}>
                                    <div className="flex items-center gap-3">
                                        <div className="text-4xl">{formData.icon}</div>
                                        <div>
                                            <h3 className="text-lg font-bold text-white">
                                                {formData.name || "Produktname"}
                                            </h3>
                                            <span className="text-xs text-white/80 bg-black/20 px-2 py-0.5 rounded-full">
                        {formData.category || "Kategorie"}
                      </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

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
                                    {editingProduct ? "Speichern" : "Erstellen"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
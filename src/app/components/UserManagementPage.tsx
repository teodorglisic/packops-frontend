import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
    Users,
    Plus,
    Edit2,
    Trash2,
    X,
    Shield,
    Mail,
    User,
    AlertCircle,
    RefreshCw,
} from "lucide-react";
import { api } from "../../api";

type Role = "admin" | "operator" | "viewer";

interface UserDto {
    id: number;
    username: string;
    email: string;
    role: Role | string;
    language?: string;
    createdAt?: string;
    lastLogin?: string;
}

interface UserFormData {
    username: string;
    email: string;
    password: string;
    role: Role;
    language: string;
}

const emptyForm: UserFormData = {
    username: "",
    email: "",
    password: "",
    role: "viewer",
    language: "de",
};

function getRoleLabel(role: string): string {
    if (role === "admin") return "Admin";
    if (role === "operator") return "Operator";
    if (role === "viewer") return "Viewer";
    return role;
}

export function UserManagementPage() {
    const [users, setUsers] = useState<UserDto[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<UserDto | null>(null);
    const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [formData, setFormData] = useState<UserFormData>(emptyForm);

    const loadUsers = async () => {
        setIsLoading(true);
        setErrorMessage("");

        try {
            const response = await api.get<UserDto[]>("/api/users");
            setUsers(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error("Users could not be loaded:", error);
            setErrorMessage("Benutzer konnten nicht geladen werden.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        void loadUsers();
    }, []);

    const openCreateModal = () => {
        setEditingUser(null);
        setFormData(emptyForm);
        setErrorMessage("");
        setIsModalOpen(true);
    };

    const openEditModal = (user: UserDto) => {
        setEditingUser(user);
        setFormData({
            username: user.username ?? "",
            email: user.email ?? "",
            password: "",
            role: (user.role as Role) ?? "viewer",
            language: user.language ?? "de",
        });
        setErrorMessage("");
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingUser(null);
        setFormData(emptyForm);
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setErrorMessage("");

        try {
            if (editingUser) {
                const updatePayload = {
                    username: formData.username,
                    email: formData.email,
                    role: formData.role,
                    language: formData.language,
                    ...(formData.password ? { password: formData.password } : {}),
                };

                const response = await api.put<UserDto>(
                    `/api/users/${editingUser.id}`,
                    updatePayload
                );

                setUsers((currentUsers) =>
                    currentUsers.map((user) =>
                        user.id === editingUser.id ? response.data : user
                    )
                );
            } else {
                const createPayload = {
                    username: formData.username,
                    email: formData.email,
                    password: formData.password,
                    role: formData.role,
                    language: formData.language,
                };

                const response = await api.post<UserDto>("/api/users", createPayload);
                setUsers((currentUsers) => [...currentUsers, response.data]);
            }

            closeModal();
        } catch (error) {
            console.error("User could not be saved:", error);
            setErrorMessage("Benutzer konnte nicht gespeichert werden.");
        }
    };

    const handleDelete = async (id: number) => {
        setErrorMessage("");

        try {
            await api.delete(`/api/users/${id}`);
            setUsers((currentUsers) => currentUsers.filter((user) => user.id !== id));
            setDeleteConfirmId(null);
        } catch (error) {
            console.error("User could not be deleted:", error);
            setErrorMessage("Benutzer konnte nicht gelöscht werden.");
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] p-8 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            <div className="max-w-7xl mx-auto space-y-6">
                <div className="bg-white rounded-3xl shadow-xl p-8 border border-indigo-100">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center">
                                <Users className="w-8 h-8 text-white" />
                            </div>

                            <div>
                                <h1 className="text-3xl font-bold text-slate-900">
                                    Benutzerverwaltung
                                </h1>
                                <p className="text-slate-500">
                                    Benutzer erstellen, bearbeiten und löschen
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => void loadUsers()}
                                disabled={isLoading}
                                className="flex items-center gap-2 px-5 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-all disabled:opacity-60"
                            >
                                <RefreshCw
                                    className={`w-5 h-5 ${isLoading ? "animate-spin" : ""}`}
                                />
                                Aktualisieren
                            </button>

                            <button
                                onClick={openCreateModal}
                                className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-xl font-semibold hover:from-indigo-600 hover:to-blue-700 transition-all shadow-lg"
                            >
                                <Plus className="w-5 h-5" />
                                Neuer Benutzer
                            </button>
                        </div>
                    </div>

                    {errorMessage && (
                        <div className="mt-6 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
                            <AlertCircle className="w-5 h-5" />
                            {errorMessage}
                        </div>
                    )}
                </div>

                <div className="bg-white rounded-2xl shadow-lg border border-indigo-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">
                                    Benutzer
                                </th>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">
                                    E-Mail
                                </th>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">
                                    Rolle
                                </th>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-700">
                                    Sprache
                                </th>
                                <th className="text-right px-6 py-4 text-sm font-semibold text-slate-700">
                                    Aktionen
                                </th>
                            </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                            {users.map((user) => (
                                <tr key={user.id} className="hover:bg-slate-50">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                                                <User className="w-5 h-5 text-indigo-600" />
                                            </div>
                                            <div>
                                                <div className="font-semibold text-slate-900">
                                                    {user.username}
                                                </div>
                                                <div className="text-xs text-slate-400">
                                                    ID: {user.id}
                                                </div>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-slate-700">
                                            <Mail className="w-4 h-4 text-slate-400" />
                                            {user.email}
                                        </div>
                                    </td>

                                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm font-semibold">
                        <Shield className="w-4 h-4" />
                          {getRoleLabel(user.role)}
                      </span>
                                    </td>

                                    <td className="px-6 py-4 text-slate-700">
                                        {user.language ?? "de"}
                                    </td>

                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                onClick={() => openEditModal(user)}
                                                className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                title="Bearbeiten"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>

                                            {deleteConfirmId === user.id ? (
                                                <div className="flex gap-1">
                                                    <button
                                                        onClick={() => void handleDelete(user.id)}
                                                        className="px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600"
                                                    >
                                                        ✓
                                                    </button>
                                                    <button
                                                        onClick={() => setDeleteConfirmId(null)}
                                                        className="px-2 py-1 text-xs bg-slate-200 text-slate-700 rounded hover:bg-slate-300"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => setDeleteConfirmId(user.id)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Löschen"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {users.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-6 py-12 text-center text-slate-500"
                                    >
                                        {isLoading
                                            ? "Benutzer werden geladen..."
                                            : "Keine Benutzer gefunden."}
                                    </td>
                                </tr>
                            )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="text-sm text-slate-500 text-center">
                    {users.length} Benutzer
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between p-6 border-b border-slate-200 sticky top-0 bg-white rounded-t-2xl">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-lg flex items-center justify-center">
                                    {editingUser ? (
                                        <Edit2 className="w-5 h-5 text-white" />
                                    ) : (
                                        <Plus className="w-5 h-5 text-white" />
                                    )}
                                </div>

                                <h2 className="text-xl font-bold text-slate-900">
                                    {editingUser ? "Benutzer bearbeiten" : "Neuer Benutzer"}
                                </h2>
                            </div>

                            <button
                                onClick={closeModal}
                                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5 text-slate-500" />
                            </button>
                        </div>

                        <form
                            onSubmit={(event) => void handleSubmit(event)}
                            className="p-6 space-y-4"
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Benutzername
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.username}
                                        onChange={(e) =>
                                            setFormData({ ...formData, username: e.target.value })
                                        }
                                        className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        E-Mail
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={formData.email}
                                        onChange={(e) =>
                                            setFormData({ ...formData, email: e.target.value })
                                        }
                                        className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Passwort {editingUser ? "(leer lassen = nicht ändern)" : ""}
                                    </label>
                                    <input
                                        type="password"
                                        required={!editingUser}
                                        value={formData.password}
                                        onChange={(e) =>
                                            setFormData({ ...formData, password: e.target.value })
                                        }
                                        className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Rolle
                                    </label>
                                    <select
                                        value={formData.role}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                role: e.target.value as Role,
                                            })
                                        }
                                        className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    >
                                        <option value="admin">Admin</option>
                                        <option value="operator">Operator</option>
                                        <option value="viewer">Viewer</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        Sprache
                                    </label>
                                    <select
                                        value={formData.language}
                                        onChange={(e) =>
                                            setFormData({ ...formData, language: e.target.value })
                                        }
                                        className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    >
                                        <option value="de">Deutsch</option>
                                        <option value="en">English</option>
                                        <option value="fr">Français</option>
                                    </select>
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
                                    className="flex-1 px-4 py-2.5 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-xl font-semibold hover:from-indigo-600 hover:to-blue-700 transition-all shadow-lg"
                                >
                                    {editingUser ? "Speichern" : "Erstellen"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
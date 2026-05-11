import {
    Shield,
    User,
    Lock,
    Mail,
    Calendar,
    CheckCircle,
} from "lucide-react";
import { api, clearAuthData, getStoredRole } from "../../api";

function getStoredValue(key: string, fallback: string): string {
    return localStorage.getItem(key) ?? fallback;
}

function getRoleLabel(role: string): string {
    if (role === "admin") return "Administrator";
    if (role === "operator") return "Operator";
    if (role === "viewer") return "Viewer";
    return "Unbekannt";
}

function getPermissions(role: string): string[] {
    if (role === "admin") {
        return [
            "Maschine steuern",
            "Einstellungen ändern",
            "Statistiken einsehen",
            "Benutzer verwalten",
            "Produkte verwalten",
        ];
    }

    if (role === "operator") {
        return [
            "Maschine steuern",
            "Einstellungen ändern",
            "Statistiken einsehen",
            "Produkte einsehen",
        ];
    }

    return ["Statistiken einsehen", "Produkte einsehen", "Eigene Daten einsehen"];
}

export function AccountPage() {
    const role = getStoredRole();

    const userData = {
        username: getStoredValue("packops_email", "Benutzer"),
        email: getStoredValue("packops_email", "Keine E-Mail gespeichert"),
        role: getRoleLabel(role),
        permissions: getPermissions(role),
        lastLogin: "Aktuelle Sitzung",
        accountCreated: "Nicht verfügbar",
    };

    const onLogout = () => {
        api
            .post("/api/auth/logout")
            .then((response) => {
                if (response.status === 204 || response.status === 200) {
                    clearAuthData();
                    window.location.href = "/account";
                }
            })
            .catch((error) => {
                console.error("Logout failed:", error);
                clearAuthData();
                window.location.href = "/account";
            });
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] p-8 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="bg-white rounded-3xl shadow-xl p-8 border border-indigo-100">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-6">
                            <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center">
                                <User className="w-10 h-10 text-white" />
                            </div>

                            <div>
                                <h1 className="text-3xl font-bold text-slate-900 mb-2">
                                    {userData.username}
                                </h1>

                                <div className="flex items-center gap-2 text-slate-600">
                                    <Mail className="w-4 h-4" />
                                    <span>{userData.email}</span>
                                </div>

                                <div className="flex items-center gap-2 text-slate-500 text-sm mt-1">
                                    <Calendar className="w-4 h-4" />
                                    <span>Letzter Login: {userData.lastLogin}</span>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={onLogout}
                            className="px-6 py-2 bg-slate-100 text-slate-700 rounded-xl font-medium hover:bg-slate-200 transition-colors"
                        >
                            Abmelden
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-indigo-100">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-xl flex items-center justify-center">
                                <Shield className="w-6 h-6 text-indigo-600" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    Rolle & Rechte
                                </h2>
                                <p className="text-sm text-slate-500">Aktuelle Berechtigungen</p>
                            </div>
                        </div>

                        <div className="mb-6">
                            <div className="text-xs text-slate-500 mb-2">Rolle</div>
                            <div className="inline-flex items-center px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl font-semibold">
                                {userData.role}
                            </div>
                        </div>

                        <div>
                            <div className="text-xs text-slate-500 mb-3">Berechtigungen</div>
                            <div className="space-y-2">
                                {userData.permissions.map((permission) => (
                                    <div
                                        key={permission}
                                        className="flex items-center gap-2 text-slate-700"
                                    >
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        <span>{permission}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-indigo-100">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center">
                                <Lock className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    Account Details
                                </h2>
                                <p className="text-sm text-slate-500">Informationen zum Konto</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <div className="text-xs text-slate-500 mb-1">Benutzername</div>
                                <div className="font-medium text-slate-900">
                                    {userData.username}
                                </div>
                            </div>

                            <div>
                                <div className="text-xs text-slate-500 mb-1">E-Mail</div>
                                <div className="font-medium text-slate-900">
                                    {userData.email}
                                </div>
                            </div>

                            <div>
                                <div className="text-xs text-slate-500 mb-1">Erstellt am</div>
                                <div className="font-medium text-slate-900">
                                    {userData.accountCreated}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-6 border border-indigo-100">
                    <h2 className="text-xl font-bold text-slate-900 mb-2">
                        Passwort ändern
                    </h2>
                    <p className="text-slate-500 text-sm mb-4">
                        Diese Funktion ist im Frontend vorbereitet, aber noch nicht aktiv
                        angebunden.
                    </p>

                    <button
                        disabled
                        className="px-6 py-2 bg-slate-100 text-slate-400 rounded-xl font-medium cursor-not-allowed"
                    >
                        Passwort ändern
                    </button>
                </div>
            </div>
        </div>
    );
}
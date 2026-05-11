import { useEffect, useState } from "react";
import {
    BarChart3,
    Package,
    Scale,
    AlertTriangle,
    CheckCircle,
    Activity,
    RefreshCw,
} from "lucide-react";
import { api } from "../../api";

interface StatisticsDto {
    totalProcesses?: number;
    totalPackages?: number;
    averageWeight?: number;
    averageDeviation?: number;
    totalDeadlocks?: number;
    successfulPackages?: number;
    rejectedPackages?: number;
    runningProcesses?: number;
    finishedProcesses?: number;
}

interface StatCardProps {
    title: string;
    value: string;
    subtitle: string;
    icon: React.ElementType;
}

const fallbackStats: Required<StatisticsDto> = {
    totalProcesses: 0,
    totalPackages: 0,
    averageWeight: 0,
    averageDeviation: 0,
    totalDeadlocks: 0,
    successfulPackages: 0,
    rejectedPackages: 0,
    runningProcesses: 0,
    finishedProcesses: 0,
};

function normalizeStats(data: StatisticsDto): Required<StatisticsDto> {
    return {
        totalProcesses: Number(data.totalProcesses ?? 0),
        totalPackages: Number(data.totalPackages ?? 0),
        averageWeight: Number(data.averageWeight ?? 0),
        averageDeviation: Number(data.averageDeviation ?? 0),
        totalDeadlocks: Number(data.totalDeadlocks ?? 0),
        successfulPackages: Number(data.successfulPackages ?? 0),
        rejectedPackages: Number(data.rejectedPackages ?? 0),
        runningProcesses: Number(data.runningProcesses ?? 0),
        finishedProcesses: Number(data.finishedProcesses ?? 0),
    };
}

function StatCard({ title, value, subtitle, icon: Icon }: StatCardProps) {
    return (
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-indigo-100">
            <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <Icon className="w-6 h-6 text-white" />
                </div>
            </div>

            <div className="text-sm text-slate-500 mb-1">{title}</div>
            <div className="text-3xl font-bold text-slate-900 font-mono mb-1">
                {value}
            </div>
            <div className="text-xs text-slate-400">{subtitle}</div>
        </div>
    );
}

export function StatisticsPage() {
    const [stats, setStats] = useState<Required<StatisticsDto>>(fallbackStats);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const loadStatistics = async () => {
        setIsLoading(true);
        setErrorMessage("");

        try {
            const response = await api.get<StatisticsDto>("/api/statistics");
            setStats(normalizeStats(response.data ?? {}));
        } catch (error) {
            console.error("Statistics could not be loaded:", error);
            setStats(fallbackStats);
            setErrorMessage(
                "Statistiken konnten nicht vom Backend geladen werden. Es werden Standardwerte angezeigt."
            );
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        void loadStatistics();
    }, []);

    const successRate =
        stats.totalPackages > 0
            ? Math.round((stats.successfulPackages / stats.totalPackages) * 100)
            : 0;

    const rejectRate =
        stats.totalPackages > 0
            ? Math.round((stats.rejectedPackages / stats.totalPackages) * 100)
            : 0;

    return (
        <div className="min-h-[calc(100vh-4rem)] p-8 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
            <div className="max-w-7xl mx-auto space-y-6">
                <div className="bg-white rounded-3xl shadow-xl p-8 border border-indigo-100">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center">
                                <BarChart3 className="w-8 h-8 text-white" />
                            </div>

                            <div>
                                <h1 className="text-3xl font-bold text-slate-900">
                                    Statistiken
                                </h1>
                                <p className="text-slate-500">
                                    Übersicht über Prozesse, Verpackungseinheiten und Abweichungen
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={() => void loadStatistics()}
                            disabled={isLoading}
                            className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-indigo-500 to-blue-600 text-white rounded-xl font-semibold hover:from-indigo-600 hover:to-blue-700 transition-all disabled:opacity-60"
                        >
                            <RefreshCw
                                className={`w-5 h-5 ${isLoading ? "animate-spin" : ""}`}
                            />
                            Aktualisieren
                        </button>
                    </div>

                    {errorMessage && (
                        <div className="mt-6 flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 rounded-xl px-4 py-3 text-sm">
                            <AlertTriangle className="w-5 h-5" />
                            {errorMessage}
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                    <StatCard
                        title="Prozesse"
                        value={String(stats.totalProcesses)}
                        subtitle={`${stats.runningProcesses} laufend, ${stats.finishedProcesses} beendet`}
                        icon={Activity}
                    />

                    <StatCard
                        title="Verpackungseinheiten"
                        value={String(stats.totalPackages)}
                        subtitle="Total abgepackte Einheiten"
                        icon={Package}
                    />

                    <StatCard
                        title="Durchschnittsgewicht"
                        value={`${stats.averageWeight.toFixed(1)}g`}
                        subtitle="Durchschnitt über alle Einheiten"
                        icon={Scale}
                    />

                    <StatCard
                        title="Durchschnittsabweichung"
                        value={`${stats.averageDeviation.toFixed(1)}g`}
                        subtitle="Abweichung vom Zielgewicht"
                        icon={BarChart3}
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-indigo-100">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center">
                                <CheckCircle className="w-6 h-6 text-emerald-600" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    Erfolgreiche Einheiten
                                </h2>
                                <p className="text-sm text-slate-500">
                                    Innerhalb der Toleranz
                                </p>
                            </div>
                        </div>

                        <div className="text-4xl font-bold text-slate-900 font-mono mb-2">
                            {stats.successfulPackages}
                        </div>

                        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                            <div
                                className="h-full bg-emerald-500 rounded-full transition-all"
                                style={{ width: `${successRate}%` }}
                            />
                        </div>

                        <div className="mt-2 text-sm text-slate-500">
                            Erfolgsquote: {successRate}%
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-indigo-100">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
                                <AlertTriangle className="w-6 h-6 text-red-600" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    Ausschuss / Rückführung
                                </h2>
                                <p className="text-sm text-slate-500">
                                    Ausserhalb der Toleranz
                                </p>
                            </div>
                        </div>

                        <div className="text-4xl font-bold text-slate-900 font-mono mb-2">
                            {stats.rejectedPackages}
                        </div>

                        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                            <div
                                className="h-full bg-red-500 rounded-full transition-all"
                                style={{ width: `${rejectRate}%` }}
                            />
                        </div>

                        <div className="mt-2 text-sm text-slate-500">
                            Ausschussquote: {rejectRate}%
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg p-6 border border-indigo-100">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center">
                                <AlertTriangle className="w-6 h-6 text-amber-600" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">Deadlocks</h2>
                                <p className="text-sm text-slate-500">
                                    Erkannte Blockiersituationen
                                </p>
                            </div>
                        </div>

                        <div className="text-4xl font-bold text-slate-900 font-mono mb-2">
                            {stats.totalDeadlocks}
                        </div>

                        <p className="text-sm text-slate-500">
                            Dieser Wert wird später durch die Simulation und Rückführlogik
                            aktualisiert.
                        </p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-6 border border-indigo-100">
                    <h2 className="text-xl font-bold text-slate-900 mb-4">
                        Hinweis zur Statistikansicht
                    </h2>

                    <p className="text-slate-600 leading-relaxed">
                        Diese Ansicht liest die aggregierten Werte über{" "}
                        <span className="font-mono bg-slate-100 px-2 py-1 rounded">
              GET /api/statistics
            </span>
                        . Der Authorization Header wird automatisch über den zentralen
                        API-Client gesetzt. Sobald Prozess- und Simulationslogik vollständig
                        implementiert sind, werden hier echte Prozessdaten aus dem Backend
                        angezeigt.
                    </p>
                </div>
            </div>
        </div>
    );
}
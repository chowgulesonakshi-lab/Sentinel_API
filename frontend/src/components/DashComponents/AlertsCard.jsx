import { useNavigate } from "react-router-dom";

function AlertsCard({ alerts = [] }) {
    const navigate = useNavigate();
    const activeAlerts = Array.isArray(alerts) ? alerts : [];
    const displayedAlerts = activeAlerts.slice(0, 3);

    const formatAlertType = (type) => {
        if (!type) return "Incident";

        return String(type)
            .toLowerCase()
            .split("_")
            .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
            .join(" ");
    };

    const getSeverityStyle = (severity) => {
        switch ((severity || "INFO").toUpperCase()) {
            case "CRITICAL":
                return {
                    container: "bg-red-500/5 border-red-500/20",
                    label: "bg-red-500/10 text-red-600 dark:text-red-400",
                    text: "text-red-600 dark:text-red-400",
                    icon: "🔴",
                };
            case "WARNING":
                return {
                    container: "bg-amber-500/5 border-amber-500/20",
                    label: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
                    text: "text-amber-700 dark:text-amber-400",
                    icon: "🟠",
                };
            default:
                return {
                    container: "bg-blue-500/5 border-blue-500/20",
                    label: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
                    text: "text-blue-700 dark:text-blue-400",
                    icon: "🔵",
                };
        }
    };

    return (
        <div className="
            rounded-2xl p-6
            bg-white dark:bg-slate-900
            border border-slate-200 dark:border-slate-800
            shadow-sm hover:shadow-md transition-all
        ">
            <div className="flex justify-between items-center mb-5">
                <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
                    Active Incidents
                </h2>
                <span className="
                    px-3 py-1 rounded-full
                    bg-slate-100 text-slate-700
                    dark:bg-slate-800 dark:text-slate-300
                    text-sm font-medium
                ">
                    {activeAlerts.length}
                </span>
            </div>

            <div className="space-y-3">
                {displayedAlerts.length === 0 ? (
                    <p className="text-slate-500 dark:text-slate-400">
                        No active incidents
                    </p>
                ) : (
                    displayedAlerts.map((alert) => {
                        const severity = (alert.severity || "INFO").toUpperCase();
                        const style = getSeverityStyle(severity);

                        return (
                            <div
                                key={alert.id}
                                className={`flex gap-3 p-3 rounded-xl border ${style.container}`}
                            >
                                <span aria-hidden="true">{style.icon}</span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <p className="font-medium text-slate-800 dark:text-white">
                                            {formatAlertType(alert.type) || `Incident #${alert.id}`}
                                        </p>
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${style.label}`}>
                                            {severity}
                                        </span>
                                    </div>
                                    <p className={`text-sm mt-1 break-words ${style.text}`}>
                                        {alert.message || alert.endpoint?.url || alert.description || "Incident requires attention"}
                                    </p>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            <div className="flex justify-end mt-5">
                <button
                    onClick={() => navigate("/alerts")}
                    className="
                        text-blue-600 dark:text-blue-400
                        hover:underline transition
                    "
                >
                    View All Incidents →
                </button>
            </div>
        </div>
    );
}

export default AlertsCard;

import { useNavigate } from "react-router-dom";

function SlowApiTable({ health = [] }) {
    const navigate = useNavigate();
    const endpoints = Array.isArray(health) ? health : [];

    const slowEndpoints = endpoints
        .filter((endpoint) =>
            endpoint?.status?.toUpperCase() === "SLOW"
            && endpoint.latency !== null
            && endpoint.latency !== undefined
            && Number.isFinite(Number(endpoint.latency))
        )
        .sort((a, b) => Number(b.latency) - Number(a.latency));

    const displayedEndpoints = slowEndpoints.slice(0, 5);

    return (
        <div className="
            bg-white dark:bg-slate-900
            rounded-2xl shadow-sm hover:shadow-md
            border border-slate-200 dark:border-slate-800
            p-6 transition-all duration-300
        ">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
                        Top Slow Endpoints
                    </h2>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Endpoints exceeding their configured response-time threshold
                    </p>
                </div>

                {slowEndpoints.length > 0 && (
                    <button
                        onClick={() => navigate("/metrics")}
                        className="
                            text-sm font-medium text-blue-600
                            hover:text-blue-800 dark:text-blue-400
                        "
                    >
                        View Metrics →
                    </button>
                )}
            </div>

            {displayedEndpoints.length === 0 ? (
                <p className="text-slate-500 dark:text-slate-400">
                    No endpoints are currently exceeding their response-time threshold.
                </p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="
                                border-b border-slate-200 dark:border-slate-700
                                text-left text-sm text-slate-500 dark:text-slate-400
                            ">
                                <th className="pb-3">Endpoint</th>
                                <th className="pb-3">Response Time</th>
                                <th className="pb-3">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {displayedEndpoints.map((endpoint) => (
                                <tr
                                    key={endpoint.id}
                                    className="
                                        border-b border-slate-200 dark:border-slate-700
                                        hover:bg-slate-50 dark:hover:bg-slate-800/60
                                        transition
                                    "
                                >
                                    <td className="py-4 max-w-xs">
                                        <p className="truncate font-medium text-slate-700 dark:text-slate-200">
                                            {endpoint.url || "Unnamed endpoint"}
                                        </p>
                                        {endpoint.name && (
                                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                                {endpoint.name}
                                            </p>
                                        )}
                                    </td>
                                    <td className="py-4 font-semibold text-amber-600 dark:text-amber-400">
                                        {Number(endpoint.latency).toFixed(0)} ms
                                    </td>
                                    <td className="py-4">
                                        <span className="
                                            px-3 py-1 rounded-full text-xs font-semibold
                                            bg-amber-100 text-amber-700
                                            dark:bg-amber-500/20 dark:text-amber-400
                                        ">
                                            SLOW
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default SlowApiTable;

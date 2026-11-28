import { useCallback, useEffect, useState } from "react";

import MainLayout from "../layouts/MainLayout";
import StatCard from "../components/DashComponents/StatCard";
import AlertsCard from "../components/DashComponents/AlertsCard";
import ChartCard from "../components/DashComponents/ChartCard";
import SlowApiTable from "../components/DashComponents/SlowApiTable";
import { FolderKanban, Server, Globe, TriangleAlert } from "lucide-react";

import {
    getDashboard,
    getRecentMetrics,
    getApiHealth,
} from "../services/dashboardService";
import { subscribeToMonitoringEvents } from "../services/realtimeService";

function Dashboard() {
    const [dashboard, setDashboard] = useState(null);
    const [metrics, setMetrics] = useState([]);
    const [health, setHealth] = useState([]);

    const loadDashboard = useCallback(async () => {
        const results = await Promise.allSettled([
            getDashboard(),
            getRecentMetrics(),
            getApiHealth(),
        ]);

        const [dashboardResult, metricsResult, healthResult] = results;

        if (dashboardResult.status === "fulfilled") {
            setDashboard(dashboardResult.value);
        } else {
            console.error("Error loading dashboard summary:", dashboardResult.reason);
        }

        if (metricsResult.status === "fulfilled" && Array.isArray(metricsResult.value)) {
            setMetrics(metricsResult.value);
        } else {
            setMetrics([]);
            if (metricsResult.status === "rejected") {
                console.error("Error loading recent metrics:", metricsResult.reason);
            }
        }

        if (healthResult.status === "fulfilled" && Array.isArray(healthResult.value)) {
            setHealth(healthResult.value);
        } else {
            setHealth([]);
            if (healthResult.status === "rejected") {
                console.error("Error loading endpoint health:", healthResult.reason);
            }
        }
    }, []);

    useEffect(() => {
        loadDashboard();
        const unsubscribe = subscribeToMonitoringEvents(() => loadDashboard());
        return unsubscribe;
    }, [loadDashboard]);

    if (!dashboard) {
        return (
            <MainLayout>
                <div className="flex items-center justify-center h-96">
                    <h2 className="text-xl font-semibold text-slate-600 dark:text-slate-300">
                        Loading Dashboard...
                    </h2>
                </div>
            </MainLayout>
        );
    }

    return (
        <MainLayout>
            <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                    <StatCard
                        title="Projects"
                        value={dashboard.totalProjects}
                        icon={<FolderKanban size={20} />}
                        type="blue"
                    />
                    <StatCard
                        title="Services"
                        value={dashboard.totalApiServices}
                        icon={<Server size={24} strokeWidth={1.8} />}
                        type="green"
                    />
                    <StatCard
                        title="Endpoints"
                        value={dashboard.totalEndpoints}
                        icon={<Globe size={24} strokeWidth={1.8} />}
                        type="blue"
                    />
                    <StatCard
                        title="Active Alerts"
                        value={dashboard.activeAlerts}
                        icon={<TriangleAlert size={24} strokeWidth={1.8} />}
                        type="red"
                    />
                </div>

                <div className="grid grid-cols-1 gap-6">
                    <ChartCard metrics={metrics} />
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    <AlertsCard alerts={dashboard.alerts || []} />
                    <SlowApiTable health={health} />
                </div>
            </div>
        </MainLayout>
    );
}

export default Dashboard;

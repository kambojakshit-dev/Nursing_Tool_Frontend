import { useTranslation } from "react-i18next";
import { DashboardStatCard } from "../../components/dashboard-card/DashboardStatCard"

import { ClockPendingIcon, GrowthIcon, ShieldIcon, TaskCompleteIcon } from "../../assets/icons/Icons";

import { useGetDashboardCount } from "../../hooks/User/User";
import { useEffect, useState } from "react";
export const AdminDashboard = () => {
    const { t } = useTranslation();
    const {data:dashboardCountHook}=useGetDashboardCount();
    const [dashboardData,setDashboardData]=useState<any>();
    useEffect(()=>{
        if(dashboardCountHook){
            setDashboardData(dashboardCountHook?.data?.responseObject)
        }
    },[dashboardCountHook])
    
    return (
        <>
            <div>
                <div className="dashboard-page">
                    {/* ================= STATS ================= */}
                    <div className="dashboard_stats_grid">
                        <DashboardStatCard
                            title={t("dashboard.totaluser")}
                            value={dashboardData?.totalNursesCount  ?? 0}
                            icon={<GrowthIcon />}
                            color="purple_bg_rbg"
                        />
                        <DashboardStatCard
                            title={t("dashboard.testinsystem")}
                            value={dashboardData?.totalReportCount ?? 0}
                            icon={<ShieldIcon />}
                            color="orange_bg_rbg"
                        />
                        <DashboardStatCard
                            title={t("dashboard.pendingreview")}
                            value={dashboardData?.totalDraftReportCount ?? 0}
                            icon={<ClockPendingIcon />}
                            color="red_bg_rbg"
                        />
                        <DashboardStatCard
                            title={t("dashboard.completedtask")}
                            value={dashboardData?.totalCompletedReportCount ?? 0}
                            icon={<TaskCompleteIcon />}
                            color="green_bg_rbg"
                        />
                    </div>
                </div>
            

            </div>
        </>
    )
}
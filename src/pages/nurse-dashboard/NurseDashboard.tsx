import { BarChart3, Clock, SearchIcon } from "lucide-react"
import { DashboardStatCard } from "../../components/dashboard-card/DashboardStatCard"
import { useTranslation } from "react-i18next"
import { ClockPendingIcon, GrowthIcon, TaskCompleteIcon, TodayReviewsIcon } from "../../assets/icons/Icons"
import { Form } from "react-bootstrap"
import { useGetNurseDashboardCount } from "../../hooks/User/User"
import { useEffect, useState } from "react"

export const NurseDashboard=()=>{
    const {data:getNurseDashboardHook}=useGetNurseDashboardCount();
    const [dashboardData,setDashboardData]=useState<any>();
    useEffect(()=>{
      if(getNurseDashboardHook){
        setDashboardData(getNurseDashboardHook?.data?.responseObject)
      }
    },[getNurseDashboardHook])
    const {t}=useTranslation()
    return (
        <>
        <div className="dashboard-page">
      {/* ================= STATS ================= */}
      <div className="dashboard_stats_grid dashboard_stats_grid_three">
        <DashboardStatCard
          title={t("dashboard.overallcase")}
          value={ dashboardData?.totalReportCount ?? 0}
          icon={<GrowthIcon />}
          color="purple_bg_rbg"
        />
        <DashboardStatCard
          title={t("dashboard.completedCase")}
          value={dashboardData?.totalCompletedReportCount ?? 0}
          icon={<TaskCompleteIcon />}
          color="green_bg_rbg"
        />
        <DashboardStatCard
          title={t("dashboard.caseAwaitingReview")}
          value={dashboardData?.totalDraftReportCount ?? 0}
          icon={<ClockPendingIcon />}
          color="red_bg_rbg"
        />
      </div>
       
       
    </div>
        </>
    )
}
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../pages/login/Login";
import ClinicianLayout from "../components/CommanLayout/CommonLayout";
import { AdminDashboard } from "../pages/admin-dashboard/AdminDashboard";
import { User } from "../pages/User/User";
import { UserDetails } from "../pages/user-details/UserDetails";
import { NurseDashboard } from "../pages/nurse-dashboard/NurseDashboard";
import ProtectedRoute from "../auth/ProtectedRoutes";
import { UploadProcess } from "../pages/uploadProcess/UploadProcess";
import { DraftReport } from "../pages/uploadProcess/DraftReport";
import { DownloadReport } from "../pages/uploadProcess/DownloadReport";
// import { FAQ } from "../pages/faq/FAQ";
import { Support } from "../pages/faq/Support";
import { ProfilePage } from "../pages/profile-details/ProfileDetails";
import { ForgotPassword } from "../pages/forgotpassword/ForgotPassword";
import { FAQ } from "../pages/faq/FAQ";
import { ContactUs } from "../pages/contactus/Contact";
import { ContactList } from "../pages/contactus/ContactList";
import { Logs } from "../pages/AuditLogs/Logs";
// import { Logs } from "../pages/logs/Logs";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public */}
        <Route path="/" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />


        <Route element={<ProtectedRoute allowedRoles={["admin"]} >
          <ClinicianLayout />
        </ProtectedRoute>}>
          <Route path="/admin" >
            <Route path="dashboard" element={
              <ProtectedRoute allowedRoles={["admin"]} >
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="profile-detail" element={
              <ProtectedRoute allowedRoles={["admin"]} >
                <ProfilePage />
              </ProtectedRoute>
            } />
            <Route path="user" element={
              <ProtectedRoute allowedRoles={["admin"]} >
                <User />
              </ProtectedRoute>
            } />
            <Route path="user/details/:id" element={
              <ProtectedRoute allowedRoles={["admin"]} >
                <UserDetails />
              </ProtectedRoute>
            } />
            <Route path="logs" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Logs/>
              </ProtectedRoute>
            }
            />
             <Route path="contact-request" element={
              <ProtectedRoute allowedRoles={["admin"]} >
                <ContactList />
              </ProtectedRoute>
            } />
          </Route>
        </Route>

        {/* NURSE ROUTES */}
        <Route element={
          <ClinicianLayout />}>
          <Route path="/user" >
            <Route path="dashboard" element={
              <ProtectedRoute allowedRoles={["nurse"]} >
                <NurseDashboard />
              </ProtectedRoute>
            } />
            <Route path="profile-detail" element={
              <ProtectedRoute allowedRoles={["nurse", 'admin']} >
                <ProfilePage />
              </ProtectedRoute>
            } />
            <Route path="user" element={
              <ProtectedRoute allowedRoles={["nurse"]} >
                <User />
              </ProtectedRoute>
            } />
            <Route path="user/details/:id" element={
              <ProtectedRoute allowedRoles={["nurse"]} >
                <UserDetails />
              </ProtectedRoute>
            } />
            <Route path="uploadProcess" element={
              <ProtectedRoute allowedRoles={["nurse"]} >
                <UploadProcess />
              </ProtectedRoute>
            } />
            <Route path="DraftTestCases" element={
              <ProtectedRoute allowedRoles={["nurse"]} >
                <DraftReport />
              </ProtectedRoute>
            } />
            <Route path="download" element={
              <ProtectedRoute allowedRoles={["nurse"]} >
                <DownloadReport />
              </ProtectedRoute>
            } />
            <Route path="faq" element={
              <ProtectedRoute allowedRoles={["nurse", 'admin']} >
                <FAQ />
              </ProtectedRoute>
            } />
            <Route path="support" element={<Support />} />
            <Route path="contact-us" element={
              <ProtectedRoute allowedRoles={['nurse']}>
                <ContactUs />
              </ProtectedRoute>
            } />
          </Route>
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

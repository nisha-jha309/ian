import { Routes, Route, Outlet } from "react-router-dom";
import Navbar from "./components/common/navbar";
import Footer from "./components/common/footer";
import Home from "./pages/customer/home";
import WhatWeDo from "./pages/customer/whatWeDo";
import Contact from "./pages/customer/contact";
import Career from "./pages/customer/career";
import About from "./pages/customer/about";
import Insights from "./pages/customer/insights";
import InsightDetail from "./pages/customer/insightDetal";
import Work from "./pages/customer/works";
import WorkDetail from "./pages/customer/workDetail";
import EventExpo from "./pages/customer/eventExpo";

import { AdminAuthProvider } from "./context/AdminAuthContext";
import AdminProtectedRoute from "./components/admin/AdminProtectedRoute";
import AdminLayout from "./components/admin/AdminLayout";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminSecuritySettings from "./pages/admin/AdminSecuritySettings";
import AdminClients from "./pages/admin/AdminClients";
import AdminWorks from "./pages/admin/AdminWorks";
import AdminInsights from "./pages/admin/AdminInsights";
import AdminJobs from "./pages/admin/AdminJobs";
import AdminEvents from "./pages/admin/AdminEvents";
import AdminMediaLibrary from "./pages/admin/AdminMediaLibrary";
import AdminPages from "./pages/admin/AdminPages";
import AdminPageEditor from "./pages/admin/AdminPageEditor";

function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
    </div>
  );
}

function AdminAuthScope() {
  return (
    <AdminAuthProvider>
      <Outlet />
    </AdminAuthProvider>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Existing public website routes (completely unchanged) */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/what-we-do" element={<WhatWeDo />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/careers" element={<Career />} />
        <Route path="/about" element={<About />} />
        <Route path="/insights" element={<Insights />} />
        <Route path="/insights/:slug" element={<InsightDetail />} />
        <Route path="/work" element={<Work />} />
        <Route path="/work/:slug" element={<WorkDetail />} />
        <Route path="/event-expo" element={<EventExpo />} />
      </Route>

      {/* Private single-admin CMS routes (not linked in public navbar/footer) */}
      <Route path="/admin" element={<AdminAuthScope />}>
        <Route path="login" element={<AdminLogin />} />
        <Route element={<AdminProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="clients" element={<AdminClients />} />
            <Route path="works" element={<AdminWorks />} />
            <Route path="insights" element={<AdminInsights />} />
            <Route path="jobs" element={<AdminJobs />} />
            <Route path="events" element={<AdminEvents />} />
            <Route path="pages" element={<AdminPages />} />
            <Route path="pages/:pageKey" element={<AdminPageEditor />} />
            <Route path="media" element={<AdminMediaLibrary />} />
            <Route
              path="settings/security"
              element={<AdminSecuritySettings />}
            />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}

import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import HodPrivateRoute from "./components/auth/HodPrivateRoute";
import PrivateRoute from "./components/auth/PrivateRoute";
import PublicRoute from "./components/auth/PublicRoute";
import SignIn from "./components/auth/SignIn";
import StaffPrivateRoute from "./components/auth/StaffPrivateRoute";
import SupportPrivateRoute from "./components/auth/SupportPrivateRoute";
import SuperAdminAuth from "./components/auth/SuperAdminAuth";
import SuperAdminPrivateRoute from "./components/auth/SuperAdminPrivateRoute";
import Footer from "./components/general/Footer";
import Navbar from "./components/general/NavBar";
import BonafiedRequestForm from "./components/systems/bonafieds/BonafiedRequestForm.jsx";
import LeaveRequestForm from "./components/systems/leave/LeaveRequestForm";
import MailTiming from "./components/systems/MailTiming";
import About from "./pages/About";
import Collaborate from "./pages/Collaborate";
import DashBoard from "./pages/DashBoard";
import ForgotPassword from "./pages/ForgotPassword";
import Hoddashboard from "./pages/HodDashBoard";
import HomePage from "./pages/HomePage";
import PageNotFound from "./pages/PageNotFound";
import ProfilePage from "./pages/ProfilePage";
import ReportBug from "./pages/ReportBug";
import StaffDashBoard from "./pages/StaffDashBoard";
import SuperAdmin from "./pages/SuperAdmin";
import SupportManagement from "./pages/SupportManagement";
import WardDetails from "./pages/WardDetails";
import "./utils/devtools-detector.js";

const AppWrapper = () => {
  const location = useLocation();

  const dashboardPages = [
    "/profile",
    "/staffdashboard",
    "/hoddash",
    "/superadmin-vcet-c",
    "/supportmanagement",
    "/superadmin-auth",
  ];
  const showNavbar = !dashboardPages.includes(location.pathname);
  const showFooter = [
    "/",
    "/studentsignup",
    "/staffsignup",
    "/signin",
    "/know-about-us",
    "/wardDetails",
    "/report-bug",
    "/collaborate",
    "*",
  ].includes(location.pathname);

  return (
    <>
      {showNavbar && <Navbar />}
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicRoute />}>
          <Route path="/signin" element={<SignIn />} />
          <Route path="/forgotpassword" element={<ForgotPassword />} />
        </Route>

        {/* Public Routes without authentication check */}
        <Route path="/" element={<HomePage />} />
        <Route path="/know-about-us" element={<About />} />
        <Route path="/hidden/changeMailTiming" element={<MailTiming />} />
        <Route path="/wardDetails" element={<WardDetails />} />
        <Route path="/report-bug" element={<ReportBug />} />
        <Route path="/collaborate" element={<Collaborate />} />

        {/* Protected Routes */}
        <Route element={<PrivateRoute />}>
          <Route path="/studentdashboard" element={<DashBoard />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/leaverequest" element={<LeaveRequestForm />} />
          <Route path="/bonafiedrequest" element={<BonafiedRequestForm />} />
        </Route>

        <Route element={<HodPrivateRoute />}>
          <Route path="/hoddash" element={<Hoddashboard />} />
        </Route>

        {/* Super Admin Auth & Protected Route */}
        <Route path="/superadmin-auth" element={<SuperAdminAuth />} />
        <Route element={<SuperAdminPrivateRoute />}>
          <Route path="/superadmin-vcet-c" element={<SuperAdmin />} />
        </Route>

        <Route element={<SupportPrivateRoute />}>
          <Route path="/supportmanagement" element={<SupportManagement />} />
        </Route>

        <Route element={<StaffPrivateRoute />}>
          <Route path="/staffdashboard" element={<StaffDashBoard />} />
        </Route>


        <Route path="*" element={<PageNotFound />} />
      </Routes>
      {showFooter && <Footer />}
    </>
  );
};

const App = () => (
  <BrowserRouter>
    <AppWrapper />
  </BrowserRouter>
);

export default App;

import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { AuthProvider } from "./context/AuthContext";
import { RegionProvider } from "./context/RegionContext";
import ProtectedRoute from "./components/ProtectedRoute";
import ErrorBoundary from "./components/ErrorBoundary";
import ChatWidget from "./components/chat/ChatWidget";
import PageTransition from "./components/PageTransition";
import ScrollProgress from "./components/ScrollProgress";
import Backdrop from "./components/Backdrop";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Workers from "./pages/Workers";
import WorkerRegister from "./pages/WorkerRegister";
import CustomerDashboard from "./pages/CustomerDashboard";
import WorkerDashboard from "./pages/WorkerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import VerifyEmail from "./pages/VerifyEmail";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import DeleteAccount from "./pages/DeleteAccount";
import NotFound from "./pages/NotFound";
import Invoices from "./pages/Invoices";
import Notifications from "./pages/Notifications";

function App() {
  return (
    <AuthProvider>
      <RegionProvider>
      <ErrorBoundary>
      <BrowserRouter>
        <Backdrop />
        <ScrollProgress />
        <PageTransition>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/workers" element={<Workers />} />
          <Route path="/worker-register" element={<WorkerRegister />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/delete-account" element={<DeleteAccount />} />
          <Route path="/invoices" element={<ProtectedRoute><Invoices /></ProtectedRoute>} />
          <Route path="/messages" element={<Navigate to="/" replace />} />
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />

          <Route
            path="/customer-dashboard"
            element={
              <ProtectedRoute role="customer">
                <CustomerDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/worker-dashboard"
            element={
              <ProtectedRoute role="worker">
                <WorkerDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* The old requests page is now part of the worker dashboard */}
          <Route path="/worker-bookings" element={<Navigate to="/worker-dashboard" replace />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
        </PageTransition>

        <ChatWidget />
      </BrowserRouter>
      </ErrorBoundary>
      </RegionProvider>

      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: "12px",
            border: "1px solid rgba(0, 240, 255, 0.45)",
            background: "rgba(12, 21, 43, 0.95)",
            color: "#F1F5F9",
            fontWeight: 500,
            fontSize: "0.92rem",
            boxShadow: "0 12px 32px -10px rgba(0, 240, 255, 0.35)",
          },
          success: { iconTheme: { primary: "#00F0FF", secondary: "#050A18" } },
          error: { iconTheme: { primary: "#F87171", secondary: "#050A18" } },
        }}
      />
    </AuthProvider>
  );
}

export default App;

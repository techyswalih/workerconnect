import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import { AuthProvider } from "./context/AuthContext";
import { RegionProvider } from "./context/RegionContext";
import ProtectedRoute from "./components/ProtectedRoute";
import ErrorBoundary from "./components/ErrorBoundary";
import ChatWidget from "./components/chat/ChatWidget";
import PageTransition from "./components/PageTransition";
import ScrollProgress from "./components/ScrollProgress";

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
            borderRadius: "4px",
            border: "1px solid #d4af37",
            background: "#1a1608",
            color: "#f0d070",
            fontWeight: 500,
            fontSize: "0.92rem",
          },
          success: { iconTheme: { primary: "#d4af37", secondary: "#0a0a0a" } },
        }}
      />
    </AuthProvider>
  );
}

export default App;

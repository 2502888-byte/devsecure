import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login     from "./pages/Login";
import Register  from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Scan      from "./pages/Scan";
import Report    from "./pages/Report";
import Reports   from "./pages/Reports";
import Settings  from "./pages/Settings";
import Sidebar   from "./components/Sidebar";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/" replace />;
  return children;
};

const AppLayout = ({ children }) => (
  <div style={{ display: "flex", minHeight: "100vh", background: "#0a0a0f" }}>
    <Sidebar />
    <div style={{ flex: 1, overflow: "auto" }}>
      {children}
    </div>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"         element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={
          <ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>
        }/>
        <Route path="/scan" element={
          <ProtectedRoute><AppLayout><Scan /></AppLayout></ProtectedRoute>
        }/>
        <Route path="/reports" element={
          <ProtectedRoute><AppLayout><Reports /></AppLayout></ProtectedRoute>
        }/>
        <Route path="/report/:id" element={
          <ProtectedRoute><AppLayout><Report /></AppLayout></ProtectedRoute>
        }/>
        <Route path="/settings" element={
          <ProtectedRoute><AppLayout><Settings /></AppLayout></ProtectedRoute>
        }/>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

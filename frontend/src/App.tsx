import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { LanguageProvider } from "./i18n";
import { ThemeProvider } from "./context/ThemeContext";
import { AdvisoryProvider } from "./context/AdvisoryContext";

import AppLayout from "./components/layout/AppLayout";
import ClickSpark from "./components/ClickSpark";

import Welcome from "./pages/welcome/Welcome";
import HomePage from "./pages/welcome/HomePage";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import VerifyEmail from "./pages/auth/VerifyEmail";

import Dashboard from "./pages/dashboard/Dashboard";
import BusinessAnalysis from "./pages/business/BusinessAnalysis";
import FinancialCalculator from "./pages/financial/FinancialCalculator";
import GovernmentSchemes from "./pages/schemes/GovernmentSchemes";
import Opportunities from "./pages/opportunities/Opportunities";
import AIAssistant from "./pages/chat/AIAssistant";
import Reports from "./pages/reports/Reports";

function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <AdvisoryProvider>
          <BrowserRouter>
          <ClickSpark
            sparkColor={["#8FAF91", "#C87952"]}
            sparkSize={10}
            sparkRadius={22}
            sparkCount={6}
            sparkWidth={1.5}
            duration={420}
            easing="ease-out"
            shape="dot"
            randomness={0.2}
            gravity={0}
            spread={360}
            glow={0.22}
            ring={false}
            layer="front"
            disabled={false}
            className="min-h-screen"
            style={{
              minHeight: "100vh",
              height: "auto",
              width: "100%",
            }}
          >
            <Routes>
              {/* HomePage is now the default landing page */}
              <Route path="/" element={<HomePage />} />
              <Route path="/home" element={<Navigate to="/" replace />} />

              {/* Optional 3D paper intro */}
              <Route path="/intro" element={<Welcome />} />

              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/verify-email" element={<VerifyEmail />} />

              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/business-analysis" element={<BusinessAnalysis />} />
                <Route path="/financial-calculator" element={<FinancialCalculator />} />
                <Route path="/schemes" element={<GovernmentSchemes />} />
                <Route path="/opportunities" element={<Opportunities />} />
                <Route path="/assistant" element={<AIAssistant />} />
                <Route path="/reports" element={<Reports />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ClickSpark>
          </BrowserRouter>
        </AdvisoryProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}

export default App;

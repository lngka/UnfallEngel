import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import LoginForm from "@/components/auth/forms/login-form";
import RegisterForm from "@/components/auth/forms/register-form";
import ForgotPasswordForm from "@/components/auth/forms/forgot-password-form";

// Enum for form types
enum AuthFormType {
  LOGIN = "login",
  REGISTER = "register",
  FORGOT_PASSWORD = "forgot-password",
}

export default function AuthPage() {
  const [activeForm, setActiveForm] = useState<AuthFormType>(AuthFormType.LOGIN);
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect to dashboard if user is already logged in
  useEffect(() => {
    if (user) {
      setLocation("/dashboard");
    }
  }, [user, setLocation]);

  // Handle form switching
  const switchToLogin = () => setActiveForm(AuthFormType.LOGIN);
  const switchToRegister = () => setActiveForm(AuthFormType.REGISTER);
  const switchToForgotPassword = () => setActiveForm(AuthFormType.FORGOT_PASSWORD);

  // Render the appropriate form
  const renderForm = () => {
    switch (activeForm) {
      case AuthFormType.LOGIN:
        return (
          <LoginForm
            onForgotPassword={switchToForgotPassword}
            onSwitchToRegister={switchToRegister}
          />
        );
      case AuthFormType.REGISTER:
        return <RegisterForm onSwitchToLogin={switchToLogin} />;
      case AuthFormType.FORGOT_PASSWORD:
        return <ForgotPasswordForm onBack={switchToLogin} />;
      default:
        return <LoginForm
          onForgotPassword={switchToForgotPassword}
          onSwitchToRegister={switchToRegister}
        />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Left column - Form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-md">
          {renderForm()}
        </div>
      </div>

      {/* Right column - Hero section */}
      <div className="hidden md:flex flex-1 bg-gradient-to-br from-primary to-primary-dark text-white p-10">
        <div className="flex flex-col justify-center max-w-xl">
          <h1 className="text-4xl font-bold mb-6">UnfallRescue Portal</h1>
          <p className="text-xl mb-8">
            Willkommen bei UnfallRescue - Ihrem vertrauenswürdigen Partner für die
            effiziente Abwicklung von Verkehrsunfällen und Schadensansprüchen.
          </p>
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="flex-shrink-0 h-6 w-6 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-3">
                <span className="text-sm">✓</span>
              </div>
              <p>Schnelle und transparente Schadensabwicklung</p>
            </div>
            <div className="flex items-start">
              <div className="flex-shrink-0 h-6 w-6 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-3">
                <span className="text-sm">✓</span>
              </div>
              <p>Direkter Zugang zu Fachanwälten für Verkehrsrecht</p>
            </div>
            <div className="flex items-start">
              <div className="flex-shrink-0 h-6 w-6 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-3">
                <span className="text-sm">✓</span>
              </div>
              <p>Echtzeit-Updates zum Status Ihres Falls</p>
            </div>
            <div className="flex items-start">
              <div className="flex-shrink-0 h-6 w-6 bg-white bg-opacity-20 rounded-full flex items-center justify-center mr-3">
                <span className="text-sm">✓</span>
              </div>
              <p>KI-gestützte Schadensanalyse und Bewertung</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
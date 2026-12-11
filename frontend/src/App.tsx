import { useState } from "react";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Tasks from "./pages/Tasks";

type Screen = "login" | "register";

function AppRoutes() {
  const { token } = useAuth();
  const [screen, setScreen] = useState<Screen>("login");

  if (token) {
    return <Tasks />;
  }

  if (screen === "register") {
    return (
      <Register
        onLogin={() => setScreen("login")}
        onSuccess={() => setScreen("login")}
      />
    );
  }

  return (
    <Login
      onRegister={() => setScreen("register")}
      onSuccess={() => setScreen("login")}
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

import { useState } from "react";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";

type Screen = "login" | "register";

function ConnectedArea() {
  const { user, logout } = useAuth();

  return (
    <main className="app-shell">
      <header className="app-header">
        <strong>cenario-3-nexus</strong>
        <div>
          <span>{user?.name || user?.email}</span>
          <button className="button button--secondary" onClick={logout}>
            Sair
          </button>
        </div>
      </header>
      <section className="app-content card">
        <h1>Área conectada</h1>
        <p>Você entrou na aplicação com sucesso.</p>
      </section>
    </main>
  );
}

function AppRoutes() {
  const { token } = useAuth();
  const [screen, setScreen] = useState<Screen>("login");

  if (token) {
    return <ConnectedArea />;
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

import { useState, type FormEvent } from "react";
import { useAuth } from "../auth/AuthContext";
import { ApiError } from "../services/api";

interface LoginProps {
  onRegister: () => void;
  onSuccess: () => void;
}

export default function Login({ onRegister, onSuccess }: LoginProps) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!email.trim()) {
      nextErrors.email = "Informe o e-mail";
    }
    if (!password) {
      nextErrors.password = "Informe a senha";
    }

    setErrors(nextErrors);
    setMessage("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      await login({ email, password });
      onSuccess();
    } catch (error) {
      setMessage(
        error instanceof ApiError
          ? error.message
          : "Não foi possível entrar. Tente novamente.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card card">
        <div>
          <p className="eyebrow">cenario-3-nexus</p>
          <h1>Entrar na sua conta</h1>
        </div>

        {message && (
          <div className="alert alert--error" role="alert">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="login-email">E-mail</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "login-email-error" : undefined}
              onChange={(event) => setEmail(event.target.value)}
            />
            {errors.email && (
              <span id="login-email-error" className="field-error">
                {errors.email}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="login-password">Senha</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "login-password-error" : undefined
              }
              onChange={(event) => setPassword(event.target.value)}
            />
            {errors.password && (
              <span id="login-password-error" className="field-error">
                {errors.password}
              </span>
            )}
          </div>

          <button className="button button--primary" disabled={loading}>
            {loading ? "Entrando…" : "Entrar"}
          </button>
        </form>

        <p>
          Ainda não tem conta?{" "}
          <button className="link-button" type="button" onClick={onRegister}>
            Criar conta
          </button>
        </p>
      </section>
    </main>
  );
}

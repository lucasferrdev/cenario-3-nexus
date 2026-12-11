import { useState, type FormEvent } from "react";
import { useAuth } from "../auth/AuthContext";
import { ApiError } from "../services/api";

interface RegisterProps {
  onLogin: () => void;
  onSuccess: () => void;
}

export default function Register({ onLogin, onSuccess }: RegisterProps) {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!name.trim()) {
      nextErrors.name = "Informe o nome";
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Informe um e-mail válido";
    }
    if (password.length < 6) {
      nextErrors.password = "A senha deve ter pelo menos 6 caracteres";
    }

    setErrors(nextErrors);
    setMessage("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setLoading(true);

    try {
      await register({ name, email, password });
      onSuccess();
    } catch (error) {
      setMessage(
        error instanceof ApiError
          ? error.message
          : "Não foi possível criar a conta. Tente novamente.",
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
          <h1>Criar conta</h1>
        </div>

        {message && (
          <div className="alert alert--error" role="alert">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="register-name">Nome</label>
            <input
              id="register-name"
              autoComplete="name"
              value={name}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={
                errors.name ? "register-name-error" : undefined
              }
              onChange={(event) => setName(event.target.value)}
            />
            {errors.name && (
              <span id="register-name-error" className="field-error">
                {errors.name}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="register-email">E-mail</label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              value={email}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={
                errors.email ? "register-email-error" : undefined
              }
              onChange={(event) => setEmail(event.target.value)}
            />
            {errors.email && (
              <span id="register-email-error" className="field-error">
                {errors.email}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="register-password">Senha</label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              value={password}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                errors.password ? "register-password-error" : undefined
              }
              onChange={(event) => setPassword(event.target.value)}
            />
            {errors.password && (
              <span id="register-password-error" className="field-error">
                {errors.password}
              </span>
            )}
          </div>

          <button className="button button--primary" disabled={loading}>
            {loading ? "Criando conta…" : "Criar conta"}
          </button>
        </form>

        <p>
          Já tem conta?{" "}
          <button className="link-button" type="button" onClick={onLogin}>
            Entrar
          </button>
        </p>
      </section>
    </main>
  );
}

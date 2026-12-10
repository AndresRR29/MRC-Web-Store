import { useState, type FormEvent } from "react";
import { changePassword, requestPasswordReset } from "./data";

export default function PasswordRecovery({ updating, expired }: {
  updating: boolean;
  expired: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState(expired
    ? "El enlace venció o ya se usó. Solicita otro correo y abre el enlace más reciente."
    : "");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      if (updating) {
        const password = String(fields.get("password"));
        if (password !== fields.get("repeat")) {
          setMessage("Las contraseñas no coinciden.");
          return;
        }
        await changePassword(password);
      } else {
        await requestPasswordReset(String(fields.get("email")));
      }
      setDone(true);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="admin-shell">
      <form className="admin-panel admin-form admin-login" onSubmit={submit}>
        <h1>{updating ? "Nueva contraseña" : "Recuperar acceso"}</h1>
        {done ? (
          <p role="status">{updating
            ? "Guardamos tu nueva contraseña. Ya puedes entrar a administración."
            : "Si el correo está registrado, recibirás un enlace para cambiar tu contraseña. Revisa también el correo no deseado."}</p>
        ) : (
          <>
            {updating ? (
              <>
                <label className="admin-field">Nueva contraseña (mínimo 8 caracteres)
                  <input name="password" type="password" autoComplete="new-password" minLength={8} required />
                </label>
                <label className="admin-field">Confirma la contraseña
                  <input name="repeat" type="password" autoComplete="new-password" minLength={8} required />
                </label>
              </>
            ) : (
              <label className="admin-field">Correo de administración
                <input name="email" type="email" autoComplete="email" required />
              </label>
            )}
            {message && <p className="admin-feedback" role="alert">{message}</p>}
            <button className="admin-button primary" disabled={busy}>
              {busy ? "Procesando…" : updating ? "Guardar contraseña" : "Enviar enlace"}
            </button>
            {updating && <a href="#/recuperar">Solicitar otro enlace</a>}
          </>
        )}
        <a className="text-link" href="#/admin">Ir a administración</a>
      </form>
    </main>
  );
}

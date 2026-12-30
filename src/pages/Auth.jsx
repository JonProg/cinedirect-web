import { useState } from "react";
import { api } from "../api";

export default function Auth({ onLogin }) {
	const [signup, setSignup] = useState(false);
	const [error, setError] = useState("");
	const [busy, setBusy] = useState(false);

	async function submit(e) {
		e.preventDefault();
		setBusy(true); setError("");
		try {
			const body = Object.fromEntries(new FormData(e.target));
			onLogin(await api(`/auth/${signup ? "register" : "login"}`, { method: "POST", body }));
		} catch (err) {
			setError(err.message);
			setBusy(false);
		}
	}
	return (
		<section className="auth">
			<h1>{signup ? "Criar conta" : "Entrar"}</h1>
			<form onSubmit={submit}>
				{signup && <label>Nome<input name="name" required /></label>}
				<label>E-mail<input name="email" type="email" required /></label>
				<label>Senha<input name="password" type="password" required minLength={signup ? 8 : undefined} /></label>
				{error && <p className="error" role="alert">{error}</p>}
				<button className="button" disabled={busy}>{signup ? "Criar conta" : "Entrar"}</button>
				<button type="button" onClick={() => setSignup(!signup)}>{signup ? "Já tenho conta" : "Quero criar uma conta"}</button>
			</form>
		</section>
	);
}

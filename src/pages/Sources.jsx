import { useState } from "react";
import { api } from "../api";
import { useApi } from "../hooks";
import { Status } from "../ui";

const EMPTY = { name: "", movieTemplate: "", tvTemplate: "" };

export default function Sources() {
	const { data, reload, ...status } = useApi("/sources");
	const [form, setForm] = useState(EMPTY);
	const [error, setError] = useState("");
	const field = (key, label, props) => (
		<label>{label}<input value={form[key] || ""} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} /></label>
	);

	async function send(path, method, body, done) {
		setError("");
		try { await api(path, { method, body }); done?.(); reload(); } catch (e) { setError(e.message); }
	}
	function save(e) {
		e.preventDefault();
		const { _id, name, movieTemplate = "", tvTemplate = "" } = form;
		send(_id ? `/sources/${_id}` : "/sources", _id ? "PATCH" : "POST", { name, movieTemplate, tvTemplate }, () => setForm(EMPTY));
	}

	return (
		<section>
			<h1>Minhas fontes</h1>
			<p className="muted">Use {"{slug}"} para o nome, {"{year}"} para o ano e {"{id}"} para o código do TMDB.</p>
			<form onSubmit={save}>
				{field("name", "Nome", { required: true, maxLength: 60 })}
				{field("movieTemplate", "Endereço de filmes", { placeholder: "https://exemplo.com/filme/{slug}-{year}" })}
				{field("tvTemplate", "Endereço de séries", { placeholder: "https://exemplo.com/serie/{slug}" })}
				<div className="actions">
					<button className="button">{form._id ? "Salvar alterações" : "Adicionar fonte"}</button>
					{form._id && <button type="button" onClick={() => setForm(EMPTY)}>Cancelar</button>}
				</div>
			</form>
			<Status {...status} error={error || status.error} />
			<ul className="list">
				{data?.map((s) => (
					<li key={s._id}>
						<b>{s.name}{!s.active && " (pausada)"}</b>
						<div className="actions">
							<button onClick={() => setForm(s)}>Editar</button>
							<button onClick={() => send(`/sources/${s._id}`, "PATCH", { active: !s.active })}>{s.active ? "Pausar" : "Ativar"}</button>
							<button onClick={() => send(`/sources/${s._id}`, "DELETE")}>Excluir</button>
						</div>
					</li>
				))}
			</ul>
		</section>
	);
}

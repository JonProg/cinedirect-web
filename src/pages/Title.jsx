import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { useApi } from "../hooks";
import { Status, img } from "../ui";

function Actions({ item, type }) {
	const favorites = useApi("/favorites");
	const [links, setLinks] = useState();
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const title = item.title || item.name;
	const saved = favorites.data?.some((f) => f.tmdbId === item.id && f.type === type);

	async function run(task) {
		setBusy(true); setError("");
		try { await task(); } catch (e) { setError(e.message); }
		setBusy(false);
	}
	const toggle = () => run(async () => {
		if (saved) await api(`/favorites/${type}/${item.id}`, { method: "DELETE" });
		else await api("/favorites", { method: "POST", body: { tmdbId: item.id, type, title, posterPath: item.poster_path } });
		favorites.reload();
	});
	const search = () => run(async () => {
		const year = (item.release_date || item.first_air_date || "").slice(0, 4);
		setLinks(await api("/valid-links", { method: "POST", body: { movieTitle: title, type, year, tmdbId: item.id } }));
	});

	return (
		<>
			<div className="actions">
				<button className="button" disabled={busy} onClick={search}>Procurar links</button>
				<button disabled={busy || !favorites.data} onClick={toggle}>{saved ? "Remover dos favoritos" : "Salvar nos favoritos"}</button>
			</div>
			<Status loading={busy} error={error || favorites.error} />
			{links && (Object.keys(links).length
				? <ul>{Object.entries(links).map(([name, { url, verified }]) => (
					<li key={name}>
						<a href={url} target="_blank" rel="noopener noreferrer">Abrir em {name}</a>
						{!verified && <span className="muted"> (não verificado)</span>}
					</li>
				))}</ul>
				: <p>Nenhum link respondeu. <Link to="/fontes">Revise suas fontes</Link>.</p>)}
		</>
	);
}

export default function Title({ user }) {
	const { type, id } = useParams();
	const { data: item, ...status } = useApi(`/movie/${type}/${id}`);
	if (!item) return <Status {...status} />;
	return (
		<article className="detail" key={`${type}${id}`} style={item.backdrop_path && { "--backdrop": `url(${img(item.backdrop_path, "w1280")})` }}>
			{item.poster_path && <img src={img(item.poster_path, "w500")} alt={`Pôster de ${item.title || item.name}`} />}
			<div>
				<h1>{item.title || item.name}</h1>
				<p className="muted">{(item.release_date || item.first_air_date || "").slice(0, 4)} {item.genres?.map((g) => g.name).join(", ")}</p>
				{item.directors?.length > 0 && (
					<p>
						<b>{type === "tv" ? "Criação: " : "Direção: "}</b>
						{item.directors.map((d, i) => (
							<span key={d.id}>{i > 0 && ", "}<Link to={`/diretor/${d.id}`}>{d.name}</Link></span>
						))}
					</p>
				)}
				<p>{item.overview || "Sem sinopse em português."}</p>
				{user ? <Actions item={item} type={type} /> : <p><Link to="/entrar">Entre</Link> para salvar e procurar links.</p>}
			</div>
		</article>
	);
}

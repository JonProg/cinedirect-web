import { Link } from "react-router-dom";

export const img = (path, size = "w342") => `https://image.tmdb.org/t/p/${size}${path}`;

export function Status({ loading, error }) {
	if (error) return <p className="error" role="alert">{error}</p>;
	return loading ? <p className="muted">Carregando…</p> : null;
}

export function Card({ item, type }) {
	const kind = item.media_type || item.type || type || "movie";
	const id = item.tmdbId || item.id;
	const title = item.title || item.name;
	const poster = item.poster_path || item.posterPath;
	return (
		<Link className="card" to={`/titulo/${kind}/${id}`}>
			{poster ? <img src={img(poster)} alt="" loading="lazy" /> : <div className="noposter" />}
			<span>{title}</span>
		</Link>
	);
}

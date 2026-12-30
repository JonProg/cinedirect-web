import { useSearchParams } from "react-router-dom";
import { useApi } from "../hooks";
import { Card, Status } from "../ui";

const GENRES = { 28: "Ação", 35: "Comédia", 18: "Drama", 27: "Terror", 16: "Animação", 878: "Ficção científica" };

function Results({ params, setParams }) {
	const page = Number(params.get("page")) || 1;
	const { data, ...status } = useApi(`/movies?${params}`);
	const go = (p) => { const next = new URLSearchParams(params); next.set("page", p); setParams(next); };
	const items = data?.results.filter((i) => i.media_type !== "person") ?? [];
	return (
		<>
			<Status {...status} />
			{data && !items.length && <p>Nada encontrado. Tente outro nome.</p>}
			<div className="grid">{items.map((i) => <Card key={`${i.media_type}${i.id}`} item={i} />)}</div>
			{data?.total_pages > 1 && (
				<p className="actions">
					<button disabled={page <= 1} onClick={() => go(page - 1)}>Anterior</button>
					<span>Página {page}</span>
					<button disabled={page >= Math.min(data.total_pages, 500)} onClick={() => go(page + 1)}>Próxima</button>
				</p>
			)}
		</>
	);
}

export default function Search() {
	const [params, setParams] = useSearchParams();
	return (
		<section>
			<h1>Explorar</h1>
			<div className="actions">
				{Object.entries(GENRES).map(([id, name]) => (
					<button key={id} aria-pressed={params.get("genre") === id} onClick={() => setParams({ genre: id })}>{name}</button>
				))}
			</div>
			{params.get("query") || params.get("genre")
				? <Results params={params} setParams={setParams} />
				: <p className="muted">Busque pelo nome no topo ou escolha um gênero.</p>}
		</section>
	);
}

import { Link } from "react-router-dom";
import { useApi } from "../hooks";
import { Card, Status, img } from "../ui";

function Row({ title, path, type, ranked }) {
	const { data, ...status } = useApi(path);
	return (
		<section>
			<h2>{title}</h2>
			<Status {...status} />
			<div className={ranked ? "row ranked" : "row"}>{data?.results.slice(0, ranked ? 10 : 20).map((i) => <Card key={i.id} item={i} type={type} />)}</div>
		</section>
	);
}

export default function Home() {
	const { data } = useApi("/trending");
	const hero = data?.results[0];
	return (
		<>
			{hero && (
				<div className="hero" style={{ backgroundImage: `url(${img(hero.backdrop_path, "w1280")})` }}>
					<div>
						<h1>{hero.title}</h1>
						<p>{hero.overview}</p>
						<Link className="button" to={`/titulo/movie/${hero.id}`}>Ver filme</Link>
					</div>
				</div>
			)}
			<Row title="Em alta na semana" path="/trending" ranked />
			<Row title="Séries populares" path="/series/popular" type="tv" />
			<Row title="Mais bem avaliados" path="/top" />
			<Row title="Próximas estreias" path="/releases" />
		</>
	);
}

import { useParams } from "react-router-dom";
import { useApi } from "../hooks";
import { Card, Status } from "../ui";

export default function Director() {
	const { id } = useParams();
	const { data, ...status } = useApi(`/directors/${id}`);
	if (!data) return <Status {...status} />;
	return (
		<section>
			<h1>{data.name}</h1>
			{!data.movies.length && <p>Nenhum filme dirigido encontrado.</p>}
			<div className="grid">{data.movies.map((m) => <Card key={m.id} item={m} />)}</div>
		</section>
	);
}

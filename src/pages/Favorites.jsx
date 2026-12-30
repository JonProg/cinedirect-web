import { useApi } from "../hooks";
import { Card, Status } from "../ui";

export default function Favorites() {
	const { data, ...status } = useApi("/favorites");
	return (
		<section>
			<h1>Favoritos</h1>
			<Status {...status} />
			{data?.length === 0 && <p>Você ainda não salvou nada. Abra um título e salve nos favoritos.</p>}
			<div className="grid">{data?.map((f) => <Card key={f._id} item={f} />)}</div>
		</section>
	);
}

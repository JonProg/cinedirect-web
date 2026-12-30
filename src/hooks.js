import { useEffect, useState } from "react";
import { api } from "./api";

export function useApi(path) {
	const [state, setState] = useState({ loading: true });
	const [version, setVersion] = useState(0);
	useEffect(() => {
		let alive = true;
		setState((s) => (s.path === path ? s : { loading: true }));
		api(path)
			.then((data) => alive && setState({ path, data }))
			.catch((e) => alive && setState({ path, error: e.message }));
		return () => { alive = false; };
	}, [path, version]);
	return { ...state, reload: () => setVersion((v) => v + 1) };
}

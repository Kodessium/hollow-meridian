const map = new Map();
export const bus = { on(e, f) { (map.get(e) ?? map.set(e, new Set()).get(e)).add(f); return () => map.get(e).delete(f); }, emit(e, d) { map.get(e)?.forEach(f => f(d)); } };

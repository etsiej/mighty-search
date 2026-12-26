// Filtering the Deals view. A row of data/deals.json is
//   [id, rrp, promo, pct, kind, department, brand]
// department and brand may be null, and are missing from files written before they were recorded.

const DEPARTMENT = 5, BRAND = 6;

/** Whether this file can be filtered by department and brand at all. */
export const hasDealFacets = (deals) => deals.some((d) => d[DEPARTMENT] || d[BRAND]);

/** `state` is the search state: category holds the department, brands the chosen brands. */
export function filterDeals(deals, { category = null, brands = [], best = false } = {}) {
    const facets = hasDealFacets(deals); // without them, ignore those filters rather than show nothing
    return deals.filter((d) => (!best || d[4] === 'best')
        && (!facets || !category || d[DEPARTMENT] === category)
        && (!facets || !brands.length || brands.includes(d[BRAND])));
}

function tally(rows, column, selected) {
    const counts = new Map(selected.map((name) => [name, 0])); // a chosen value stays listed at zero
    for (const row of rows) {
        if (row[column]) counts.set(row[column], (counts.get(row[column]) || 0) + 1);
    }
    return [...counts].sort(([a], [b]) => a.localeCompare(b, 'en-NZ'));
}

/** Dropdown choices as [name, count]. Each list honours the other filters but not its own. */
export function dealOptions(deals, state) {
    return {
        departments: tally(filterDeals(deals, { ...state, category: null }), DEPARTMENT, state.category ? [state.category] : []),
        brands: tally(filterDeals(deals, { ...state, brands: [] }), BRAND, state.brands || []),
    };
}

/** Append refresh + optional highlight params when returning to a list after create/save. */
export function withListRefreshSearch(
  search: string,
  options?: { highlightedId?: string | number }
): string {
  const raw = search.startsWith('?') ? search.slice(1) : search;
  const params = new URLSearchParams(raw);
  if (options?.highlightedId != null) {
    params.set('highlightedId', String(options.highlightedId));
  }
  params.set('r', String(Date.now()));
  params.set('page', '1');
  const qs = params.toString();
  return qs ? `?${qs}` : `?r=${Date.now()}&page=1`;
}

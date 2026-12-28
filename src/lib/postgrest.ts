/**
 * What somebody typed, as an `ilike` pattern that is safe inside a PostgREST
 * `or()` filter.
 *
 * Two languages have to be escaped, in this order. LIKE first: `%`, `_` and `\`
 * are its wildcards, and `_` turns up in half of what is searched for here
 * (`update_every`, `my_user`). Then PostgREST: a comma, a dot or a bracket is
 * the filter's own syntax unless the value is wrapped in double quotes, so
 * searching for "fork(), exec()" used to come back as an error, not a result.
 */
export function ilikePattern(term: string, { prefix = false } = {}): string {
  const literal = term.replace(/[\\%_]/g, "\\$&");
  const pattern = prefix ? `${literal}%` : `%${literal}%`;
  return `"${pattern.replace(/[\\"]/g, "\\$&")}"`;
}

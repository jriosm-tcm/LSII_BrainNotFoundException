export const catalogPath = (query: string) => (query ? '/?' + new URLSearchParams({ q: query }).toString() : '/');

export const toIso = (time?: number | null) => (time ? new Date(time).toISOString() : null);
export const toTime = (iso: string | null) => (iso ? Date.parse(iso) : null);

const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const day = (iso: string) => DAY.format(new Date(iso));
export const isoDay = (iso: string) => new Date(iso).toISOString().slice(0, 10);
/** "24 Dec": where the year goes without saying */
export const shortDay = (iso: string) => day(iso).replace(/ \d{4}$/, "");

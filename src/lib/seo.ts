// Page title with the brand suffix only when it still fits in 60 characters.
export const brandTitle = (t: string) => (`${t} · Paul Rork`.length <= 60 ? `${t} · Paul Rork` : t);

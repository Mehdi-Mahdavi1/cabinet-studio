const fa = new Intl.NumberFormat('fa-IR');
export const toFa = (n: number) => fa.format(n);

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date(iso));

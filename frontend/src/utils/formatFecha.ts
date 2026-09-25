// Las fechas se guardan en formato ISO (yyyy-mm-dd, lo que produce un
// <input type="date">) y se formatean para mostrarse con la voz de marca.

export function formatFechaEvento(iso: string): string {
  if (!iso) return '';
  const [anio, mes, dia] = iso.split('-');
  if (!anio || !mes || !dia) return iso;
  return `${dia} · ${mes} · ${anio}`;
}

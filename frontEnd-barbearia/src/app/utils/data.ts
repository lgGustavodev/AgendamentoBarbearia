function doisDigitos(n: number): string {
  return String(n).padStart(2, '0');
}

export function paraIso(data: Date): string {
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;
}

export function hojeIso(): string {
  return paraIso(new Date());
}

export function somarDias(dias: number): string {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  return paraIso(data);
}

export function formatarDataBr(iso: string): string {
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}
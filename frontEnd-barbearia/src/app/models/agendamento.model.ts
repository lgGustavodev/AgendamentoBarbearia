export type StatusAgendamento = 'AGENDADO' | 'CANCELADO';
export type OrigemAgendamento = 'ONLINE' | 'BALCAO';

export interface Agendamento {
  id: number;
  barbeiroId: number;       
  nomeBarbeiro: string;
  nomeCliente: string;
  telefoneCliente: string | null;
  dataHora: string;
  status: StatusAgendamento;
  origem: OrigemAgendamento;
}

export interface NovoAgendamento {
  barbeiroId: number;
  nomeCliente: string;
  telefoneCliente?: string;
  dataHora: string;
}
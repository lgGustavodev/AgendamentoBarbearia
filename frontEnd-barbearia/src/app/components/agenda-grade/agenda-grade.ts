import { Component, computed, input, output, signal } from '@angular/core';
import { deMinutos, paraMinutos } from '../../utils/hora';
import { Grade } from '../../models/grade.model';
import { Agendamento } from '../../models/agendamento.model';
import { formatarTelefone } from '../../utils/telefone';
import { Barbeiro } from '../../models/barbeiro.model';
import { hojeIso } from '../../utils/data';

type EstadoHorario = 'passado' | 'agora' | 'futuro';

interface LinhaGrade {
  chave: string;
  intervalo: boolean;
  horario: string;
  inicio: string;
  fim: string;
}

export interface RemarcacaoSolicitada {
  agendamento: Agendamento;
  novoHorario: string;
}

@Component({
  imports: [],
  selector: 'app-agenda-grade',
  styleUrl: './agenda-grade.scss',
  templateUrl: './agenda-grade.html',
})

export class AgendaGrade {
  readonly grade = input<Grade | null>(null);
  readonly agenda = input.required<Agendamento[]>();
  readonly barbeiros = input.required<Barbeiro[]>();
  readonly data = input.required<string>();

  readonly cancelamentoSolicitado = output<Agendamento>();
  readonly remarcacaoSolicitada = output<RemarcacaoSolicitada>();

  readonly formatarTelefone = formatarTelefone;

  readonly arrastando = signal<Agendamento | null>(null);
  readonly movendo = signal<Agendamento | null>(null);
  readonly alvo = signal<string | null>(null);

  private readonly emMovimento = computed(() => this.arrastando() ?? this.movendo());

  readonly agendamentoPorCelula = computed(() => {
    const mapa = new Map<string, Agendamento>();
    for (const agendamento of this.agenda()) {
      mapa.set(this.chave(agendamento.barbeiroId, agendamento.dataHora.slice(11)), agendamento);
    }
    return mapa;
  });

  readonly linhas = computed<LinhaGrade[]>(() => {
    const grade = this.grade();
    if (!grade) {
      return [];
    }

    const linhas: LinhaGrade[] = [];
    grade.horarios.forEach((horario, indice) => {
      if (indice > 0) {
        const fimAnterior = paraMinutos(grade.horarios[indice - 1]) + grade.duracaoMinutos;
        const inicioAtual = paraMinutos(horario);
        if (inicioAtual > fimAnterior) {
          linhas.push({
            chave: `intervalo-${indice}`,
            intervalo: true,
            horario: '',
            inicio: deMinutos(fimAnterior),
            fim: deMinutos(inicioAtual),
          });
        }
      }
      linhas.push({ chave: horario, intervalo: false, horario, inicio: '', fim: '' });
    });
    return linhas;
  });

  chave(barbeiroId: number, horario: string): string {
    return `${barbeiroId}|${horario.slice(0, 5)}`;
  }

  celula(barbeiroId: number, horario: string): Agendamento | undefined {
    return this.agendamentoPorCelula().get(`${barbeiroId}|${horario.slice(0, 5)}`);
  }

  estadoDoHorario(horario: string): EstadoHorario {
    const hoje = hojeIso();
    if (this.data() !== hoje) {
      return this.data() < hoje ? 'passado' : 'futuro';
    }

    const agora = new Date();
    const minutosAgora = agora.getHours() * 60 + agora.getMinutes();
    const inicio = paraMinutos(horario);
    const duracao = this.grade()?.duracaoMinutos ?? 40;

    if (minutosAgora >= inicio + duracao) {
      return 'passado';
    }
    return minutosAgora >= inicio ? 'agora' : 'futuro';
  }

  formatarHora(horario: string): string {
    return horario.slice(0, 5);
  }

  // ---------- Quando um horário pode receber o cartão ----------

  podeReceber(barbeiroId: number, horario: string): boolean {
    const movimento = this.emMovimento();
    return (
      movimento !== null &&
      movimento.barbeiroId === barbeiroId &&
      !this.celula(barbeiroId, horario) &&
      this.estadoDoHorario(horario) !== 'passado'
    );
  }

  // ---------- Arrastar (mouse) ----------

  aoIniciarArraste(evento: DragEvent, agendamento: Agendamento): void {
    this.movendo.set(null);
    this.arrastando.set(agendamento);

    if (evento.dataTransfer) {
      evento.dataTransfer.setData('text/plain', String(agendamento.id));
      evento.dataTransfer.effectAllowed = 'move';
    }
  }

  aoFinalizarArraste(): void {
    this.arrastando.set(null);
    this.alvo.set(null);
  }

  aoPassarSobre(evento: DragEvent, barbeiroId: number, horario: string): void {
    if (!this.podeReceber(barbeiroId, horario)) {
      return;
    }
    evento.preventDefault();
    if (evento.dataTransfer) {
      evento.dataTransfer.dropEffect = 'move';
    }
    this.alvo.set(this.chave(barbeiroId, horario));
  }

  aoSairDoAlvo(barbeiroId: number, horario: string): void {
    if (this.alvo() === this.chave(barbeiroId, horario)) {
      this.alvo.set(null);
    }
  }

  aoSoltar(evento: DragEvent, barbeiroId: number, horario: string): void {
    evento.preventDefault();

    const agendamento = this.arrastando();
    const valido = this.podeReceber(barbeiroId, horario);
    this.aoFinalizarArraste();

    if (agendamento && valido) {
      this.remarcacaoSolicitada.emit({ agendamento, novoHorario: horario });
    }
  }

  // ---------- Mover por toque (alternativa ao arrastar) ----------

  alternarMovimento(agendamento: Agendamento): void {
    this.movendo.set(this.movendo()?.id === agendamento.id ? null : agendamento);
  }

  cancelarMovimento(): void {
    this.movendo.set(null);
  }

  moverPara(barbeiroId: number, horario: string): void {
    const agendamento = this.movendo();
    if (agendamento && this.podeReceber(barbeiroId, horario)) {
      this.movendo.set(null);
      this.remarcacaoSolicitada.emit({ agendamento, novoHorario: horario });
    }
  }
}

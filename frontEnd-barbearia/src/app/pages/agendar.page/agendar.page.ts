import { Component, inject, OnInit, signal } from '@angular/core';
import { BarbeiroService } from '../../services/barbeiro.service';
import { AgendamentoService } from '../../services/agendamento.service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BARBEARIA } from '../../config/barbearia.config';
import { formatarDataBr, hojeIso, somarDias } from '../../utils/data';
import { Barbeiro } from '../../models/barbeiro.model';
import { Agendamento } from '../../models/agendamento.model';
import { mensagemErro } from '../../utils/mensagem-erro';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-agendar',
  styleUrl: './agendar.page.scss',
  templateUrl: './agendar.page.html',
})
export class AgendarPage implements OnInit {
  private readonly barbeiroService = inject(BarbeiroService);
  private readonly agendamentoService = inject(AgendamentoService);
  private readonly fb = inject(FormBuilder);

  readonly barbearia = BARBEARIA;
  readonly hoje = hojeIso();
  readonly limite = somarDias(15);
  readonly formatarDataBr = formatarDataBr;

  readonly barbeiros = signal<Barbeiro[]>([]);
  readonly barbeiroSelecionado = signal<Barbeiro | null>(null);
  readonly data = signal<string>(hojeIso());
  readonly horarios = signal<string[]>([]);
  readonly horariosBuscados = signal(false);
  readonly horarioSelecionado = signal<string | null>(null);
  readonly carregandoHorarios = signal(false);
  readonly enviando = signal(false);
  readonly erro = signal<string | null>(null);
  readonly confirmacao = signal<Agendamento | null>(null);

  readonly form = this.fb.nonNullable.group({
    nomeCliente: ['', [Validators.required, Validators.maxLength(100)]],
    telefoneCliente: ['', [Validators.required, Validators.pattern(/^\d{10,11}$/)]],
  });

  ngOnInit(): void {
    this.barbeiroService.listar().subscribe({
      next: (lista) => this.barbeiros.set(lista),
      error: (e) => this.erro.set(mensagemErro(e)),
    });
  }

  selecionarBarbeiro(barbeiro: Barbeiro): void {
    console.log('[agendar] barbeiro selecionado:', barbeiro); // LOG
    this.erro.set(null);
    this.barbeiroSelecionado.set(barbeiro);
    this.carregarHorarios(); // CORRIGIDO
  }

  aoMudarData(evento: Event): void {
    const valor = (evento.target as HTMLInputElement).value;
    console.log('[agendar] data escolhida:', valor); // LOG
    if (!valor) {
      return;
    }
    this.erro.set(null);
    this.data.set(valor);
    this.carregarHorarios(); // CORRIGIDO
  }

  somenteNumeros(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const limpo = campo.value.replace(/\D/g, '').slice(0, 11);
    campo.value = limpo;
    this.form.controls.telefoneCliente.setValue(limpo);
  }

  confirmar(): void {
    const barbeiro = this.barbeiroSelecionado();
    const horario = this.horarioSelecionado();

    if (this.form.invalid || !barbeiro || !horario) {
      this.form.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    this.erro.set(null);
    const { nomeCliente, telefoneCliente } = this.form.getRawValue();

    this.agendamentoService
      .agendar({
        barbeiroId: barbeiro.id,
        nomeCliente: nomeCliente.trim(),
        telefoneCliente,
        dataHora: `${this.data()}T${horario}`,
      })
      .subscribe({
        next: (agendamento) => {
          console.log('[agendar] agendamento criado:', agendamento); // LOG
          this.confirmacao.set(agendamento);
          this.enviando.set(false);
        },
        error: (e) => {
          console.error('[agendar] erro ao agendar:', e); // LOG
          this.erro.set(mensagemErro(e));
          this.enviando.set(false);
          this.carregarHorarios(); // CORRIGIDO
        },
      });
  }

  novoAgendamento(): void {
    this.confirmacao.set(null);
    this.barbeiroSelecionado.set(null);
    this.horarios.set([]);
    this.horariosBuscados.set(false);
    this.horarioSelecionado.set(null);
    this.data.set(hojeIso());
    this.form.reset();
  }

  formatarHora(horario: string): string {
    return horario.slice(0, 5);
  }

  formatarData(dataHora: string): string {
    return formatarDataBr(dataHora.slice(0, 10));
  }

  private carregarHorarios(): void {
    const barbeiro = this.barbeiroSelecionado();

    if (!barbeiro) {
      console.log('[agendar] carregarHorarios: nenhum barbeiro selecionado'); // LOG
      return;
    }

    console.log('[agendar] buscando horários -> barbeiroId:', barbeiro.id, 'data:', this.data()); // LOG

    this.horarioSelecionado.set(null);
    this.horarios.set([]);
    this.horariosBuscados.set(false);
    this.carregandoHorarios.set(true);

    this.barbeiroService.horariosLivres(barbeiro.id, this.data()).subscribe({
      next: (lista) => {
        console.log('[agendar] horários recebidos:', lista); // LOG
        this.horarios.set(lista);
        this.horariosBuscados.set(true);
        this.carregandoHorarios.set(false);
      },
      error: (e) => {
        console.error('[agendar] erro ao buscar horários:', e); // LOG
        this.erro.set(mensagemErro(e));
        this.carregandoHorarios.set(false);
      },
    });
  }
}

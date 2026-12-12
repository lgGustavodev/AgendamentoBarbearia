import {
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { interval } from 'rxjs';
import { BARBEARIA } from '../../config/barbearia.config';
import { Agendamento } from '../../models/agendamento.model';
import { Barbeiro } from '../../models/barbeiro.model';
import { Grade } from '../../models/grade.model';
import { AdminAgendamentoService } from '../../services/admin-agendamento.service';
import { BarbeiroService } from '../../services/barbeiro.service';
import { formatarDataBr, hojeIso, somarDias } from '../../utils/data';
import { paraMinutos } from '../../utils/hora';
import { mensagemErro } from '../../utils/mensagem-erro';
import { formatarTelefone } from '../../utils/telefone';
import { AgendaGrade, RemarcacaoSolicitada } from '../../components/agenda-grade/agenda-grade';
import { AuthService } from '../../services/auth.service';

const INTERVALO_SEGUNDOS = 15;

type ModoExibicao = 'agendamentos' | 'horarios';

interface RemarcacaoPendente {
  agendamento: Agendamento;
  novaDataHora: string;
  horaOrigem: string;
  horaDestino: string;
}

@Component({
  imports: [ReactiveFormsModule, RouterLink, AgendaGrade],
  selector: 'app-painel',
  styleUrl: './painel.page.scss',
  templateUrl: './painel.page.html',
})
export class PainelPage implements OnInit {
  private readonly barbeiroService = inject(BarbeiroService);
  private readonly adminService = inject(AdminAgendamentoService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  @ViewChild('dialogoCancelamento')private dialogo?: ElementRef<HTMLDialogElement>;

  @ViewChild('dialogoRemarcacao')private dialogoRemarcacao?: ElementRef<HTMLDialogElement>;

  readonly remarcacaoPendente = signal<RemarcacaoPendente | null>(null);
  readonly remarcando = signal(false);

  readonly barbearia = BARBEARIA;
  readonly limite = somarDias(15);
  readonly segundosAtualizacao = INTERVALO_SEGUNDOS;
  readonly formatarDataBr = formatarDataBr;
  readonly formatarTelefone = formatarTelefone;

  readonly barbeiros = signal<Barbeiro[]>([]);
  readonly barbeiroSelecionado = signal<Barbeiro | null>(null);
  readonly data = signal<string>(hojeIso());

  readonly horarios = signal<string[]>([]);
  readonly horariosBuscados = signal(false);
  readonly buscandoHorarios = signal(false);
  readonly horarioSelecionado = signal<string | null>(null);

  readonly agenda = signal<Agendamento[]>([]);
  readonly agendaBuscada = signal(false);
  readonly buscandoAgenda = signal(false);
  readonly filtroBarbeiroId = signal<number | null>(null);
  readonly ultimaAtualizacao = signal<string | null>(null);

  readonly modo = signal<ModoExibicao>('agendamentos');
  readonly grade = signal<Grade | null>(null);

  readonly agendaFiltrada = computed(() => {
    const barbeiroId = this.filtroBarbeiroId();
    const lista = this.agenda();
    return barbeiroId === null ? lista : lista.filter((a) => a.barbeiroId === barbeiroId);
  });

  readonly barbeirosVisiveis = computed(() => {
    const barbeiroId = this.filtroBarbeiroId();
    const todos = this.barbeiros();
    return barbeiroId === null ? todos : todos.filter((b) => b.id === barbeiroId);
  });

  readonly agendamentoParaCancelar = signal<Agendamento | null>(null);
  readonly cancelando = signal(false);

  readonly enviando = signal(false);
  readonly erro = signal<string | null>(null);
  readonly sucesso = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    nomeCliente: ['', [Validators.required, Validators.maxLength(100)]],
    telefoneCliente: ['', [Validators.pattern(/^(\d{10,11})?$/)]],
  });

  ngOnInit(): void {
    this.barbeiroService.listar().subscribe({
      next: (lista) => this.barbeiros.set(lista),
      error: (e) => this.erro.set(mensagemErro(e)),
    });
    this.adminService.grade().subscribe({
      next: (grade) => this.grade.set(grade),
      error: (e) => this.erro.set(mensagemErro(e)),
    });
    this.carregarAgenda();
    this.iniciarAtualizacaoAutomatica();
  }

  @HostListener('document:visibilitychange')
  aoMudarVisibilidade(): void {
    if (!document.hidden) {
      this.atualizarSilenciosamente();
    }
  }

  sair(): void {
  this.auth.sair();
  this.router.navigate(['/login']);
}

  selecionarBarbeiro(barbeiro: Barbeiro): void {
    this.limparMensagens();
    this.barbeiroSelecionado.set(barbeiro);
    this.carregarHorarios();
  }

  filtrarAgenda(barbeiroId: number | null): void {
    this.filtroBarbeiroId.set(barbeiroId);
  }

  mudarModo(modo: ModoExibicao): void {
    this.modo.set(modo);
  }

  aoMudarData(evento: Event): void {
    const valor = (evento.target as HTMLInputElement).value;
    if (!valor) {
      return;
    }
    this.limparMensagens();
    this.data.set(valor);
    this.atualizarTela();
  }

  somenteNumeros(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    const limpo = campo.value.replace(/\D/g, '').slice(0, 11);
    campo.value = limpo;
    this.form.controls.telefoneCliente.setValue(limpo);
  }

  registrar(): void {
    const barbeiro = this.barbeiroSelecionado();
    const horario = this.horarioSelecionado();

    if (this.form.invalid || !barbeiro || !horario) {
      this.form.markAllAsTouched();
      return;
    }

    this.limparMensagens();
    this.enviando.set(true);
    const { nomeCliente, telefoneCliente } = this.form.getRawValue();

    this.adminService
      .criarPresencial({
        barbeiroId: barbeiro.id,
        nomeCliente: nomeCliente.trim(),
        telefoneCliente: telefoneCliente || undefined,
        dataHora: `${this.data()}T${horario}`,
      })
      .subscribe({
        next: (agendamento) => {
          this.enviando.set(false);
          this.mostrarSucesso(
            `Atendimento de ${agendamento.nomeCliente} registrado com ${agendamento.nomeBarbeiro} ` +
              `às ${this.formatarHora(agendamento.dataHora.slice(11))}.`,
          );
          this.form.reset();
          this.atualizarTela();
        },
        error: (e) => {
          this.enviando.set(false);
          this.erro.set(mensagemErro(e));
          this.atualizarTela();
        },
      });
  }

  // ---------- Modal de cancelamento ----------

  abrirCancelamento(agendamento: Agendamento): void {
    this.limparMensagens();

    const dialogo = this.dialogo?.nativeElement;
    if (!dialogo) {
      console.error('[painel] <dialog #dialogoCancelamento> não encontrado no template');
      return;
    }

    this.agendamentoParaCancelar.set(agendamento);
    dialogo.showModal();
  }

  fecharCancelamento(): void {
    if (this.cancelando()) {
      return;
    }
    this.dialogo?.nativeElement.close();
  }

  aoFecharDialogo(): void {
    this.agendamentoParaCancelar.set(null);
  }

  aoCancelarDialogo(evento: Event): void {
    if (this.cancelando()) {
      evento.preventDefault();
    }
  }

  aoClicarNoDialogo(evento: MouseEvent): void {
    if (evento.target === evento.currentTarget) {
      this.fecharCancelamento();
    }
  }

  confirmarCancelamento(): void {
    const agendamento = this.agendamentoParaCancelar();
    if (!agendamento) {
      return;
    }

    const hora = this.formatarHora(agendamento.dataHora.slice(11));
    this.cancelando.set(true);

    this.adminService.cancelar(agendamento.id).subscribe({
      next: () => {
        this.cancelando.set(false);
        this.dialogo?.nativeElement.close();
        this.mostrarSucesso(
          `Agendamento de ${agendamento.nomeCliente} às ${hora} cancelado. O horário já está disponível.`,
        );
        this.atualizarTela();
      },
      error: (e) => {
        this.cancelando.set(false);
        this.dialogo?.nativeElement.close();
        this.erro.set(mensagemErro(e));
        this.atualizarTela();
      },
    });
  }

  // ---------- Modal de remarcação ----------

aoSolicitarRemarcacao(evento: RemarcacaoSolicitada): void {
  this.limparMensagens();

  const dialogo = this.dialogoRemarcacao?.nativeElement;
  if (!dialogo) {
    console.error('[painel] <dialog #dialogoRemarcacao> não encontrado no template');
    return;
  }

  this.remarcacaoPendente.set({
    agendamento: evento.agendamento,
    novaDataHora: `${this.data()}T${evento.novoHorario}`,
    horaOrigem: this.formatarHora(evento.agendamento.dataHora.slice(11)),
    horaDestino: this.formatarHora(evento.novoHorario),
  });
  dialogo.showModal();
}

fecharRemarcacao(): void {
  if (this.remarcando()) {
    return;
  }
  this.dialogoRemarcacao?.nativeElement.close();
}

aoFecharDialogoRemarcacao(): void {
  this.remarcacaoPendente.set(null);
}

aoCancelarDialogoRemarcacao(evento: Event): void {
  if (this.remarcando()) {
    evento.preventDefault();
  }
}

aoClicarNoDialogoRemarcacao(evento: MouseEvent): void {
  if (evento.target === evento.currentTarget) {
    this.fecharRemarcacao();
  }
}

confirmarRemarcacao(): void {
  const pendente = this.remarcacaoPendente();
  if (!pendente) {
    return;
  }

  this.remarcando.set(true);

  this.adminService.remarcar(pendente.agendamento.id, pendente.novaDataHora).subscribe({
    next: () => {
      this.remarcando.set(false);
      this.dialogoRemarcacao?.nativeElement.close();
      this.mostrarSucesso(
        `${pendente.agendamento.nomeCliente} remarcado de ${pendente.horaOrigem} para ${pendente.horaDestino}.`,
      );
      this.atualizarTela();
    },
    error: (e) => {
      this.remarcando.set(false);
      this.dialogoRemarcacao?.nativeElement.close();
      this.erro.set(mensagemErro(e));
      this.atualizarTela();
    },
  });
}

  // ---------- Apoio ----------

  formatarHora(horario: string): string {
    return horario.slice(0, 5);
  }

  emAndamento(horario: string): boolean {
    if (this.data() !== hojeIso()) {
      return false;
    }
    const agora = new Date();
    return paraMinutos(horario) < agora.getHours() * 60 + agora.getMinutes();
  }

  temHorarioEmAndamento(): boolean {
    return this.horarios().some((h) => this.emAndamento(h));
  }

  private limparMensagens(): void {
    this.erro.set(null);
    this.sucesso.set(null);
  }

  private mostrarSucesso(texto: string): void {
    this.sucesso.set(texto);
    setTimeout(() => {
      if (this.sucesso() === texto) {
        this.sucesso.set(null);
      }
    }, 6000);
  }

  // ---------- Atualização da tela ----------

  private atualizarTela(): void {
    this.carregarAgenda();
    this.carregarHorarios();
  }

  private atualizarSilenciosamente(): void {
    this.carregarAgenda(true);
    this.carregarHorarios(true);
  }

  private iniciarAtualizacaoAutomatica(): void {
    interval(INTERVALO_SEGUNDOS * 1000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        if (!document.hidden && !this.enviando() && !this.cancelando()) {
          this.atualizarSilenciosamente();
        }
        if (!document.hidden && !this.enviando() && !this.cancelando() && !this.remarcando()) {
          this.atualizarSilenciosamente();
        }
      });
  }

  private carregarAgenda(silencioso = false): void {
    const dataConsultada = this.data();

    if (!silencioso) {
      this.buscandoAgenda.set(true);
      this.agendaBuscada.set(false);
    }

    this.adminService.listarPorData(dataConsultada).subscribe({
      next: (lista) => {
        if (dataConsultada !== this.data()) {
          return;
        }
        this.agenda.set(lista);
        this.agendaBuscada.set(true);
        this.buscandoAgenda.set(false);
        this.ultimaAtualizacao.set(new Date().toLocaleTimeString('pt-BR'));
      },
      error: (e) => {
        this.buscandoAgenda.set(false);
        if (!silencioso) {
          this.erro.set(mensagemErro(e));
        }
      },
    });
  }

  private carregarHorarios(silencioso = false): void {
    const barbeiro = this.barbeiroSelecionado();
    if (!barbeiro) {
      return;
    }
    const dataConsultada = this.data();

    if (!silencioso) {
      this.horarioSelecionado.set(null);
      this.horarios.set([]);
      this.horariosBuscados.set(false);
      this.buscandoHorarios.set(true);
    }

    this.adminService.horariosLivres(barbeiro.id, dataConsultada).subscribe({
      next: (lista) => {
        if (barbeiro.id !== this.barbeiroSelecionado()?.id || dataConsultada !== this.data()) {
          return;
        }
        this.horarios.set(lista);
        this.horariosBuscados.set(true);
        this.buscandoHorarios.set(false);

        const escolhido = this.horarioSelecionado();
        if (silencioso && escolhido && !lista.includes(escolhido)) {
          this.horarioSelecionado.set(null);
          this.erro.set(`O horário das ${this.formatarHora(escolhido)} não está mais disponível. Escolha outro.`);
        }
      },
      error: (e) => {
        this.buscandoHorarios.set(false);
        if (!silencioso) {
          this.erro.set(mensagemErro(e));
        }
      },
    });
  }
}
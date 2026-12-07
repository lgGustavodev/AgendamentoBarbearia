import { Component, ElementRef, OnInit, ViewChild, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BARBEARIA } from '../../config/barbearia.config';
import { Agendamento } from '../../models/agendamento.model';
import { Barbeiro } from '../../models/barbeiro.model';
import { AdminAgendamentoService } from '../../services/admin-agendamento.service';
import { BarbeiroService } from '../../services/barbeiro.service';
import { formatarDataBr, hojeIso, somarDias } from '../../utils/data';
import { mensagemErro } from '../../utils/mensagem-erro';
import { formatarTelefone } from '../../utils/telefone';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-painel',
  styleUrl: './painel.page.scss',
  templateUrl: './painel.page.html',
})
export class PainelPage implements OnInit {
  private readonly barbeiroService = inject(BarbeiroService);
  private readonly adminService = inject(AdminAgendamentoService);
  private readonly fb = inject(FormBuilder);

  @ViewChild('dialogoCancelamento') private dialogo?: ElementRef<HTMLDialogElement>;

  readonly barbearia = BARBEARIA;
  readonly limite = somarDias(15);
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
    this.carregarAgenda();
  }

  selecionarBarbeiro(barbeiro: Barbeiro): void {
    this.limparMensagens();
    this.barbeiroSelecionado.set(barbeiro);
    this.carregarHorarios();
    this.carregarAgenda();
  }

  aoMudarData(evento: Event): void {
    const valor = (evento.target as HTMLInputElement).value;
    if (!valor) {
      return;
    }
    this.limparMensagens();
    this.data.set(valor);
    this.carregarAgenda();
    this.carregarHorarios();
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
          this.carregarAgenda();
          this.carregarHorarios();
        },
        error: (e) => {
          this.enviando.set(false);
          this.erro.set(mensagemErro(e));
          this.carregarAgenda();
          this.carregarHorarios();
        },
      });
  }

  // ---------- Modal de cancelamento ----------

  abrirCancelamento(agendamento: Agendamento): void {
    this.limparMensagens();
    this.agendamentoParaCancelar.set(agendamento);
    this.dialogo?.nativeElement.showModal();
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
        this.carregarAgenda();
        this.carregarHorarios();
      },
      error: (e) => {
        this.cancelando.set(false);
        this.dialogo?.nativeElement.close();
        this.erro.set(mensagemErro(e));
        this.carregarAgenda();
      },
    });
  }

  // ---------- Apoio ----------

  formatarHora(horario: string): string {
    return horario.slice(0, 5);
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

  private carregarAgenda(): void {
    this.buscandoAgenda.set(true);
    this.agendaBuscada.set(false);

    this.adminService.listarPorData(this.data()).subscribe({
      next: (lista) => {
        this.agenda.set(lista);
        this.agendaBuscada.set(true);
        this.buscandoAgenda.set(false);
      },
      error: (e) => {
        this.erro.set(mensagemErro(e));
        this.buscandoAgenda.set(false);
      },
    });
  }

  private carregarHorarios(): void {
    const barbeiro = this.barbeiroSelecionado();
    if (!barbeiro) {
      return;
    }

    this.horarioSelecionado.set(null);
    this.horarios.set([]);
    this.horariosBuscados.set(false);
    this.buscandoHorarios.set(true);

    this.adminService.horariosLivres(barbeiro.id, this.data()).subscribe({
      next: (lista) => {
        this.horarios.set(lista);
        this.horariosBuscados.set(true);
        this.buscandoHorarios.set(false);
      },
      error: (e) => {
        this.erro.set(mensagemErro(e));
        this.buscandoHorarios.set(false);
      },
    });
  }
}
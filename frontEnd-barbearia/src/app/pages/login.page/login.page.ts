import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BARBEARIA } from '../../config/barbearia.config';
import { AuthService } from '../../services/auth.service';
import { mensagemErro } from '../../utils/mensagem-erro';

type ModoTela = 'login' | 'cadastro';

const VALIDADORES_SENHA_LOGIN = [Validators.required, Validators.maxLength(200)];
const VALIDADORES_SENHA_CADASTRO = [
  Validators.required,
  Validators.minLength(8),
  Validators.maxLength(200),
];

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-login',
  styleUrl: './login.page.scss',
  templateUrl: './login.page.html',
})
export class LoginPage implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly rota = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);

  readonly barbearia = BARBEARIA;
  readonly enviando = signal(false);
  readonly erro = signal<string | null>(
    this.rota.snapshot.queryParamMap.has('expirou') ? 'Sua sessão expirou. Entre novamente.' : null,
  );
  readonly sucesso = signal<string | null>(null);
  readonly modo = signal<ModoTela>('login');
  readonly configurado = signal<boolean | null>(null);

  readonly form = this.fb.nonNullable.group({
    usuario: ['', [Validators.required, Validators.maxLength(100)]],
    senha: ['', VALIDADORES_SENHA_LOGIN],
  });

  ngOnInit(): void {
    this.carregarStatus();
  }

  enviar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.modo() === 'cadastro') {
      this.cadastrar();
    } else {
      this.entrar();
    }
  }

  abrirCadastro(): void {
    this.erro.set(null);
    this.sucesso.set(null);
    this.form.reset();
    this.definirModo('cadastro');
  }

  voltarParaLogin(): void {
    this.erro.set(null);
    this.form.controls.senha.reset();
    this.definirModo('login');
  }

  private entrar(): void {
    this.enviando.set(true);
    this.erro.set(null);
    this.sucesso.set(null);

    this.auth.entrar(this.form.getRawValue()).subscribe({
      next: () => {
        this.enviando.set(false);
        this.router.navigateByUrl('/painel');
      },
      error: (e) => {
        this.enviando.set(false);
        this.erro.set(mensagemErro(e));
        this.form.controls.senha.reset();
      },
    });
  }

  private cadastrar(): void {
    this.enviando.set(true);
    this.erro.set(null);

    this.auth.cadastrarPrimeiro(this.form.getRawValue()).subscribe({
      next: () => {
        this.enviando.set(false);
        this.configurado.set(true);
        this.voltarParaLogin();
        this.sucesso.set('Administrador cadastrado! Agora é só entrar.');
      },
      error: (e) => {
        this.enviando.set(false);
        this.erro.set(mensagemErro(e));
        this.carregarStatus();
      },
    });
  }

  private carregarStatus(): void {
    this.auth.status().subscribe({
      next: (status) => this.configurado.set(status.configurado),
      error: () => this.configurado.set(null),
    });
  }

  private definirModo(modo: ModoTela): void {
    this.modo.set(modo);
    const senha = this.form.controls.senha;
    senha.setValidators(modo === 'cadastro' ? VALIDADORES_SENHA_CADASTRO : VALIDADORES_SENHA_LOGIN);
    senha.updateValueAndValidity();
  }
}

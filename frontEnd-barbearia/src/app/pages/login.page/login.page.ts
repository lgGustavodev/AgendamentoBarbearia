import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BARBEARIA } from '../../config/barbearia.config';
import { AuthService } from '../../services/auth.service';
import { mensagemErro } from '../../utils/mensagem-erro';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-login',
  styleUrl: './login.page.scss',
  templateUrl: './login.page.html',
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly rota = inject(ActivatedRoute);
  private readonly fb = inject(FormBuilder);

  readonly barbearia = BARBEARIA;
  readonly enviando = signal(false);
  readonly erro = signal<string | null>(
    this.rota.snapshot.queryParamMap.has('expirou') ? 'Sua sessão expirou. Entre novamente.' : null,
  );

  readonly form = this.fb.nonNullable.group({
    usuario: ['', [Validators.required, Validators.maxLength(100)]],
    senha: ['', [Validators.required, Validators.maxLength(200)]],
  });

  entrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    this.erro.set(null);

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
}
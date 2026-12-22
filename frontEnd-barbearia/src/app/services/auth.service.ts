import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../config/api.config';
import { LoginRequest, LoginResponse, StatusAuth } from '../models/login.model';

const CHAVE_SESSAO = 'barbearia.sessao';

interface Sessao {
  token: string;
  expiraEm: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {

  cadastrarPrimeiro(dados: LoginRequest): Observable<void> {
    return this.http.post<void>(`${API_URL}/auth/cadastrar`, dados);
  }

  status(): Observable<StatusAuth> {
    return this.http.get<StatusAuth>(`${API_URL}/auth/status`);
  }

  private readonly http = inject(HttpClient);
  private sessao: Sessao | null = this.lerSessaoGuardada();

  entrar(credenciais: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${API_URL}/auth/login`, credenciais)
      .pipe(tap((resposta) => this.guardarSessao({ token: resposta.token, expiraEm: resposta.expiraEm })));
  }

  sair(): void {
    this.sessao = null;
    sessionStorage.removeItem(CHAVE_SESSAO);
  }



  estaAutenticado(): boolean {
    if (!this.sessao) {
      return false;
    }
    if (Date.parse(this.sessao.expiraEm) <= Date.now()) {
      this.sair();
      return false;
    }
    return true;
  }

  token(): string | null {
    return this.estaAutenticado() ? (this.sessao?.token ?? null) : null;
  }

  private guardarSessao(sessao: Sessao): void {
    this.sessao = sessao;
    sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao));
  }

  private lerSessaoGuardada(): Sessao | null {
    try {
      const texto = sessionStorage.getItem(CHAVE_SESSAO);
      return texto ? (JSON.parse(texto) as Sessao) : null;
    } catch {
      return null;
    }
  }
}

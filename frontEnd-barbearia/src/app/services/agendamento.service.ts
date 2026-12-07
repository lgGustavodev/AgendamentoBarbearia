import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Agendamento, NovoAgendamento } from '../models/agendamento.model';

@Injectable({ providedIn: 'root' })
export class AgendamentoService {
  private readonly http = inject(HttpClient);

  agendar(dados: NovoAgendamento): Observable<Agendamento> {
    return this.http.post<Agendamento>(`${API_URL}/agendamentos`, dados);
  }
}
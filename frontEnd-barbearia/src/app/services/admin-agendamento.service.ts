import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Agendamento, NovoAgendamento } from '../models/agendamento.model';
import { Grade } from '../models/grade.model';

@Injectable({ providedIn: 'root' })
export class AdminAgendamentoService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_URL}/admin/agendamentos`;

  listarPorData(data: string): Observable<Agendamento[]> {
    return this.http.get<Agendamento[]>(this.base, { params: new HttpParams().set('data', data) });
  }

  horariosLivres(barbeiroId: number, data: string): Observable<string[]> {
    const params = new HttpParams().set('barbeiroId', barbeiroId).set('data', data);
    return this.http.get<string[]>(`${this.base}/horarios-livres`, { params });
  }

  criarPresencial(dados: NovoAgendamento): Observable<Agendamento> {
    return this.http.post<Agendamento>(this.base, dados);
  }

  cancelar(id: number): Observable<Agendamento> {
    return this.http.patch<Agendamento>(`${this.base}/${id}/cancelar`, {});
  }

  grade(): Observable<Grade> {
    return this.http.get<Grade>(`${this.base}/grade`);
  }

  remarcar(id: number, novaDataHora: string): Observable<Agendamento> {
    return this.http.patch<Agendamento>(`${this.base}/${id}/remarcar`, { novaDataHora });
  }
}
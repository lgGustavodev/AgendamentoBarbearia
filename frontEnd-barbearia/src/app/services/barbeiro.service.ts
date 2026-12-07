import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Barbeiro } from '../models/barbeiro.model';

@Injectable({ providedIn: 'root' })
export class BarbeiroService {
  private readonly http = inject(HttpClient);

  listar(): Observable<Barbeiro[]> {
    return this.http.get<Barbeiro[]>(`${API_URL}/barbeiros`);
  }

  horariosLivres(barbeiroId: number, data: string): Observable<string[]> {
    const params = new HttpParams().set('data', data);
    return this.http.get<string[]>(`${API_URL}/barbeiros/${barbeiroId}/horarios-livres`, { params });
  }
}
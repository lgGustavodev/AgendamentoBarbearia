import { HttpErrorResponse } from '@angular/common/http';
import { ErroApi } from '../models/erro-api.model';

export function mensagemErro(erro: unknown): string {
  if (erro instanceof HttpErrorResponse) {
    if (erro.status === 0) {
      return 'Não foi possível conectar ao servidor. Tente novamente.';
    }
    const corpo = erro.error as Partial<ErroApi> | null;
    if (corpo?.mensagem) {
      return corpo.mensagem;
    }
  }
  return 'Ocorreu um erro inesperado.';
}
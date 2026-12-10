import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { firstValueFrom, timeout } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiClient {
  private readonly http = inject(HttpClient);
  private authorization = '';
  private csrf: { token: string; headerName: string } | null = null;

  private headers(extra: Record<string, string> = {}) {
    let headers = new HttpHeaders({ Accept: 'application/json', ...extra });
    if (this.authorization) headers = headers.set('Authorization', this.authorization);
    if (this.csrf) headers = headers.set(this.csrf.headerName, this.csrf.token);
    return headers;
  }

  async connect(username: string, password: string) {
    const bytes = new TextEncoder().encode(`${username}:${password}`);
    this.authorization = 'Basic ' + btoa(Array.from(bytes, (c) => String.fromCharCode(c)).join(''));
    try {
      this.csrf = await this.request<{ token: string; headerName: string }>('GET', '/sessao');
    } catch (error) {
      this.disconnect();
      throw error;
    }
  }

  disconnect() {
    this.authorization = '';
    this.csrf = null;
  }

  request<T>(method: string, path: string, body?: unknown, extraHeaders: Record<string, string> = {}) {
    return firstValueFrom(
      this.http
        .request<T>(method, '/api' + path, {
          body,
          headers: this.headers(extraHeaders),
          withCredentials: true,
        })
        .pipe(timeout(20000)),
    );
  }
}

export function errorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 401) return 'Autentique-se na conexão com o backend.';
    if (error.status === 403)
      return 'A sessão expirou ou o acesso foi negado. Reconecte ao backend.';
    if (error.status === 0)
      return 'Não foi possível acessar o backend. Confira se o serviço principal está disponível.';
    if (error.error?.erros)
      return error.error.erros.map((e: { mensagem: string }) => e.mensagem).join(' ');
    return error.error?.detail || 'A operação não foi concluída. Tente novamente.';
  }
  return error instanceof Error ? error.message : 'Não foi possível concluir a operação.';
}

import { Injectable, inject } from '@angular/core';
import { ApiClient } from './api-client.service';
import { Produto, Restaurante } from '../models';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly api = inject(ApiClient);

  lojas() {
    return this.api.request<Restaurante[]>('GET', '/lojas');
  }

  salvarLoja(data: Omit<Restaurante, 'id'>, id?: number) {
    return this.api.request<Restaurante>(
      id ? 'PUT' : 'POST',
      '/lojas' + (id ? '/' + id : ''),
      data,
    );
  }

  produtos(lojaId: number) {
    return this.api.request<Produto[]>('GET', `/lojas/${lojaId}/produtos`);
  }

  salvarProduto(lojaId: number, data: Omit<Produto, 'id' | 'lojaId'>, id?: number) {
    return this.api.request<Produto>(
      id ? 'PUT' : 'POST',
      `/lojas/${lojaId}/produtos` + (id ? '/' + id : ''),
      data,
    );
  }
}

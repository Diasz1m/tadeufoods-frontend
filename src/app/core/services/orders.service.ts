import { Injectable, inject } from '@angular/core';
import { ApiClient } from './api-client.service';
import { Pedido, PedidoInput } from '../models';

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly api = inject(ApiClient);

  pedidos(clienteId: number) {
    return this.api.request<Pedido[]>('GET', `/clientes/${clienteId}/pedidos`);
  }

  pedido(clienteId: number, pedidoId: string) {
    return this.api.request<Pedido>('GET', `/clientes/${clienteId}/pedidos/${pedidoId}`);
  }

  criarPedido(clienteId: number, idempotencyKey: string, body: PedidoInput) {
    return this.api.request<Pedido>('POST', `/clientes/${clienteId}/pedidos`, body, {
      'Idempotency-Key': idempotencyKey,
    });
  }

  estornar(clienteId: number, pedidoId: string) {
    return this.api.request<Pedido>('POST', `/clientes/${clienteId}/pedidos/${pedidoId}/estorno`, {});
  }
}

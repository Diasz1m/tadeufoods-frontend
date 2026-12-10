import { Injectable, inject } from '@angular/core';
import { ApiClient } from './api-client.service';
import { Cliente, Endereco, EnderecoInput } from '../models';

@Injectable({ providedIn: 'root' })
export class CustomersService {
  private readonly api = inject(ApiClient);

  clientes() {
    return this.api.request<Cliente[]>('GET', '/clientes');
  }

  salvarCliente(data: Omit<Cliente, 'id'>, id?: number) {
    return this.api.request<Cliente>(id ? 'PUT' : 'POST', '/clientes' + (id ? '/' + id : ''), data);
  }

  enderecos(clienteId: number) {
    return this.api.request<Endereco[]>('GET', `/clientes/${clienteId}/enderecos`);
  }

  salvarEndereco(clienteId: number, data: EnderecoInput, id?: number) {
    return this.api.request<Endereco>(
      id ? 'PUT' : 'POST',
      `/clientes/${clienteId}/enderecos` + (id ? '/' + id : ''),
      data,
    );
  }
}

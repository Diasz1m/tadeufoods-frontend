import { Injectable, computed, inject, signal } from '@angular/core';
import { ApiClient, errorMessage } from './services/api-client.service';
import { CatalogService } from './services/catalog.service';
import { CustomersService } from './services/customers.service';
import { OrdersService } from './services/orders.service';
import {
  Cliente,
  Endereco,
  EnderecoInput,
  Pedido,
  PedidoInput,
  Produto,
  Restaurante,
} from './models';
interface Attempt {
  key: string;
  cliente: number;
  body: PedidoInput;
}
@Injectable({ providedIn: 'root' })
export class Store {
  readonly api = inject(ApiClient);
  readonly catalog = inject(CatalogService);
  readonly customers = inject(CustomersService);
  readonly orders = inject(OrdersService);
  readonly live = signal(false);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly notice = signal('');
  readonly cliente = signal<Cliente | null>(null);
  readonly clientes = signal<Cliente[]>([]);
  readonly enderecos = signal<Endereco[]>([]);
  readonly endereco = signal<number | null>(null);
  readonly pedidos = signal<Pedido[]>([]);
  readonly cart = signal<{ produtoId: number; quantidade: number }[]>([]);
  readonly pending = signal<Attempt | null>(this.restoreAttempt());
  readonly restaurantes = signal<Restaurante[]>([]);
  readonly produtos = signal<Produto[]>([]);
  readonly count = computed(() => this.cart().reduce((n, i) => n + i.quantidade, 0));
  readonly subtotal = computed(() =>
    this.cart().reduce(
      (n, i) => n + i.quantidade * (this.produtos().find((p) => p.id === i.produtoId)?.preco ?? 0),
      0,
    ),
  );
  readonly selectedAddress = computed(() => this.enderecos().find((e) => e.id === this.endereco()));
  private restoreAttempt(): Attempt | null {
    try {
      const value = JSON.parse(sessionStorage.getItem('tadeu-pending') || 'null');
      if (
        typeof value?.key === 'string' &&
        Number.isSafeInteger(value.cliente) &&
        Array.isArray(value.body?.itens)
      )
        return value;
    } catch {
      /* Storage may be unavailable. */
    }
    return null;
  }
  private saveAttempt(attempt: Attempt | null) {
    // Persist only the immutable request and key, never credentials or payment details.
    if (attempt) sessionStorage.setItem('tadeu-pending', JSON.stringify(attempt));
    else sessionStorage.removeItem('tadeu-pending');
    this.pending.set(attempt);
  }
  async run(action: () => Promise<void>) {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.notice.set('');
    try {
      await action();
    } catch (e) {
      this.error.set(errorMessage(e));
    } finally {
      this.busy.set(false);
    }
  }
  async connect(username: string, password: string) {
    await this.api.connect(username, password);
    try {
      const [clients, lojas] = await Promise.all([this.customers.clientes(), this.catalog.lojas()]);
      const produtos = (await Promise.all(lojas.map((loja) => this.catalog.produtos(loja.id)))).flat();
      this.cliente.set(null);
      this.enderecos.set([]);
      this.pedidos.set([]);
      this.cart.set([]);
      this.endereco.set(null);
      this.clientes.set(clients);
      this.restaurantes.set(lojas);
      this.produtos.set(produtos);
      this.live.set(true);
    } catch (error) {
      this.api.disconnect();
      throw error;
    }
  }
  async refreshCatalog() {
    if (!this.live()) return;
    const lojas = await this.catalog.lojas();
    const produtos = (await Promise.all(lojas.map((loja) => this.catalog.produtos(loja.id)))).flat();
    this.restaurantes.set(lojas);
    this.produtos.set(produtos);
  }
  async saveLoja(data: Omit<Restaurante, 'id'>, id?: number) {
    if (!this.live()) throw new Error('Conecte ao backend para salvar uma loja.');
    const loja = await this.catalog.salvarLoja(data, id);
    this.restaurantes.update((items) => [...items.filter((item) => item.id !== loja.id), loja]);
  }
  async saveProduto(lojaId: number, data: Omit<Produto, 'id' | 'lojaId'>, id?: number) {
    if (!this.live()) throw new Error('Conecte ao backend para salvar um produto.');
    const produto = await this.catalog.salvarProduto(lojaId, data, id);
    this.produtos.update((items) => [...items.filter((item) => item.id !== produto.id), produto]);
  }
  disconnectBackend() {
    this.api.disconnect();
    this.live.set(false);
    this.restaurantes.set([]);
    this.produtos.set([]);
    this.cliente.set(null);
    this.clientes.set([]);
    this.enderecos.set([]);
    this.endereco.set(null);
    this.pedidos.set([]);
    this.cart.set([]);
    this.error.set('');
  }
  async selectCliente(cliente: Cliente) {
    const [addresses, orders] = await Promise.all([
      this.customers.enderecos(cliente.id),
      this.orders.pedidos(cliente.id),
    ]);
    this.cliente.set(cliente);
    this.enderecos.set(addresses);
    this.endereco.set(addresses[0]?.id ?? null);
    this.pedidos.set(orders);
  }
  async saveCliente(data: Omit<Cliente, 'id'>) {
    if (!this.live()) throw new Error('Conecte ao backend para salvar um cliente.');
    const cliente = await this.customers.salvarCliente(data, this.cliente()?.id);
    this.cliente.set(cliente);
    this.clientes.update((list) => [...list.filter((c) => c.id !== cliente.id), cliente]);
  }
  async saveEndereco(data: EnderecoInput) {
    if (!this.live()) throw new Error('Conecte ao backend para salvar um endereço.');
    const cliente = this.cliente();
    if (!cliente) throw new Error('Cadastre ou selecione um cliente primeiro.');
    const endereco = await this.customers.salvarEndereco(cliente.id, data);
    this.enderecos.update((list) => [...list, endereco]);
    this.endereco.set(endereco.id);
  }
  add(produtoId: number, quantidade = 1) {
    this.cart.update((items) => {
      const current = items.find((i) => i.produtoId === produtoId);
      return current
        ? items.map((i) =>
            i.produtoId === produtoId
              ? { ...i, quantidade: Math.min(99, i.quantidade + quantidade) }
              : i,
          )
        : [...items, { produtoId, quantidade }];
    });
  }
  quantity(id: number, amount: number) {
    this.cart.update((items) =>
      items
        .map((i) =>
          i.produtoId === id ? { ...i, quantidade: Math.min(99, Math.max(0, amount)) } : i,
        )
        .filter((i) => i.quantidade > 0),
    );
  }
  async checkout(): Promise<Pedido> {
    if (!this.live()) throw new Error('Conecte ao backend para criar um pedido.');
    const cliente = this.cliente();
    if (!cliente) throw new Error('Selecione um cliente.');
    if (!this.cart().length && !(this.live() && this.pending())) {
      throw new Error('Sua sacola está vazia.');
    }
    const attempt = this.pending() ?? {
      key: crypto.randomUUID(),
      cliente: cliente.id,
      body: { itens: this.cart().map((i) => ({ ...i })) },
    };
    if (attempt.cliente !== cliente.id)
      throw new Error(
        'Existe uma tentativa pendente para outro cliente. Selecione o cliente original para consultar ou reenviar.',
      );
    this.saveAttempt(attempt);
    // A lost response must retain the exact key and payload for subsequent submissions.
    const pedido = await this.orders.criarPedido(cliente.id, attempt.key, attempt.body);
    this.saveAttempt(null);
    this.pedidos.update((list) => [pedido, ...list.filter((p) => p.id !== pedido.id)]);
    this.cart.set([]);
    return pedido;
  }
  async refresh() {
    if (this.live() && this.cliente()) this.pedidos.set(await this.orders.pedidos(this.cliente()!.id));
  }
  async refund(pedido: Pedido) {
    if (!this.live()) throw new Error('Conecte ao backend para solicitar um estorno.');
    if (!['PAGO', 'ESTORNO_FALHOU'].includes(pedido.status))
      throw new Error('Este pedido não permite solicitar estorno.');
    await this.orders.estornar(pedido.clienteId, pedido.id);
    await this.refresh();
  }
}

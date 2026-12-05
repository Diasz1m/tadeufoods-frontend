import { Injectable, computed, inject, signal } from '@angular/core';
import { Api, errorMessage } from './api';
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
  readonly api = inject(Api);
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
  readonly restaurantes = signal<Restaurante[]>([
    {
      id: 1,
      nome: 'Vila Smash',
      categoria: 'Burgers',
      bairro: 'Vila Mariana',
      entrega: 5.9,
      prazo: '25–35 min',
      ativo: true,
      cnpj: '',
      endereco: 'Rua das Flores, 200',
      telefone: '',
      horario: 'Ter a dom · 18h às 23h',
    },
    {
      id: 2,
      nome: 'Cantina do Beco',
      categoria: 'Pizzas',
      bairro: 'Bela Vista',
      entrega: 7.9,
      prazo: '35–45 min',
      ativo: false,
      cnpj: '',
      endereco: '',
      telefone: '',
      horario: '12h às 22h',
    },
  ]);
  readonly produtos = signal<Produto[]>([
    {
      id: 7,
      restauranteId: 1,
      nome: 'Smash da Vila',
      descricao: 'Pão, dois smash burgers, cheddar, picles e molho da casa.',
      categoria: 'Smash burgers',
      preco: 28.9,
      disponivel: true,
    },
    {
      id: 8,
      restauranteId: 1,
      nome: 'Duplo da Casa',
      descricao: 'Dois burgers e cheddar cremoso.',
      categoria: 'Smash burgers',
      preco: 35.9,
      disponivel: true,
    },
    {
      id: 9,
      restauranteId: 1,
      nome: 'Batata crocante',
      descricao: 'Porção individual, sequinha e crocante.',
      categoria: 'Acompanhamentos',
      preco: 12,
      disponivel: true,
    },
  ]);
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
    const clients = await this.api.clientes();
    this.cliente.set(null);
    this.enderecos.set([]);
    this.pedidos.set([]);
    this.cart.set([]);
    this.endereco.set(null);
    this.clientes.set(clients);
    this.live.set(true);
  }
  demo() {
    this.api.disconnect();
    this.live.set(false);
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
      this.api.enderecos(cliente.id),
      this.api.pedidos(cliente.id),
    ]);
    this.cliente.set(cliente);
    this.enderecos.set(addresses);
    this.endereco.set(addresses[0]?.id ?? null);
    this.pedidos.set(orders);
  }
  async saveCliente(data: Omit<Cliente, 'id'>) {
    const cliente = this.live()
      ? await this.api.salvarCliente(data, this.cliente()?.id)
      : { ...data, id: 1 };
    this.cliente.set(cliente);
    this.clientes.update((list) => [...list.filter((c) => c.id !== cliente.id), cliente]);
  }
  async saveEndereco(data: EnderecoInput) {
    const cliente = this.cliente();
    if (!cliente) throw new Error('Cadastre ou selecione um cliente primeiro.');
    const endereco = this.live()
      ? await this.api.salvarEndereco(cliente.id, data)
      : { ...data, id: Date.now(), clienteId: cliente.id };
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
    const cliente = this.cliente();
    if (!cliente) throw new Error('Selecione um cliente.');
    if (!this.cart().length && !(this.live() && this.pending())) {
      throw new Error('Sua sacola está vazia.');
    }
    if (!this.live()) {
      const itens = this.cart().map((i) => ({
        ...i,
        precoUnitario: this.produtos().find((p) => p.id === i.produtoId)?.preco ?? 0,
      }));
      const pedido: Pedido = {
        id: crypto.randomUUID(),
        clienteId: cliente.id,
        status: 'AGUARDANDO_PAGAMENTO',
        total: this.subtotal(),
        itens,
      };
      this.pedidos.update((list) => [pedido, ...list]);
      this.cart.set([]);
      return pedido;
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
    const pedido = await this.api.criarPedido(cliente.id, attempt.key, attempt.body);
    this.saveAttempt(null);
    this.pedidos.update((list) => [pedido, ...list.filter((p) => p.id !== pedido.id)]);
    this.cart.set([]);
    return pedido;
  }
  async refresh() {
    if (this.live() && this.cliente()) this.pedidos.set(await this.api.pedidos(this.cliente()!.id));
  }
  async refund(pedido: Pedido) {
    if (!['PAGO', 'ESTORNO_FALHOU'].includes(pedido.status))
      throw new Error('Este pedido não permite solicitar estorno.');
    if (this.live()) {
      await this.api.estornar(pedido.clienteId, pedido.id);
      await this.refresh();
    } else this.demoStatus(pedido.id, 'AGUARDANDO_ESTORNO');
  }
  demoStatus(id: string, status: Pedido['status']) {
    if (!this.live())
      this.pedidos.update((list) => list.map((p) => (p.id === id ? { ...p, status } : p)));
  }
}

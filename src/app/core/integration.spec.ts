import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApiClient } from './services/api-client.service';
import { CustomersService } from './services/customers.service';
import { Store } from './store';
import { Pedido } from './models';
describe('Backend integration', () => {
  let api: ApiClient;
  let customers: CustomersService;
  let http: HttpTestingController;
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(ApiClient);
    customers = TestBed.inject(CustomersService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  it('sends credentials only to the principal API and includes the session CSRF token', async () => {
    const connecting = api.connect('operador', 'senha');
    const session = http.expectOne('/api/sessao');
    expect(session.request.headers.get('Authorization')).toBe('Basic ' + btoa('operador:senha'));
    session.flush({ token: 'csrf-test', headerName: 'X-CSRF-TOKEN' });
    await connecting;
    const saving = customers.salvarCliente({ nome: 'Cliente', cpf: '123' });
    const request = http.expectOne('/api/clientes');
    expect(request.request.headers.get('X-CSRF-TOKEN')).toBe('csrf-test');
    expect(request.request.withCredentials).toBe(true);
    request.flush({ id: 1, nome: 'Cliente', cpf: '123' });
    await saving;
  });
  it('reuses the original key and immutable payload after a lost response, even if cart changes', async () => {
    const store = TestBed.inject(Store);
    store.live.set(true);
    store.cliente.set({ id: 1, nome: 'Cliente', cpf: '' });
    store.add(7);
    const first = store.checkout();
    const firstRequest = http.expectOne('/api/clientes/1/pedidos');
    const key = firstRequest.request.headers.get('Idempotency-Key');
    const rejected = expect(first).rejects.toBeDefined();
    firstRequest.error(new ProgressEvent('error'));
    await rejected;
    store.add(8);
    const second = store.checkout();
    const secondRequest = http.expectOne('/api/clientes/1/pedidos');
    expect(secondRequest.request.headers.get('Idempotency-Key')).toBe(key);
    expect(secondRequest.request.body).toEqual({ itens: [{ produtoId: 7, quantidade: 1 }] });
    secondRequest.flush({
      id: key,
      clienteId: 1,
      status: 'AGUARDANDO_PAGAMENTO',
      total: 28.9,
      itens: [],
    });
    await second;
    expect(store.pending()).toBeNull();
    expect(sessionStorage.getItem('tadeu-pending')).toBeNull();
  });
  it('keeps a pending attempt available across page reloads', async () => {
    sessionStorage.setItem(
      'tadeu-pending',
      JSON.stringify({
        key: 'original',
        cliente: 1,
        body: { itens: [{ produtoId: 7, quantidade: 2 }] },
      }),
    );
    const store = TestBed.inject(Store);
    expect(store.pending()?.key).toBe('original');
    store.live.set(true);
    store.cliente.set({ id: 2, nome: 'Outro', cpf: '' });
    await expect(store.checkout()).rejects.toThrow('outro cliente');
    http.expectNone('/api/clientes/2/pedidos');
  });
  it('blocks refund for an unpaid order', async () => {
    const store = TestBed.inject(Store);
    await expect(
      store.refund({ id: 'p', status: 'AGUARDANDO_PAGAMENTO' } as Pedido),
    ).rejects.toThrow('não permite');
  });
});

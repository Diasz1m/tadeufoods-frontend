import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Store } from '../../core/store';
import { Produto, Restaurante, STATUS } from '../../core/models';
@Component({
  selector: 'app-admin',
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './admin.html',
})
export class Admin {
  readonly store = inject(Store);
  readonly statuses = STATUS;
  tab = 'Pedidos';
  restaurant: Restaurante | null = null;
  product: Produto | null = null;
  editRestaurant(r?: Restaurante) {
    this.restaurant = r
      ? { ...r }
      : {
          id: Date.now(),
          nome: '',
          categoria: 'Burgers',
          bairro: '',
          entrega: 0,
          prazo: '',
          ativo: true,
          cnpj: '',
          endereco: '',
          telefone: '',
          horario: '',
        };
  }
  saveRestaurant() {
    if (!this.restaurant || this.store.live()) return;
    const r = { ...this.restaurant };
    this.store.restaurantes.update((list) => [...list.filter((i) => i.id !== r.id), r]);
    this.restaurant = null;
  }
  editProduct(p?: Produto) {
    this.product = p
      ? { ...p }
      : {
          id: Date.now(),
          restauranteId: 1,
          nome: '',
          descricao: '',
          preco: 0,
          categoria: 'Smash burgers',
          disponivel: true,
        };
  }
  saveProduct() {
    if (!this.product || this.store.live()) return;
    const p = { ...this.product };
    this.store.produtos.update((list) => [...list.filter((i) => i.id !== p.id), p]);
    this.product = null;
  }
}

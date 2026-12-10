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
  lojaNome(id: number) {
    return this.store.restaurantes().find((loja) => loja.id === id)?.nome ?? `Loja ${id}`;
  }
  editRestaurant(r?: Restaurante) {
    this.restaurant = r ? { ...r } : { id: 0, nome: '', descricao: '', telefone: '', ativo: true };
  }
  async saveRestaurant() {
    if (!this.restaurant) return;
    const { id, ...data } = this.restaurant;
    await this.store.run(async () => {
      await this.store.saveLoja(data, id || undefined);
      this.restaurant = null;
    });
  }
  editProduct(p?: Produto) {
    this.product = p
      ? { ...p }
      : {
          id: 0,
          lojaId: this.store.restaurantes()[0]?.id ?? 0,
          nome: '',
          descricao: '',
          preco: 0,
          estoqueDisponivel: 0,
          ativo: true,
        };
  }
  async saveProduct() {
    if (!this.product) return;
    const { id, lojaId, ...data } = this.product;
    await this.store.run(async () => {
      await this.store.saveProduto(lojaId, data, id || undefined);
      this.product = null;
    });
  }
}

import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { Store } from '../../core/store';
@Component({
  selector: 'app-shop',
  imports: [RouterLink, CurrencyPipe, FormsModule],
  templateUrl: './shop.html',
})
export class Shop {
  readonly store = inject(Store);
  private readonly router = inject(Router);
  readonly params = toSignal(inject(ActivatedRoute).paramMap);
  readonly data = toSignal(inject(ActivatedRoute).data);
  readonly view = computed(() => this.data()?.['view'] ?? 'home');
  readonly restaurant = computed(() =>
    this.store.restaurantes().find((r) => r.id === Number(this.params()?.get('id'))),
  );
  readonly product = computed(() =>
    this.store.produtos().find((p) => p.id === Number(this.params()?.get('id'))),
  );
  search = '';
  quantity = 1;
  readonly added = signal(false);
  restaurants() {
    return this.store
      .restaurantes()
      .filter(
        (r) =>
          `${r.nome} ${r.descricao}`.toLowerCase().includes(this.search.toLowerCase()),
      );
  }
  products() {
    return this.store.produtos().filter((p) => p.lojaId === this.restaurant()?.id);
  }
  productName(id: number) {
    return this.store.produtos().find((p) => p.id === id)?.nome ?? `Produto #${id}`;
  }
  add() {
    const p = this.product();
    if (p?.ativo && p.estoqueDisponivel > 0) {
      this.store.add(p.id, this.quantity);
      this.router.navigateByUrl('/sacola');
    }
  }
  proceed() {
    this.router.navigateByUrl(this.store.cliente() ? '/checkout' : '/conta');
  }
}

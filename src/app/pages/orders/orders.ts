import { Component, computed, inject, OnDestroy } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { Store } from '../../core/store';
import { STATUS } from '../../core/models';
@Component({
  selector: 'app-orders',
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './orders.html',
})
export class Orders implements OnDestroy {
  readonly store = inject(Store);
  readonly router = inject(Router);
  readonly route = inject(ActivatedRoute);
  readonly data = toSignal(this.route.data);
  readonly params = toSignal(this.route.paramMap);
  readonly view = computed(() => this.data()?.['view']);
  readonly statuses = STATUS;
  readonly order = computed(() =>
    this.store.pedidos().find((p) => p.id === this.params()?.get('id')),
  );
  method = 'Pix';
  confirmRefund = false;
  private readonly interval = setInterval(() => {
    if (this.store.live() && document.visibilityState === 'visible')
      this.store.run(() => this.store.refresh());
  }, 10000);
  constructor() {
    this.store.run(() => this.store.refresh());
  }
  ngOnDestroy() {
    clearInterval(this.interval);
  }
  checkout() {
    this.store.run(async () => {
      const p = await this.store.checkout();
      await this.router.navigate(['/pedidos', p.id]);
    });
  }
  refund() {
    const p = this.order();
    if (p)
      this.store.run(async () => {
        await this.store.refund(p);
        this.confirmRefund = false;
      });
  }
}

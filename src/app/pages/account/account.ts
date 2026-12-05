import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { Store } from '../../core/store';
@Component({
  selector: 'app-account',
  imports: [FormsModule, RouterLink],
  templateUrl: './account.html',
})
export class Account {
  readonly store = inject(Store);
  readonly router = inject(Router);
  readonly view = inject(ActivatedRoute).snapshot.data['view'];
  nome = this.store.cliente()?.nome ?? '';
  cpf = this.store.cliente()?.cpf ?? '';
  username = '';
  password = '';
  clientId = 0;
  address = {
    cep: '',
    logradouro: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    uf: '',
  };
  save() {
    this.store.run(async () => {
      await this.store.saveCliente({ nome: this.nome.trim(), cpf: this.cpf.replace(/\D/g, '') });
      await this.router.navigateByUrl('/enderecos');
    });
  }
  saveAddress() {
    this.store.run(async () => {
      await this.store.saveEndereco({ ...this.address, uf: this.address.uf.toUpperCase() });
      await this.router.navigateByUrl('/enderecos');
    });
  }
  connect() {
    this.store.run(async () => {
      try {
        await this.store.connect(this.username, this.password);
        this.store.notice.set('Backend conectado. Selecione um cliente para continuar.');
      } finally {
        this.password = '';
      }
    });
  }
  select() {
    const client = this.store.clientes().find((c) => c.id === +this.clientId);
    if (client)
      this.store.run(async () => {
        await this.store.selectCliente(client);
        await this.router.navigateByUrl('/enderecos');
      });
  }
}

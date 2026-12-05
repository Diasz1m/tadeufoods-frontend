import { Routes } from '@angular/router';
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/shop/shop').then((m) => m.Shop),
    data: { view: 'home' },
    title: 'Tadeu Foods · Descobrir',
  },
  {
    path: 'restaurantes/:id',
    loadComponent: () => import('./pages/shop/shop').then((m) => m.Shop),
    data: { view: 'menu' },
    title: 'Cardápio · Tadeu Foods',
  },
  {
    path: 'produtos/:id',
    loadComponent: () => import('./pages/shop/shop').then((m) => m.Shop),
    data: { view: 'product' },
    title: 'Produto · Tadeu Foods',
  },
  {
    path: 'sacola',
    loadComponent: () => import('./pages/shop/shop').then((m) => m.Shop),
    data: { view: 'cart' },
    title: 'Sacola · Tadeu Foods',
  },
  {
    path: 'conta',
    loadComponent: () => import('./pages/account/account').then((m) => m.Account),
    data: { view: 'account' },
    title: 'Conta · Tadeu Foods',
  },
  {
    path: 'enderecos',
    loadComponent: () => import('./pages/account/account').then((m) => m.Account),
    data: { view: 'addresses' },
    title: 'Endereços · Tadeu Foods',
  },
  {
    path: 'enderecos/novo',
    loadComponent: () => import('./pages/account/account').then((m) => m.Account),
    data: { view: 'addressForm' },
    title: 'Novo endereço · Tadeu Foods',
  },
  {
    path: 'conexao',
    loadComponent: () => import('./pages/account/account').then((m) => m.Account),
    data: { view: 'connection' },
    title: 'Conexão · Tadeu Foods',
  },
  {
    path: 'checkout',
    loadComponent: () => import('./pages/orders/orders').then((m) => m.Orders),
    data: { view: 'checkout' },
    title: 'Checkout · Tadeu Foods',
  },
  {
    path: 'pedidos',
    loadComponent: () => import('./pages/orders/orders').then((m) => m.Orders),
    data: { view: 'orders' },
    title: 'Pedidos · Tadeu Foods',
  },
  {
    path: 'pedidos/:id',
    loadComponent: () => import('./pages/orders/orders').then((m) => m.Orders),
    data: { view: 'order' },
    title: 'Seu pedido · Tadeu Foods',
  },
  {
    path: 'gestao',
    loadComponent: () => import('./pages/admin/admin').then((m) => m.Admin),
    title: 'Gestão · Tadeu Foods',
  },
  { path: '**', redirectTo: '' },
];

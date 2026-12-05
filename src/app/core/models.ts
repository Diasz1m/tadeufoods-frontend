export interface Cliente {
  id: number;
  nome: string;
  cpf: string;
}
export interface Endereco {
  id: number;
  clienteId: number;
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  uf: string;
}
export type EnderecoInput = Omit<Endereco, 'id' | 'clienteId'>;
export interface ItemPedido {
  produtoId: number;
  quantidade: number;
  precoUnitario: number;
}
export type StatusPedido =
  | 'AGUARDANDO_PAGAMENTO'
  | 'PAGO'
  | 'PAGAMENTO_FALHOU'
  | 'AGUARDANDO_ESTORNO'
  | 'ESTORNADO'
  | 'ESTORNO_FALHOU';
export interface Pedido {
  id: string;
  clienteId: number;
  status: StatusPedido;
  total: number;
  itens: ItemPedido[];
}
export interface PedidoInput {
  itens: { produtoId: number; quantidade: number }[];
}
export interface Produto {
  id: number;
  restauranteId: number;
  nome: string;
  descricao: string;
  categoria: string;
  preco: number;
  disponivel: boolean;
}
export interface Restaurante {
  id: number;
  nome: string;
  categoria: string;
  bairro: string;
  entrega: number;
  prazo: string;
  ativo: boolean;
  cnpj: string;
  endereco: string;
  telefone: string;
  horario: string;
}
export const STATUS: Record<StatusPedido, string> = {
  AGUARDANDO_PAGAMENTO: 'Aguardando pagamento',
  PAGO: 'Pagamento aprovado',
  PAGAMENTO_FALHOU: 'Pagamento recusado',
  AGUARDANDO_ESTORNO: 'Reembolso em andamento',
  ESTORNADO: 'Reembolsado',
  ESTORNO_FALHOU: 'Falha no reembolso',
};

# Tadeu Foods · Angular

Interface baseada no template Figma aprovado, com componentes standalone, rotas lazy, signals e HttpClient. As fontes e a foto do cardápio são servidas localmente.

## Executar

```sh
cd frontend
npm install
npm start
```

Abra http://localhost:4200. A aplicação inicia em demonstração, com dados de exemplo em memória. O fluxo permite explorar catálogo, produtos, sacola, cadastro, endereços, checkout simulado, estados de pagamento e reembolso. O painel em `/gestao` permite editar restaurantes e produtos de demonstração. Recarregar a página reinicia esses dados.

## Conectar ao backend

Inicie o serviço principal na porta 8080 e Pedidos com seus bancos conforme o README da raiz. Recompile o principal para incluir `GET /sessao`, adicionado para fornecer o token CSRF da sessão autenticada, com `Cache-Control: no-store` e a proteção Spring Security existente.

Em `/conexao`, informe as credenciais do serviço principal e selecione um cliente em `/conta`. As credenciais ficam somente em memória. A interface operacional usa as permissões do usuário do principal, que atualmente permite selecionar clientes. A autenticação individual de consumidores depende de um contrato próprio.

O proxy de desenvolvimento encaminha `/api/*` ao principal. Para outra porta, execute `PRINCIPAL_URL=http://localhost:9090 npm start`. O principal mantém as credenciais internas e faz a comunicação com Pedidos. Em produção, configure o servidor para servir o Angular com fallback para `index.html` e encaminhar `/api/*` ao principal, removendo `/api`, sob a mesma origem e HTTPS. O proxy do Angular é exclusivo do desenvolvimento.

### Operações conectadas

- Listar clientes e cadastrar/atualizar nome e CPF.
- Listar e cadastrar endereços com os campos e limites aceitos pelo backend.
- Criar pedidos com IDs de produtos e quantidades, enviando `Idempotency-Key`.
- Listar e consultar status dos pedidos do cliente selecionado.
- Solicitar estorno integral e acompanhar o resultado. A consulta automática ocorre a cada dez segundos enquanto a tela de pedidos está visível.

Uma tentativa real persiste em `sessionStorage` antes do envio. Se a resposta se perder, o reenvio utiliza a chave e o corpo originais, inclusive após recarregar a página e reconectar. A tentativa é removida após resposta de sucesso. Uma tentativa pendente de outro cliente bloqueia novos envios até selecionar o cliente original. Evite abrir pedidos simultâneos em várias abas, pois cada aba tem seu próprio contexto.

### Contratos ainda necessários

Catálogo e Pagamentos são integrações externas no repositório. Somente a consulta interna `GET /produtos/{id}` está documentada para Catálogo. Por isso, no modo real, a sacola recebe IDs existentes nesse serviço e o servidor determina preços e estoque. Não há chamadas a endpoints de catálogo ou restaurantes inventados.

O contrato atual de criação recebe somente itens. Ainda faltam associação do endereço à entrega, frete, observações, seleção de Pix/cartão, QR/copia e cola, tokenização de cartão, gestão de restaurantes e produtos, cancelamento antes do pagamento e acompanhamento logístico. A interface demonstra a escolha de Pix/cartão sem coletar dados sensíveis. O estorno de pedido pago usa a operação real disponível. As taxas exibidas no catálogo de exemplo são ilustrativas, e o checkout explicita o total dos produtos.

## Verificação

```sh
npm run build
npm test -- --watch=false
```

Os testes cobrem autenticação e CSRF, chave e corpo imutáveis no reenvio, recuperação de tentativa após recarregar, isolamento por cliente e bloqueio de estorno de pedido ainda não pago.

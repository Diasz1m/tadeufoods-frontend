# Tadeu Foods · Angular

Interface baseada no template Figma aprovado, com componentes standalone, rotas lazy, signals e HttpClient. As fontes e a foto do cardápio são servidas localmente.

## Executar

```sh
cd frontend
npm install
npm start
```

Abra http://localhost:4200 e conecte-se em `/conexao`. A interface começa sem dados locais; depois da autenticação, lojas, produtos, clientes e pedidos são carregados dos serviços configurados. O painel `/gestao` permite cadastrar e atualizar lojas e produtos no banco conectado. Recarregar a página exige reconexão.

## Conectar ao backend

Inicie o serviço principal na porta 8080 e Pedidos com seus bancos conforme o README da raiz. Recompile o principal para incluir `GET /sessao`, adicionado para fornecer o token CSRF da sessão autenticada, com `Cache-Control: no-store` e a proteção Spring Security existente.

Em `/conexao`, informe as credenciais do serviço principal. A conexão carrega `GET /clientes`, `GET /lojas` e `GET /lojas/{id}/produtos`; depois selecione um cliente em `/conta` para consultar endereços e pedidos. As credenciais ficam somente em memória. A interface operacional usa as permissões do usuário do principal, que atualmente permite selecionar clientes. A autenticação individual de consumidores depende de um contrato próprio.

O proxy de desenvolvimento encaminha `/api/*` ao principal. Para outra porta, execute `PRINCIPAL_URL=http://localhost:9090 npm start`. O principal mantém as credenciais internas e faz a comunicação com Pedidos. Em produção, configure o servidor para servir o Angular com fallback para `index.html` e encaminhar `/api/*` ao principal, removendo `/api`, sob a mesma origem e HTTPS. O proxy do Angular é exclusivo do desenvolvimento.

### Operações conectadas

- Listar clientes e cadastrar/atualizar nome e CPF.
- Listar e cadastrar endereços com os campos e limites aceitos pelo backend.
- Listar lojas e produtos do banco; cadastrar e atualizar lojas e produtos pelas rotas do serviço principal.
- Criar pedidos com IDs de produtos e quantidades, enviando `Idempotency-Key`.
- Listar e consultar status dos pedidos do cliente selecionado.
- Solicitar estorno integral e acompanhar o resultado. A consulta automática ocorre a cada dez segundos enquanto a tela de pedidos está visível.

Uma tentativa real persiste em `sessionStorage` antes do envio. Se a resposta se perder, o reenvio utiliza a chave e o corpo originais, inclusive após recarregar a página e reconectar. A tentativa é removida após resposta de sucesso. Uma tentativa pendente de outro cliente bloqueia novos envios até selecionar o cliente original. Evite abrir pedidos simultâneos em várias abas, pois cada aba tem seu próprio contexto.

### Contratos ainda necessários

O contrato de pedido recebe somente itens; a API confirma preços e estoque ao criar o pedido. Ainda faltam associação do endereço à entrega, frete, observações, seleção de Pix/cartão, QR/copia e cola, tokenização de cartão, cancelamento antes do pagamento e acompanhamento logístico. O estorno de pedido pago usa a operação real disponível.

## Verificação

```sh
npm run build
npm test -- --watch=false
```

Os testes cobrem autenticação e CSRF, chave e corpo imutáveis no reenvio, recuperação de tentativa após recarregar, isolamento por cliente e bloqueio de estorno de pedido ainda não pago.

# E-commerce Performance Lab API

API REST local para aulas de testes de performance com k6 e JMeter. A aplicação usa Node.js, Express e armazenamento exclusivamente em memória; não depende de banco de dados nem de serviços externos. Os dados iniciais são criados novamente a cada inicialização.

## Requisitos e instalação

- Node.js 18 ou superior e npm.

Na pasta do projeto:

```bash
npm install
npm start
```

O serviço inicia em `http://localhost:3000`. Para desenvolvimento com reinício automático: `npm run dev`.

## Usuário de demonstração e autenticação

Credenciais: `admin@ecommerce.local` / `123456`.

```bash
curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d '{"email":"admin@ecommerce.local","password":"123456"}'
```

A resposta inclui `token` e `user`. Envie o token nas rotas protegidas usando `Authorization: Bearer <token>`. Também é possível criar uma conta com `POST /auth/register`.

## Endpoints

| Método | Rota | Acesso |
|---|---|---|
| GET | `/status` | Público |
| POST | `/auth/register` | Público |
| POST | `/auth/login` | Público |
| GET | `/auth/me` | JWT |
| GET, POST | `/categories` | POST exige JWT |
| GET | `/categories/:id` | Público |
| GET, POST | `/products` | POST exige JWT |
| GET, PATCH, DELETE | `/products/:id` | PATCH/DELETE exigem JWT |
| GET | `/products/:id/stock` | Público |
| GET | `/search/products` | Público |
| GET, DELETE | `/cart` | JWT |
| POST | `/cart/items` | JWT |
| PATCH, DELETE | `/cart/items/:productId` | JWT |
| GET, POST | `/orders` | JWT |
| GET | `/orders/:id` | JWT |
| PATCH | `/orders/:id/status` | JWT |
| GET, PATCH | `/users/me` | JWT |

As listas de produtos aceitam `category`, `minPrice`, `maxPrice`, `search`, `page` e `limit`. A busca aceita `q`, `category`, `minPrice`, `maxPrice`, `page` e `limit`. `GET /orders` aceita filtro `status`.

## Exemplos

```bash
curl 'http://localhost:3000/products?category=Computers&minPrice=500&maxPrice=5000&page=1&limit=10'
curl 'http://localhost:3000/search/products?q=notebook&category=Computers&minPrice=1000&maxPrice=5000'
curl http://localhost:3000/status
curl http://localhost:3000/cart -H 'Authorization: Bearer SEU_TOKEN'
curl -X POST http://localhost:3000/cart/items -H 'Authorization: Bearer SEU_TOKEN' -H 'Content-Type: application/json' -d '{"productId":10,"quantity":2}'
curl -X POST http://localhost:3000/orders -H 'Authorization: Bearer SEU_TOKEN'
```

Exemplo de resposta paginada: `{"items":[{"id":1,"name":"Notebook Pro 15 1","categoryId":1,"price":49.9,"stock":20,"createdAt":"..."}],"page":1,"limit":10,"total":100,"totalPages":10}`. Um pedido contém `id`, `userId`, `items`, `total`, `status` e `createdAt`.

## Swagger / OpenAPI

Abra [http://localhost:3000/api-docs](http://localhost:3000/api-docs). A especificação JSON fica em `/api-docs/openapi.json`. No Swagger UI, use **Authorize** e informe o JWT para explorar rotas protegidas.

## Testes automatizados

```bash
npm test
```

Os testes usam Jest e Supertest e executam localmente sem serviços externos.

---

# Testes de performance com k6

Os testes de performance ficam na pasta [`k6/`](k6) e exercitam esta API com dois perfis de uso:

- **Jornada de compra** (usuário autenticado): cadastro → login → busca → detalhe do produto → carrinho → pedido → consulta do pedido.
- **Navegação no catálogo** (usuário anônimo): listagem por categoria → busca → detalhe do produto.

## Pré-requisitos e execução

1. Instale o [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/).
2. Suba a API em um terminal: `npm start`.
3. Em outro terminal, execute um dos testes:

| Script | Comando | Modelo de carga |
|---|---|---|
| [closed-model.test.js](k6/tests/closed-model.test.js) | `npm run k6:closed` | Fechado (`ramping-vus`) — jornada de compra |
| [open-model.test.js](k6/tests/open-model.test.js) | `npm run k6:open` | Aberto (`constant-arrival-rate`) — navegação no catálogo |
| [mixed-model.test.js](k6/tests/mixed-model.test.js) | `npm run k6:mixed` | Os dois cenários em paralelo (`ramping-vus` + `ramping-arrival-rate`) |

Exemplos passando variáveis de ambiente com `-e`:

```bash
k6 run -e VUS=10 -e RAMP_UP=1m -e STEADY=3m -e RAMP_DOWN=30s k6/tests/closed-model.test.js
k6 run -e RATE=8 -e DURATION=2m k6/tests/open-model.test.js
k6 run -e BASE_URL=http://localhost:3000 -e THINK_TIME_MIN=0.5 -e THINK_TIME_MAX=1 k6/tests/mixed-model.test.js
```

### Relatório HTML

O relatório é gerado pelo web dashboard nativo do k6 (não precisa instalar nada) e salvo na pasta [`reports/`](reports), que já existe no repositório (o k6 não cria a pasta sozinho). Os arquivos `.html` gerados são ignorados pelo Git.

```bash
npm run k6:closed:report   # gera reports/closed-model.html
npm run k6:open:report     # gera reports/open-model.html
npm run k6:mixed:report    # gera reports/mixed-model.html
```

Equivalente direto no k6 (funciona em PowerShell, CMD e Bash), combinável com as variáveis de ambiente:

```bash
k6 run --out web-dashboard=export=reports/closed-model.html -e VUS=10 k6/tests/closed-model.test.js
```

Ao final da execução, abra o arquivo `.html` no navegador: ele traz gráficos de requisições por segundo, latência (p95), VUs, falhas e todas as métricas, inclusive as customizadas.

> **Atenção:** a API simula degradação conforme a taxa total de requisições por segundo (ver [src/utils/performance.js](src/utils/performance.js)). Por exemplo, `POST /orders` passa a retornar 90% de erros 503 acima de 10 req/s e `GET /search/products` passa a responder em 2 s acima de 60 req/s. Os valores padrão dos testes foram escolhidos para ficarem abaixo desses limites e todos os thresholds passarem; aumente `VUS`, `RATE` ou `MIXED_RATE` para observar a degradação e os thresholds falhando.
>
> No teste misto o limite é somado entre os dois cenários: com `MIXED_RATE=2` a média já fica em ~9 req/s e os picos ultrapassam 10 req/s, fazendo `create order: status 201` falhar e o threshold `checkout_success_rate` ser violado. Quando isso acontece, o log mostra `Falha no checkout: status=503`.

### Variáveis de ambiente disponíveis

| Variável | Padrão | Uso |
|---|---|---|
| `BASE_URL` | `http://localhost:3000` | Endereço da API |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@ecommerce.local` / `123456` | Credenciais usadas no `setup()` |
| `THINK_TIME_MIN` / `THINK_TIME_MAX` | `1` / `3` | Intervalo (s) do think time |
| `VUS` | `5` | Quantidade de VUs no platô (modelo fechado) |
| `RAMP_UP` / `STEADY` / `RAMP_DOWN` | `30s` / `1m` / `30s` | Duração de cada stage |
| `RATE` / `TIME_UNIT` | `5` / `1s` | Throughput do modelo aberto (iterações por unidade de tempo) |
| `DURATION` | `1m` | Duração do modelo aberto |
| `PRE_ALLOCATED_VUS` / `MAX_VUS` | `20` / `50` | Pool de VUs do modelo aberto |
| `MIXED_RATE` | `1` | Throughput da navegação no teste misto |

## Estrutura do projeto de testes

```
k6/
├── config/
│   ├── config.js          # variáveis de ambiente e parâmetros de carga
│   └── thresholds.js      # critérios de aceite reutilizáveis
├── data/
│   ├── search-filters.json  # massa de dados: termos e faixas de preço de busca
│   └── categories.json      # massa de dados: categorias para listagem
├── utils/
│   ├── dataFactory.js     # geração de dados únicos (usuário, produto)
│   ├── http.js            # helpers de URL, headers, tags e parse de JSON
│   ├── metrics.js         # métricas customizadas
│   ├── testData.js        # carregamento da massa com SharedArray
│   └── thinkTime.js       # think time aleatório
├── services/              # uma função por endpoint, com seus checks
│   ├── authService.js
│   ├── productService.js
│   ├── cartService.js
│   └── orderService.js
├── flows/                 # jornadas de negócio que combinam os services
│   ├── purchaseJourney.js
│   └── catalogBrowsing.js
└── tests/                 # scripts executáveis (options + cenários)
    ├── setup.js
    ├── closed-model.test.js
    ├── open-model.test.js
    └── mixed-model.test.js
```

## Onde cada conceito foi aplicado

### Rampup e Rampdown (stages)

Em [closed-model.test.js:14](k6/tests/closed-model.test.js:14) o executor `ramping-vus` recebe três `stages`: sobe de 0 até `VUS` usuários (ramp-up), mantém a carga (platô) e desce até 0 (ramp-down). `gracefulRampDown` dá tempo para as iterações em andamento terminarem durante a descida.

```js
stages: [
  { duration: CLOSED_MODEL.rampUp, target: CLOSED_MODEL.vus },   // ramp-up
  { duration: CLOSED_MODEL.steady, target: CLOSED_MODEL.vus },   // carga constante
  { duration: CLOSED_MODEL.rampDown, target: 0 },                // ramp-down
],
```

Em [mixed-model.test.js:30](k6/tests/mixed-model.test.js:30) o mesmo conceito é aplicado ao **throughput**: o executor `ramping-arrival-rate` sobe e desce a taxa de iterações por segundo.

### Think Time (sleep)

[utils/thinkTime.js](k6/utils/thinkTime.js:5) encapsula o `sleep()` com um intervalo aleatório (configurável por `THINK_TIME_MIN`/`THINK_TIME_MAX`), simulando o tempo que uma pessoa leva entre uma ação e outra. É chamado entre cada etapa das jornadas em [purchaseJourney.js](k6/flows/purchaseJourney.js:18) e [catalogBrowsing.js](k6/flows/catalogBrowsing.js:12).

### Checks

Cada service valida a resposta do seu endpoint com `check()`: status HTTP e conteúdo do corpo. Exemplos:

- [authService.js:8](k6/services/authService.js:8): cadastro retorna 201, id do usuário e o mesmo e-mail enviado.
- [orderService.js:9](k6/services/orderService.js:9): pedido retorna 201, status `PENDING` e total maior que zero.
- [cartService.js:7](k6/services/cartService.js:7): o produto adicionado aparece no carrinho.

### Thresholds

Definidos em [config/thresholds.js](k6/config/thresholds.js) e aplicados em `options.thresholds` de cada teste ([closed-model.test.js:22](k6/tests/closed-model.test.js:22)). Há thresholds:

- **Globais**: `http_req_failed` < 1%, `http_req_duration` p95 < 800 ms e p99 < 1,5 s, `checks` > 99%.
- **Por endpoint** (via tag `endpoint`, definida em [utils/http.js:8](k6/utils/http.js:8)): ex. `http_req_duration{endpoint:login}`.
- **Por cenário**: `http_req_duration{scenario:catalog_browsing_open}` em [mixed-model.test.js:37](k6/tests/mixed-model.test.js:37).
- **Sobre métricas customizadas**: `checkout_success_rate`, `login_duration`, `search_duration`, `orders_created` etc.

Se algum threshold falhar, o k6 encerra com código de saída diferente de zero (útil em pipelines de CI).

### Geração dinâmica de dados únicos

A API não aceita dois usuários com o mesmo e-mail (retorna 409). Em [utils/dataFactory.js:13](k6/utils/dataFactory.js:13) `uniqueId()` combina `__VU` + `__ITER` (únicos dentro da execução) + `Date.now()` (único entre execuções) + um sufixo aleatório. `generateUser()` ([dataFactory.js:19](k6/utils/dataFactory.js:19)) usa esse id para montar nome, e-mail e senha, e é chamado a cada iteração em [purchaseJourney.js:13](k6/flows/purchaseJourney.js:13). `generateProduct()` gera um produto com nome único no `setup()`.

### Reaproveitamento de dados de outra request

- **Token JWT**: `login()` ([authService.js:18](k6/services/authService.js:18)) extrai o `token` da resposta; ele é guardado em [purchaseJourney.js:20](k6/flows/purchaseJourney.js:20) e enviado no header `Authorization: Bearer` das chamadas de carrinho e pedido.
- **Token do admin no setup**: em [tests/setup.js](k6/tests/setup.js:13) o token do administrador é usado para criar um produto (`POST /products`, rota protegida).
- **IDs encadeados**: o id de um produto retornado pela busca é usado em `GET /products/:id` ([purchaseJourney.js:32](k6/flows/purchaseJourney.js:32)), e o id do pedido criado é usado em `GET /orders/:id` ([purchaseJourney.js:48](k6/flows/purchaseJourney.js:48)).
- **Dados do setup para os VUs**: o `productId` criado no `setup()` chega aos VUs como parâmetro e é usado para adicionar ao carrinho ([purchaseJourney.js:40](k6/flows/purchaseJourney.js:40)).

### Variáveis de ambiente

[config/config.js](k6/config/config.js) lê tudo via `__ENV` (URL, credenciais, think time, VUs, stages, taxa, duração), sempre com valores padrão. Os valores são passados na linha de comando com `-e NOME=valor` (ver tabela acima).

### Massa de dados de arquivo externo com SharedArray (Data Driven Test)

[utils/testData.js](k6/utils/testData.js:6) carrega [data/search-filters.json](k6/data/search-filters.json) e [data/categories.json](k6/data/categories.json) com `new SharedArray(...)`. O arquivo é lido uma única vez no *init context* e compartilhado entre todos os VUs (sem uma cópia por VU), o que economiza memória.

```js
export const searchFilters = new SharedArray('search-filters', function () {
  return JSON.parse(open('../data/search-filters.json'));
});
```

Cada iteração usa uma linha diferente da massa: aleatória em [purchaseJourney.js](k6/flows/purchaseJourney.js) (`randomItem`) e circular em [catalogBrowsing.js](k6/flows/catalogBrowsing.js) (`itemByIteration`), parametrizando termo de busca, faixa de preço e categoria.

### Uso da função `setup`

[closed-model.test.js:25](k6/tests/closed-model.test.js:25) e [mixed-model.test.js:46](k6/tests/mixed-model.test.js:46) exportam `setup()`, que chama `prepareTestData()` em [tests/setup.js](k6/tests/setup.js:7). Executado **uma única vez** antes da carga, ele:

1. autentica o administrador e valida o token em `/auth/me`;
2. cria um produto exclusivo do teste com estoque alto (garantindo que o checkout não falhe por falta de estoque);
3. retorna `{ productId }`, que o k6 repassa como argumento (`data`) para a função executada pelos VUs.

Se o setup falhar (API fora do ar, credenciais erradas), o teste é abortado antes de gerar carga.

### Métricas customizadas

Criadas em [utils/metrics.js](k6/utils/metrics.js:7), usando os três tipos principais:

| Métrica | Tipo | Onde é alimentada |
|---|---|---|
| `login_duration` | Trend | [authService.js:20](k6/services/authService.js:20) |
| `search_duration` | Trend | [productService.js:17](k6/services/productService.js:17) |
| `checkout_duration` | Trend | [orderService.js:8](k6/services/orderService.js:8) |
| `registered_users` | Counter | [authService.js:13](k6/services/authService.js:13) |
| `orders_created` | Counter | [orderService.js:15](k6/services/orderService.js:15) |
| `products_viewed` | Counter | [productService.js:33](k6/services/productService.js:33) |
| `checkout_success_rate` | Rate | [orderService.js:14](k6/services/orderService.js:14) |
| `search_results_found` | Rate | [productService.js:23](k6/services/productService.js:23) |

Elas aparecem na seção `CUSTOM` do resumo do k6 e possuem thresholds próprios.

### Carga com modelo fechado (quantidade de VUs)

[closed-model.test.js](k6/tests/closed-model.test.js:11) usa o executor `ramping-vus`. A carga é definida pelo **número de usuários virtuais**: cada VU só inicia uma nova iteração depois de terminar a anterior, então o throughput resultante depende do tempo de resposta da API e do think time. É o modelo adequado para simular "N pessoas usando o sistema ao mesmo tempo" — no caso, a jornada de compra.

### Carga com modelo aberto (throughput)

[open-model.test.js](k6/tests/open-model.test.js:10) usa o executor `constant-arrival-rate` com `rate: RATE` e `timeUnit: '1s'` (padrão: 5 iterações por segundo). A carga é definida pela **taxa de chegada**: o k6 inicia novas iterações nessa taxa independentemente de as anteriores terem terminado, alocando VUs do pool (`preAllocatedVUs`/`maxVUs`) conforme necessário. Se a API ficar lenta, mais VUs são usados — e, se o pool acabar, o k6 registra `dropped_iterations`. O teste misto usa a variação `ramping-arrival-rate` ([mixed-model.test.js:24](k6/tests/mixed-model.test.js:24)).

### Modularização de testes

O código é separado em camadas reutilizáveis (ver [estrutura](#estrutura-do-projeto-de-testes)):

- **config/**: parâmetros e thresholds compartilhados.
- **utils/**: helpers genéricos (dados, métricas, HTTP, think time).
- **services/**: uma função por endpoint, contendo a requisição e seus checks.
- **flows/**: jornadas de negócio que combinam services.
- **tests/**: apenas `options` (cenários/thresholds), `setup()` e a chamada do fluxo.

Com isso, os três scripts de teste reaproveitam os mesmos flows e services. O [mixed-model.test.js](k6/tests/mixed-model.test.js) mostra o benefício: executa os dois fluxos em paralelo, cada um em seu cenário (`exec: 'purchase'` / `exec: 'browse'`), sem duplicar nenhuma lógica.

# E-commerce Performance Lab API — Testes de Performance com K6

Projeto acadêmico de testes de performance utilizando **K6** na API REST E-commerce Performance Lab.

O objetivo é aplicar diferentes estratégias de carga, validar o comportamento dos endpoints, analisar métricas de desempenho e identificar possíveis limitações da aplicação.

---

## 1. Sobre o projeto

O projeto utiliza uma API REST desenvolvida em Node.js e Express, com dados mantidos em memória, para simular operações comuns de um e-commerce.

Foram desenvolvidos testes de performance com K6 contemplando dois modelos de carga:

- **Modelo fechado (Closed Model):** baseado na quantidade de usuários virtuais simultâneos.
- **Modelo aberto (Open Model):** baseado em uma taxa de chegada de iterações por segundo.

Os testes foram realizados nos seguintes endpoints:

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/auth/register` | Cadastro de usuário |
| POST | `/auth/login` | Autenticação e geração de token |
| GET | `/products` | Listagem de produtos |
| GET | `/search/products` | Busca de produtos |
| GET | `/orders` | Listagem de pedidos do usuário autenticado |

Os endpoints de pedidos exigem autenticação por token JWT.

## 2. Tecnologias utilizadas

- Node.js
- Express
- JavaScript
- K6
- JSON
- JWT
- Git e GitHub

## 3. Estrutura do projeto

A automação de performance está organizada de forma modular:

```text
test/
└── k6/
    ├── config/
    │   └── options.js
    ├── data/
    │   ├── users.json
    │   └── search-terms.json
    ├── helpers/
    │   └── auth.js
    ├── metrics/
    │   └── custom-metrics.js
    ├── requests/
    │   └── products.js
    └── main.js

reports/
├── closed-model.html
└── open-model.html
```

### Responsabilidade dos arquivos

| Arquivo | Responsabilidade |
|---|---|
| `config/options.js` | Configura cenários de carga e thresholds |
| `data/users.json` | Armazena dados utilizados no cadastro |
| `data/search-terms.json` | Armazena termos utilizados nas buscas |
| `helpers/auth.js` | Realiza cadastro e autenticação |
| `metrics/custom-metrics.js` | Define métricas personalizadas |
| `requests/products.js` | Centraliza as requisições aos endpoints testados |
| `main.js` | Orquestra a execução dos testes |
| `reports/` | Armazena os relatórios HTML gerados pelo K6 |

## 4. Conceitos de K6 aplicados no projeto

A seguir estão descritos os 13 conceitos solicitados na atividade, com a indicação dos arquivos em que foram implementados e sua aplicação prática.

### 1. Ramp-up e Ramp-down (stages)

**Arquivo:** `test/k6/config/options.js`

Foram utilizadas etapas (`stages`) para controlar o aumento e a redução gradual da carga durante os testes.

No modelo fechado, a quantidade de usuários virtuais aumenta progressivamente, permanece em níveis maiores e depois diminui até zero.

No modelo aberto, a taxa de chegada de iterações também aumenta gradualmente e é reduzida ao final do teste.

Essa estratégia permite observar o comportamento da API em diferentes níveis de carga.

### 2. Think Time (sleep)

**Arquivo:** `test/k6/main.js`

Foi utilizado `sleep(1)` ao final de cada iteração.

Essa função representa um intervalo de espera entre as operações realizadas pelo usuário virtual, simulando o tempo de reflexão ou interação de um usuário real entre as ações.

```javascript
sleep(1);
```

### 3. Checks

**Arquivos:**
- `test/k6/helpers/auth.js`
- `test/k6/requests/products.js`

Foram implementadas verificações com a função `check()` para validar as respostas da API.

Exemplos de validações:

- Cadastro retorna HTTP 201.
- Login retorna HTTP 200.
- Login disponibiliza um token de autenticação.
- GET `/products` retorna HTTP 200.
- GET `/search/products` retorna HTTP 200.
- GET `/orders` retorna HTTP 200.

Os checks permitem verificar se as requisições estão apresentando os resultados esperados durante a execução.

### 4. Thresholds

**Arquivo:** `test/k6/config/options.js`

Foram configurados limites de desempenho para avaliar os resultados dos testes.

Os SLOs definidos para a atividade são:

| Métrica | Limite esperado |
|---|---|
| Tempo médio de resposta | Menor ou igual a 400 ms |
| Taxa de erros | Menor que 1% |

Também foram configurados thresholds específicos para os endpoints, utilizando as métricas personalizadas de duração e sucesso.

Os thresholds permitem identificar automaticamente quando os resultados ultrapassam os limites definidos.

### 5. Geração dinâmica de dados únicos para cadastros

**Arquivo:** `test/k6/helpers/auth.js`

Para evitar conflitos com e-mails já cadastrados na API, foi implementada a geração dinâmica de um endereço de e-mail.

```javascript
const uniqueEmail = `k6_${Date.now()}_${Math.floor(Math.random() * 1000000)}@teste.com`;
```

A combinação de timestamp e número aleatório permite gerar um e-mail diferente a cada execução do teste.

O cadastro é realizado durante a função `setup()`, garantindo que o usuário utilizado na autenticação seja criado antes do início das iterações.

### 6. Reaproveitamento de dados de outra request

**Arquivos:**
- `test/k6/helpers/auth.js`
- `test/k6/main.js`
- `test/k6/requests/products.js`

O projeto demonstra o reaproveitamento de informações retornadas por uma requisição anterior.

O fluxo implementado é:

1. Realiza o cadastro de um usuário.
2. Executa o login com os dados cadastrados.
3. Recebe o token JWT da API.
4. Retorna o token pela função `setup()`.
5. Reutiliza o token na requisição GET `/orders`.

O token é enviado no cabeçalho da requisição:

```javascript
headers: {
  Authorization: `Bearer ${token}`,
}
```

Dessa forma, é possível testar endpoints que exigem autenticação.

### 7. Variáveis de ambiente (`__ENV`)

**Arquivos:**
- `test/k6/config/options.js`
- `test/k6/helpers/auth.js`
- `test/k6/requests/products.js`

Foram utilizadas variáveis de ambiente para tornar a execução dos testes configurável.

Variáveis utilizadas:

| Variável | Finalidade |
|---|---|
| `BASE_URL` | Define a URL da API |
| `WORKLOAD` | Seleciona o modelo de carga (`closed` ou `open`) |
| `SMOKE` | Ativa a execução simplificada de validação |

Exemplo de utilização:

```javascript
const BASE_URL = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
```

Isso permite executar os testes em diferentes ambientes sem precisar alterar diretamente o código.

### 8. Leitura de massa de dados externa com SharedArray (Data Driven Test)

**Arquivos:**
- `test/k6/data/users.json`
- `test/k6/data/search-terms.json`
- `test/k6/helpers/auth.js`
- `test/k6/main.js`

Foram criados arquivos JSON externos para armazenar os dados utilizados durante os testes.

O `SharedArray` é utilizado para carregar e compartilhar os dados entre os usuários virtuais, evitando que cada VU mantenha uma cópia independente da massa de dados.

No arquivo `users.json`, ficam os dados básicos utilizados para cadastrar o usuário.

No arquivo `search-terms.json`, ficam os termos utilizados nas pesquisas de produtos.

O termo de busca é selecionado durante a execução por meio do índice da iteração:

```javascript
const term = searchTerms[__ITER % searchTerms.length];
```

Essa abordagem caracteriza a utilização de massa externa e Data Driven Testing.

### 9. Uso da função setup()

**Arquivo:** `test/k6/main.js`

A função `setup()` é executada antes do início das iterações dos usuários virtuais.

Neste projeto, ela é responsável por chamar a função de autenticação e disponibilizar o token JWT para os testes.

```javascript
export function setup() {
  const authentication = authenticate();
  return { token: authentication.token };
}
```

O retorno da função é recebido pelo fluxo principal do teste e utilizado nas requisições que precisam de autenticação.

### 10. Criação de métricas customizadas

**Arquivo:** `test/k6/metrics/custom-metrics.js`

Foram criadas três métricas personalizadas utilizando os recursos do K6:

| Métrica | Tipo | Finalidade |
|---|---|---|
| `endpoint_duration` | Trend | Mede o tempo de resposta dos endpoints |
| `endpoint_success` | Rate | Mede a proporção de respostas consideradas bem-sucedidas |
| `endpoint_requests` | Counter | Conta a quantidade de requisições por endpoint |

Essas métricas permitem analisar individualmente o comportamento de cada endpoint, complementando as métricas padrão do K6.

### 11. Aplicação de carga com modelo fechado (Closed Model)

**Arquivo:** `test/k6/config/options.js`

Foi implementado o executor `ramping-vus`.

Nesse modelo, a carga é baseada na quantidade de usuários virtuais simultâneos.

O número de VUs é controlado pelas etapas configuradas em `stages`, permitindo observar o comportamento da API conforme a concorrência aumenta ou diminui.

O objetivo é avaliar como a aplicação responde à variação da quantidade de usuários ativos.

### 12. Aplicação de carga com modelo aberto (Open Model)

**Arquivo:** `test/k6/config/options.js`

Foi implementado o executor `ramping-arrival-rate`.

Nesse modelo, a carga é baseada na taxa de chegada de iterações por unidade de tempo, independentemente do tempo de resposta das requisições anteriores.

Foram configurados parâmetros como:

- `startRate`
- `timeUnit`
- `preAllocatedVUs`
- `maxVUs`
- `stages`

Essa abordagem permite avaliar o comportamento da API diante de uma demanda crescente de novas iterações.

### 13. Modularização dos testes

**Diretório:** `test/k6/`

O projeto foi organizado em módulos com responsabilidades específicas.

A autenticação, as requisições HTTP, as métricas, as configurações e as massas de dados foram separados em arquivos distintos.

O arquivo `main.js` centraliza a execução e importa as funcionalidades necessárias.

Essa organização facilita a manutenção, a reutilização de funções e a evolução dos cenários de teste.

## 5. Recursos adicionais de monitoramento e execução

Além dos 13 conceitos obrigatórios, foram utilizados recursos complementares do K6 para facilitar a análise dos resultados e a execução dos testes.

### 5.1. Tags por endpoint

**Arquivo:** `test/k6/requests/products.js`

As requisições HTTP recebem tags para identificar a qual endpoint pertencem.

Exemplo:

```javascript
tags: {
  endpoint: 'get_products',
}
```

Também foram utilizadas tags nas métricas personalizadas, permitindo separar os resultados de `/products`, `/search/products` e `/orders`.

Essa identificação facilita a análise individual do tempo de resposta, da taxa de sucesso e da quantidade de requisições de cada endpoint.

### 5.2. Iterações descartadas (dropped_iterations)

**Modelo:** Open Model

Durante a execução do modelo aberto, foi observada a métrica `dropped_iterations`.

Essa métrica representa as iterações que o K6 não conseguiu iniciar no momento programado, por não haver VUs disponíveis para atender à taxa de chegada configurada.

No teste realizado, foram registradas 5.364 iterações descartadas.

Esse indicador é importante para interpretar os resultados do modelo aberto, pois demonstra que a configuração de VUs disponível não conseguiu atender integralmente à demanda de chegada solicitada.

### 5.3. Smoke Test

**Arquivo:** `test/k6/config/options.js`

Foi implementada uma opção de execução simplificada utilizando a variável de ambiente `SMOKE`.

Quando ativada, essa configuração executa uma iteração com um usuário virtual, permitindo validar o fluxo básico do teste antes de executar cenários mais longos e com maior carga.

O Smoke Test verifica se o cadastro, a autenticação e as requisições aos endpoints estão funcionando corretamente.

Comando utilizado:

```powershell
k6 run -e SMOKE=true .\test\k6\main.js
```

## 6. Critérios de desempenho (SLO)

Os testes foram avaliados considerando os seguintes objetivos:

| Indicador | SLO |
|---|---|
| Tempo médio de resposta | Até 400 ms |
| Taxa de erros | Abaixo de 1% |

Os resultados permitem verificar se a aplicação mantém o desempenho esperado conforme a carga aumenta.

## 7. Resultados dos testes

Foram executados os testes de modelo fechado e modelo aberto.

### Modelo fechado — Closed Model

Configuração: `ramping-vus`

- Duração: aproximadamente 3 minutos e 30 segundos.
- Máximo de usuários virtuais: 20.
- Total de requisições HTTP: 4.439.
- Tempo médio geral de resposta: 84,93 ms.
- Taxa geral de falhas: 2,45%.

Resultados por endpoint:

| Endpoint | Tempo médio | Sucesso |
|---|---:|---:|
| GET `/products` | 123,45 ms | 100% |
| GET `/search/products` | 69,77 ms | 100% |
| GET `/orders` | 61,59 ms | 92,63% |

**Análise:** o tempo médio geral ficou dentro do SLO de 400 ms. Entretanto, a taxa geral de falhas ultrapassou o limite de 1%, e o endpoint `/orders` apresentou redução na taxa de sucesso.

### Modelo aberto — Open Model

Configuração: `ramping-arrival-rate`

- Duração: aproximadamente 4 minutos.
- Taxa de chegada configurada progressivamente até 100 iterações por segundo.
- Total de requisições HTTP: 15.185.
- Total de iterações concluídas: 5.061.
- Tempo médio geral de resposta: 801,15 ms.
- Taxa geral de falhas: 8,64%.
- Iterações descartadas: 5.364.

Resultados por endpoint:

| Endpoint | Tempo médio | Sucesso |
|---|---:|---:|
| GET `/products` | 693,13 ms | 100% |
| GET `/search/products` | 1,64 s | 100% |
| GET `/orders` | 60,99 ms | 74,07% |

**Análise:** no modelo aberto, o tempo médio geral ultrapassou o SLO de 400 ms, assim como os tempos médios dos endpoints `/products` e `/search/products`. A taxa geral de falhas também ultrapassou o limite de 1%, com impacto significativo no endpoint `/orders`.

O teste também registrou iterações descartadas e atingiu o limite de VUs configurado, indicando que a capacidade de geração de carga configurada não foi suficiente para atender toda a taxa de chegada solicitada.

### Conclusão dos resultados

Os testes demonstraram diferenças importantes entre os modelos de carga.

No modelo fechado, o tempo médio geral permaneceu dentro do limite estabelecido, embora a taxa de falhas tenha ultrapassado o SLO.

No modelo aberto, o aumento da taxa de chegada de iterações provocou degradação no tempo de resposta e aumento da taxa de falhas.

Os resultados mostram a importância de avaliar a aplicação sob diferentes estratégias de carga e de analisar os indicadores individualmente por endpoint.

## 8. Relatórios HTML

Os relatórios gerados durante os testes estão disponíveis no diretório `reports/`:

- `reports/closed-model.html` — relatório do modelo fechado.
- `reports/open-model.html` — relatório do modelo aberto.

Os arquivos apresentam os resultados das execuções e permitem visualizar as métricas coletadas pelo K6.

## 9. Como executar o projeto

### Pré-requisitos

- Node.js e npm instalados.
- K6 instalado.
- Git instalado.

### Instalação do K6

No Windows, é possível instalar pelo Winget:

```powershell
winget install k6 --source winget
```

Verifique a instalação:

```powershell
k6 version
```

### Instalação das dependências da API

Na raiz do projeto:

```powershell
npm install
```

### Inicialização da API

```powershell
npm start
```

A API estará disponível em:

```text
http://localhost:3000
```

### Execução simplificada (Smoke Test)

Para validar o fluxo básico antes dos testes de carga:

```powershell
k6 run -e SMOKE=true .\test\k6\main.js
```

### Execução do modelo fechado

```powershell
k6 run -e WORKLOAD=closed .\test\k6\main.js
```

### Execução do modelo aberto

```powershell
k6 run -e WORKLOAD=open .\test\k6\main.js
```

### Definição de uma URL diferente para a API

Exemplo:

```powershell
k6 run -e BASE_URL=http://localhost:3000 -e WORKLOAD=closed .\test\k6\main.js
```

## 10. Considerações finais

O projeto permitiu aplicar conceitos fundamentais de testes de performance com K6, incluindo diferentes modelos de carga, autenticação, geração dinâmica de dados, reutilização de informações entre requisições, métricas personalizadas, thresholds e modularização.

Além dos conceitos obrigatórios, foram utilizados recursos complementares como tags para identificação dos endpoints, análise de iterações descartadas e execução simplificada com Smoke Test.

A execução dos testes possibilitou identificar comportamentos distintos da API conforme o aumento da demanda, demonstrando a importância de avaliar não apenas o tempo de resposta, mas também a taxa de erros e a capacidade de atendimento das requisições.

**Projeto desenvolvido para fins acadêmicos e de estudo de testes de performance.**
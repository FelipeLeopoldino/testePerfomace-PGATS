# Testes de performance com k6

Projeto modular para a E-commerce Performance Lab API, com dois perfis: carga fechada (VUs) e aberta (iterações por unidade de tempo). Os defaults seguem o README da API: `/status`, `/auth/login`, `/auth/register`, `/products`, `/search/products` e `/cart`.

Este projeto faz parte da matéria de Testes de Performance da pós-graduação em Testes Automatizados (PGATS).

Os testes deste projeto são baseados na API compartilhada pelo professor: [ecommerce_performance_lab_api](https://github.com/tiagotaq/ecommerce_performance_lab_api).

## Pré-requisitos

- k6 instalado
- API em execução e acessível
- credenciais de teste válidas com permissão para criar usuários

## Configuração

Copie `.env.example` para `.env` e ajuste os valores. O k6 não carrega `.env` automaticamente; exporte as variáveis no shell ou informe-as com `-e`.

```sh
k6 run -e BASE_URL=http://localhost:3000 -e LOGIN_PATH=/auth/login -e REGISTER_PATH=/auth/register scenarios/closed-model.js
```

O login envia `email` e `password` e reutiliza o campo `token` da resposta como Bearer nas rotas protegidas. O cadastro envia `name`, `email` e `password` com dados únicos. Ajuste os campos caso a especificação OpenAPI detalhe um contrato diferente.

## Execução

```sh
npm run test:closed
npm run test:open
npm run test:all
```

### Gerar dashboard HTML

O k6 pode exportar um dashboard HTML autocontido ao final da execução. Com a pasta `reports` já criada, execute o perfil desejado:

```sh
K6_WEB_DASHBOARD=true \
K6_WEB_DASHBOARD_EXPORT=reports/dashboard-fechado.html \
npm run test:closed
```

Para gerar o relatório do perfil aberto:

```sh
K6_WEB_DASHBOARD=true \
K6_WEB_DASHBOARD_EXPORT=reports/dashboard-aberto.html \
npm run test:open
```

Após a execução, abra `reports/dashboard-fechado.html` ou `reports/dashboard-aberto.html` no navegador. Cada arquivo corresponde a uma execução; execute os perfis separadamente para gerar relatórios independentes.

Por padrão, cada cenário dura 50 segundos: ramp-up de 10s, sustentação de 30s e ramp-down de 10s. O perfil aberto inicia em 1 iteração/s e sobe até 2 iterações/s, com 20 VUs pré-alocados e limite de 150 VUs. O threshold padrão de latência é p95 abaixo de 2 segundos; `dropped_iterations` continua exigindo zero iterações descartadas. Para ajustar os parâmetros, passe valores como `k6 run -e MAX_VUS=50 -e RAMP_UP=5s -e HOLD=20s -e RAMP_DOWN=5s scenarios/closed-model.js` ou `k6 run -e TARGET_RATE=5 -e PRE_ALLOCATED_VUS=30 scenarios/open-model.js`.

## Onde cada conceito é usado

| Conceito | Onde está | Como funciona |
|---|---|---|
| Ramp-up e ramp-down (`stages`) | `scenarios/closed-model.js`, `scenarios/open-model.js` e `scenarios/all.js` | Os estágios sobem até a carga alvo, mantêm a carga por 30s e depois descem até zero. Por padrão, ramp-up e ramp-down duram 10s cada. Os tempos podem ser alterados com `RAMP_UP`, `HOLD` e `RAMP_DOWN`. |
| Think time (`sleep`) | Fluxos padrão dos arquivos em `scenarios/`; duração configurada em `lib/config.js` | Pausa entre operações simulando o tempo de reflexão do usuário. O padrão é 1s e pode ser alterado com `THINK_TIME`. |
| Checks | `lib/setup.js`, `lib/auth.js` e `lib/shop.js` | Conferem que `/status`, login e chamadas de catálogo, carrinho e cadastro responderam com sucesso; o login também verifica se recebeu token. Falhas são registradas em `api_errors`. |
| Thresholds | Opções `thresholds` em cada arquivo de `scenarios/` | Definem critérios para o resultado passar: taxa de falhas HTTP abaixo de 5%, p95 abaixo de 2s e, nos cenários abertos, zero `dropped_iterations`. |
| Função `setup` | `setup()` em `lib/setup.js`, exportada pelos arquivos em `scenarios/` | Executa antes das iterações dos VUs: verifica `/status`, autentica uma vez e disponibiliza o token para os cenários. |
| Dados únicos para cadastro | `registerUser()` em `lib/shop.js` | Gera nome, email e senha com timestamp, VU, iteração e componente aleatório antes de chamar `POST /auth/register`. |
| Token entre requests | `setup()` em `lib/setup.js`; `login()` em `lib/auth.js`; uso em `getCart()` em `lib/shop.js` | O login roda uma vez no setup. O token é retornado aos VUs e enviado como Bearer ao consultar `/cart`. |
| Variáveis de ambiente | `lib/config.js`, opções dos arquivos em `scenarios/` e `.env.example` | Configuram URL, rotas, credenciais, think time e carga. O k6 não lê `.env` automaticamente: exporte as variáveis no terminal ou passe cada uma com `-e NOME=valor`. |
| Massa externa / Data Driven Test | `data/search-terms.json` e `searchMass` em `lib/config.js` | `SharedArray` carrega os parâmetros de busca uma vez; `searchProducts()` escolhe uma combinação por iteração. |
| Métricas customizadas | `lib/metrics.js`, registradas em `lib/auth.js` e `lib/shop.js` | `api_errors` mede falhas, `created_users` conta cadastros bem-sucedidos e `business_request_duration` registra duração por operação. |
| Modelo fechado | `scenarios/closed-model.js` (`ramping-vus`) | Mantém uma quantidade configurada de VUs executando o fluxo. |
| Modelo aberto | `scenarios/open-model.js` (`ramping-arrival-rate`) | Controla a taxa de início das iterações, independentemente do tempo de resposta, com 1 iteração/s inicial e alvo padrão de 2 iterações/s. |
| Modularização | `lib/` e `scenarios/` | Autenticação, configuração, métricas e operações da API ficam em módulos separados dos cenários de carga. |

O script `all.js` executa ambos os perfis simultaneamente, portanto use `closed-model.js` e `open-model.js` em execuções separadas para comparar os resultados isoladamente.

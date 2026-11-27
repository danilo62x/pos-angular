# PDV / Angular

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

Sistema de PDV em Angular 19 + Tailwind: tela de venda (busca/leitura de produto, carrinho, pagamento dinheiro/cartão/pix com troco, comprovante), gestão de produtos e estoque (com alerta de mínimo), fornecedores, controle de caixa (abertura/fechamento, sangria/suprimento), relatórios e dashboard. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Tela de venda (PDV) com pagamento e troco
- Produtos e estoque com alerta de mínimo
- Controle de caixa: abertura, fechamento, sangria
- Relatórios e dashboard de vendas
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- PDV: Venda, pagamento e troco
- Produtos: Estoque e mínimo
- Caixa: Sessão e movimentos
- Dashboard: Vendas e mais vendidos

## Stack

- Angular 19
- TypeScript
- Tailwind CSS v4
- Transloco
- ApexCharts
- RxJS

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `caixa@loja.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/app/
├── components/  app, layout, pos, ui
├── core/  guards, services
├── data/
├── lib/
├── pages/  app, public
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/pos-react
- Vue 3: https://github.com/danilo62x/pos-vue3
- Laravel 11: https://github.com/danilo62x/pos-laravel
- HTML estático: https://github.com/danilo62x/pos-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.

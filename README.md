# Albion Profit Calculator

Ferramenta para calcular lucros no Albion Online - decide automaticamente se vale vender direto ou criar pedido de venda, e calcula lucro de refino em tempo real.

## 🚀 Como rodar

```bash
# Instalar dependências
npm install

# Rodar em desenvolvimento
npm run dev

# Build para produção
npm run build
```

## 📋 Funcionalidades

### 1. Calculadora de Venda
- Compara venda rápida vs pedido de venda
- Calcula todas as taxas (setup fee + sales tax)
- Recomenda a melhor estratégia
- Considera custo de ajustes de preço

### 2. Calculadora de Refino
- Busca preços em tempo real da API do Albion
- Calcula lucro considerando:
  - Bônus de cidade (+40%)
  - Focus points (+59%)
  - Resource Return Rate (RRR)
  - Taxas de mercado
- Mostra se vale a pena refinar

## 🎯 Como usar no Claude Code

1. Copie toda a pasta `albion-profit-calc` para seu VSCode
2. Abra o terminal no VSCode
3. Rode `npm install`
4. Rode `npm run dev`
5. Acesse http://localhost:5173

## 🔧 Próximas melhorias

- [ ] Comparar múltiplas cidades ao mesmo tempo
- [ ] Salvar itens favoritos
- [ ] Histórico de preços (gráfico)
- [ ] Notificações de oportunidades
- [ ] Calcular lucro de transporte entre cidades
- [ ] Dark/Light mode toggle

## 📚 Stack

- React 18
- Vite
- Albion Data Project API

## 🎮 Dicas de uso

1. **Para venda**: Coloque o preço que você quer vender e o melhor pedido de compra atual
2. **Para refino**: Escolha material, tier e cidade - a ferramenta busca preços automaticamente
3. Use Premium e Focus quando disponível para maximizar lucros

## 🐛 Debug

Se der erro de CORS, é normal - a API do Albion permite requisições diretas do navegador.

Se preços não aparecerem, pode ser que:
- Item não tem ordens ativas naquela cidade
- API está temporariamente fora do ar
- Nome do item está incorreto

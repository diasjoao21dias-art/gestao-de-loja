# Sistema ERP

## Visão Geral
Sistema ERP completo para gestão empresarial com funcionalidades de vendas, estoque, financeiro, PDV, e muito mais.

## Tecnologias
- **Frontend**: React + Vite
- **Backend**: Node.js + Express
- **Banco de Dados**: PostgreSQL (Neon)
- **ORM**: Drizzle ORM

## Estrutura do Projeto
```
├── client/              # Frontend React
│   ├── src/
│   │   ├── components/  # Componentes principais
│   │   ├── services/    # Serviços de exportação
│   │   └── utils/       # Utilitários
│   └── vite.config.js
├── server/              # Backend Node.js
│   ├── index.js         # Servidor principal
│   ├── schema.js        # Schema do banco de dados
│   ├── db.js            # Configuração do banco
│   └── auth.js          # Autenticação
└── package.json
```

## Funcionalidades Principais
- Dashboard com métricas
- Gestão de Clientes
- Gestão de Estoque
- PDV (Ponto de Venda)
- PDV Rápido
- Vendas
- Notas Fiscais
- Ordens de Serviço
- Financeiro
- Relatórios
- Etiquetas com código de barras
- Catálogos
- Campanhas
- Gestão de Equipe
- Configurações

## Como Executar
O projeto já está configurado e rodando! O workflow inicia automaticamente:
- Backend na porta 3000
- Frontend na porta 5000

### Comandos Disponíveis
```bash
npm run dev          # Inicia frontend e backend
npm run server       # Inicia apenas o backend
npm run client       # Inicia apenas o frontend
npm run db:push      # Sincroniza schema com banco de dados
node server/seed.js  # Popula banco de dados com dados iniciais
```

## Acesso ao Sistema
Para fazer login no sistema, use as seguintes credenciais:

**Email:** `admin@erp.com`  
**Senha:** `admin123`

⚠️ **Importante:** Altere a senha do administrador após o primeiro acesso através do módulo de Configurações.

## Banco de Dados
O projeto usa PostgreSQL com Drizzle ORM. As migrações são aplicadas automaticamente usando:
```bash
npm run db:push
```

O banco de dados já foi inicializado com:
- Usuário administrador
- Categorias de produtos (Smartphones, Acessórios, Tablets, Smartwatches)
- Marcas (Apple, Samsung, Xiaomi, Motorola, LG)
- Clientes de exemplo
- Categorias financeiras
- Configuração fiscal
- Modelos de etiquetas

## Configuração
- O sistema já está conectado ao banco de dados PostgreSQL do Replit
- A porta 5000 está configurada para o frontend (obrigatório no Replit)
- O proxy Vite está configurado para redirecionar `/api` e `/catalogo` para o backend
- JWT_SECRET configurado no arquivo `.env` para autenticação segura

## Última Atualização
Data: 24 de outubro de 2025  
Status: Sistema instalado, configurado e funcionando ✓

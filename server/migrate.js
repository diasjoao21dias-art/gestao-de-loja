import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import pg from 'pg';
import * as schema from './schema.js';

const { Pool } = pg;

async function runMigration() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  const db = drizzle(pool, { schema });

  console.log('Criando tabelas...');
  
  await pool.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto;`);
  
  await pool.query(`
    ALTER TABLE IF EXISTS produtos ADD COLUMN IF NOT EXISTS codigo VARCHAR(100);
    ALTER TABLE IF EXISTS produtos ADD COLUMN IF NOT EXISTS codigo_barras VARCHAR(100);
    ALTER TABLE IF EXISTS clientes ADD COLUMN IF NOT EXISTS data_nascimento TIMESTAMP;
  `);
  
  await pool.query(`
    BEGIN;
    
    CREATE TABLE IF NOT EXISTS usuarios (
      id SERIAL PRIMARY KEY,
      nome VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      senha VARCHAR(255) NOT NULL,
      cargo VARCHAR(100),
      permissoes JSON DEFAULT '{}'::json,
      ativo BOOLEAN DEFAULT true,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS categorias (
      id SERIAL PRIMARY KEY,
      nome VARCHAR(255) NOT NULL,
      descricao TEXT
    );

    CREATE TABLE IF NOT EXISTS marcas (
      id SERIAL PRIMARY KEY,
      nome VARCHAR(255) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS produtos (
      id SERIAL PRIMARY KEY,
      nome VARCHAR(255) NOT NULL,
      codigo VARCHAR(100),
      codigo_barras VARCHAR(100),
      categoria_id INTEGER REFERENCES categorias(id),
      marca_id INTEGER REFERENCES marcas(id),
      modelo VARCHAR(255),
      cor VARCHAR(100),
      armazenamento VARCHAR(100),
      imei VARCHAR(100) UNIQUE,
      preco DECIMAL(10, 2),
      quantidade INTEGER DEFAULT 0,
      fotos JSON DEFAULT '[]'::json,
      descricao TEXT,
      garantia_meses INTEGER DEFAULT 3,
      garantia_condicoes TEXT,
      ativo BOOLEAN DEFAULT true,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS clientes (
      id SERIAL PRIMARY KEY,
      nome VARCHAR(255) NOT NULL,
      tipo_pessoa VARCHAR(2),
      cpf VARCHAR(14),
      cnpj VARCHAR(18),
      telefone VARCHAR(20),
      email VARCHAR(255),
      data_nascimento TIMESTAMP,
      endereco TEXT,
      cep VARCHAR(10),
      bairro VARCHAR(100),
      cidade VARCHAR(100),
      estado VARCHAR(2),
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS caixas (
      id SERIAL PRIMARY KEY,
      usuario_id INTEGER REFERENCES usuarios(id) NOT NULL,
      valor_inicial DECIMAL(10, 2) NOT NULL,
      valor_final DECIMAL(10, 2),
      status VARCHAR(20) DEFAULT 'aberto',
      data_abertura TIMESTAMP DEFAULT NOW(),
      data_fechamento TIMESTAMP,
      observacoes_abertura TEXT,
      observacoes_fechamento TEXT
    );

    CREATE TABLE IF NOT EXISTS vendas (
      id SERIAL PRIMARY KEY,
      cliente_id INTEGER REFERENCES clientes(id),
      usuario_id INTEGER REFERENCES usuarios(id),
      caixa_id INTEGER REFERENCES caixas(id),
      total DECIMAL(10, 2) NOT NULL,
      valor_total DECIMAL(10, 2),
      desconto DECIMAL(10, 2) DEFAULT 0,
      valor_desconto DECIMAL(10, 2) DEFAULT 0,
      valor_final DECIMAL(10, 2) NOT NULL,
      status VARCHAR(50) DEFAULT 'concluida',
      forma_pagamento VARCHAR(100),
      observacoes TEXT,
      data_venda TIMESTAMP DEFAULT NOW(),
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS movimentacoes_caixa (
      id SERIAL PRIMARY KEY,
      caixa_id INTEGER REFERENCES caixas(id) NOT NULL,
      usuario_id INTEGER REFERENCES usuarios(id) NOT NULL,
      tipo VARCHAR(20) NOT NULL,
      valor DECIMAL(10, 2) NOT NULL,
      descricao TEXT,
      venda_id INTEGER REFERENCES vendas(id),
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS vendas_itens (
      id SERIAL PRIMARY KEY,
      venda_id INTEGER REFERENCES vendas(id),
      produto_id INTEGER REFERENCES produtos(id),
      quantidade INTEGER NOT NULL,
      preco_unitario DECIMAL(10, 2) NOT NULL,
      subtotal DECIMAL(10, 2) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS vendas_pagamentos (
      id SERIAL PRIMARY KEY,
      venda_id INTEGER REFERENCES vendas(id),
      forma_pagamento VARCHAR(100) NOT NULL,
      valor DECIMAL(10, 2) NOT NULL,
      produto_troca_id INTEGER REFERENCES produtos(id),
      observacoes TEXT
    );

    CREATE TABLE IF NOT EXISTS ordens_servico (
      id SERIAL PRIMARY KEY,
      numero_os VARCHAR(50),
      cliente_id INTEGER REFERENCES clientes(id),
      usuario_id INTEGER REFERENCES usuarios(id),
      produto_descricao TEXT NOT NULL,
      imei VARCHAR(100),
      checklist_entrada JSON DEFAULT '{}'::json,
      checklist_saida JSON DEFAULT '{}'::json,
      servicos_descricao TEXT,
      valor_servico DECIMAL(10, 2),
      status VARCHAR(50) DEFAULT 'aberta',
      garantia_meses INTEGER DEFAULT 3,
      garantia_condicoes TEXT,
      observacoes TEXT,
      data_entrada TIMESTAMP DEFAULT NOW(),
      data_previsao TIMESTAMP,
      data_conclusao TIMESTAMP,
      data_saida TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS ordens_servico_pagamentos (
      id SERIAL PRIMARY KEY,
      ordem_servico_id INTEGER REFERENCES ordens_servico(id),
      forma_pagamento VARCHAR(100) NOT NULL,
      valor DECIMAL(10, 2) NOT NULL,
      data_pagamento TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS catalogos (
      id SERIAL PRIMARY KEY,
      uuid UUID DEFAULT gen_random_uuid() UNIQUE,
      nome VARCHAR(255) NOT NULL,
      descricao TEXT,
      produtos_ids JSON DEFAULT '[]'::json,
      ativo BOOLEAN DEFAULT true,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS unidades (
      id SERIAL PRIMARY KEY,
      nome VARCHAR(255) NOT NULL,
      endereco TEXT,
      telefone VARCHAR(20),
      responsavel VARCHAR(255),
      ativo BOOLEAN DEFAULT true,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS categorias_financeiras (
      id SERIAL PRIMARY KEY,
      nome VARCHAR(255) NOT NULL,
      tipo VARCHAR(50) NOT NULL,
      descricao TEXT
    );

    CREATE TABLE IF NOT EXISTS contas_pagar (
      id SERIAL PRIMARY KEY,
      descricao TEXT NOT NULL,
      categoria_id INTEGER REFERENCES categorias_financeiras(id),
      valor DECIMAL(10, 2) NOT NULL,
      data_vencimento TIMESTAMP NOT NULL,
      data_pagamento TIMESTAMP,
      status VARCHAR(50) DEFAULT 'pendente',
      fornecedor VARCHAR(255),
      observacoes TEXT,
      unidade_id INTEGER REFERENCES unidades(id),
      usuario_id INTEGER REFERENCES usuarios(id),
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS contas_receber (
      id SERIAL PRIMARY KEY,
      descricao TEXT NOT NULL,
      categoria_id INTEGER REFERENCES categorias_financeiras(id),
      valor DECIMAL(10, 2) NOT NULL,
      data_vencimento TIMESTAMP NOT NULL,
      data_recebimento TIMESTAMP,
      status VARCHAR(50) DEFAULT 'pendente',
      cliente_id INTEGER REFERENCES clientes(id),
      venda_id INTEGER REFERENCES vendas(id),
      ordem_servico_id INTEGER REFERENCES ordens_servico(id),
      observacoes TEXT,
      unidade_id INTEGER REFERENCES unidades(id),
      usuario_id INTEGER REFERENCES usuarios(id),
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS fluxo_caixa (
      id SERIAL PRIMARY KEY,
      tipo VARCHAR(50) NOT NULL,
      descricao TEXT NOT NULL,
      valor DECIMAL(10, 2) NOT NULL,
      data TIMESTAMP NOT NULL,
      categoria_id INTEGER REFERENCES categorias_financeiras(id),
      conta_pagar_id INTEGER REFERENCES contas_pagar(id),
      conta_receber_id INTEGER REFERENCES contas_receber(id),
      forma_pagamento VARCHAR(100),
      unidade_id INTEGER REFERENCES unidades(id),
      usuario_id INTEGER REFERENCES usuarios(id),
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS config_empresa (
      id SERIAL PRIMARY KEY,
      nome_fantasia VARCHAR(255),
      razao_social VARCHAR(255),
      cnpj VARCHAR(18),
      inscricao_estadual VARCHAR(50),
      inscricao_municipal VARCHAR(50),
      telefone VARCHAR(20),
      email VARCHAR(255),
      site VARCHAR(255),
      cep VARCHAR(10),
      logradouro VARCHAR(255),
      numero VARCHAR(20),
      complemento VARCHAR(100),
      bairro VARCHAR(100),
      cidade VARCHAR(100),
      estado VARCHAR(2),
      logo_url TEXT,
      nome_exibicao_login VARCHAR(255),
      atualizado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS config_fiscal (
      id SERIAL PRIMARY KEY,
      regime_tributario VARCHAR(50),
      aliquota_icms DECIMAL(5, 2),
      aliquota_iss DECIMAL(5, 2),
      aliquota_pis DECIMAL(5, 2),
      aliquota_cofins DECIMAL(5, 2),
      certificado_digital TEXT,
      senha_certificado VARCHAR(255),
      nfe_producao BOOLEAN DEFAULT false,
      serie_nfe VARCHAR(10),
      proximo_numero_nfe INTEGER DEFAULT 1,
      focus_nfe_api_key TEXT,
      focus_nfe_ambiente VARCHAR(20) DEFAULT 'homologacao',
      atualizado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS config_produtos (
      id SERIAL PRIMARY KEY,
      unidade_medida_padrao VARCHAR(50),
      estoque_minimo_padrao INTEGER DEFAULT 5,
      margem_lucro_padrao DECIMAL(5, 2),
      garantia_meses_padrao INTEGER DEFAULT 3,
      permitir_estoque_negativo BOOLEAN DEFAULT false,
      controlar_por_imei BOOLEAN DEFAULT true,
      atualizado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS config_ordem_servico (
      id SERIAL PRIMARY KEY,
      garantia_padrao INTEGER DEFAULT 3,
      status_padrao VARCHAR(50) DEFAULT 'aberta',
      status_personalizados JSON DEFAULT '[]'::json,
      checklist_entrada_padrao JSON DEFAULT '[]'::json,
      checklist_saida_padrao JSON DEFAULT '[]'::json,
      termos_condicoes TEXT,
      prazo_entrega_padrao INTEGER DEFAULT 7,
      atualizado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS config_clientes (
      id SERIAL PRIMARY KEY,
      cpf_obrigatorio BOOLEAN DEFAULT false,
      telefone_obrigatorio BOOLEAN DEFAULT true,
      email_obrigatorio BOOLEAN DEFAULT false,
      endereco_obrigatorio BOOLEAN DEFAULT false,
      campos_personalizados JSON DEFAULT '[]'::json,
      categorias_cliente JSON DEFAULT '[]'::json,
      atualizado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS config_financeiro (
      id SERIAL PRIMARY KEY,
      formas_pagamento JSON DEFAULT '["Dinheiro", "Cartão Débito", "Cartão Crédito", "PIX", "Boleto"]'::json,
      taxa_cartao_debito DECIMAL(5, 2) DEFAULT 0,
      taxa_cartao_credito DECIMAL(5, 2) DEFAULT 0,
      taxa_pix DECIMAL(5, 2) DEFAULT 0,
      taxa_boleto DECIMAL(5, 2) DEFAULT 0,
      juros_mensal_atraso DECIMAL(5, 2) DEFAULT 0,
      multa_atraso DECIMAL(5, 2) DEFAULT 0,
      desconto_maximo DECIMAL(5, 2) DEFAULT 0,
      integracao_bancaria BOOLEAN DEFAULT false,
      chave_pix_empresa VARCHAR(255),
      atualizado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS config_uploads (
      id SERIAL PRIMARY KEY,
      tamanho_maximo_mb INTEGER DEFAULT 5,
      formatos_permitidos JSON DEFAULT '["jpg", "jpeg", "png", "pdf"]'::json,
      local_armazenamento VARCHAR(50) DEFAULT 'local',
      url_base VARCHAR(255),
      atualizado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS fornecedores (
      id SERIAL PRIMARY KEY,
      nome VARCHAR(255) NOT NULL,
      razao_social VARCHAR(255),
      cnpj VARCHAR(18),
      inscricao_estadual VARCHAR(50),
      telefone VARCHAR(20),
      email VARCHAR(255),
      endereco TEXT,
      observacoes TEXT,
      ativo BOOLEAN DEFAULT true,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS notas_fiscais_emitidas (
      id SERIAL PRIMARY KEY,
      tipo VARCHAR(20) NOT NULL,
      numero VARCHAR(50),
      serie VARCHAR(10),
      chave_acesso VARCHAR(44),
      venda_id INTEGER REFERENCES vendas(id),
      ordem_servico_id INTEGER REFERENCES ordens_servico(id),
      cliente_id INTEGER REFERENCES clientes(id),
      usuario_id INTEGER REFERENCES usuarios(id),
      valor DECIMAL(10, 2) NOT NULL,
      status VARCHAR(50) DEFAULT 'processando',
      ambiente VARCHAR(20) DEFAULT 'homologacao',
      protocolo VARCHAR(50),
      xml_envio TEXT,
      xml_retorno TEXT,
      link_danfe TEXT,
      link_xml TEXT,
      mensagem_erro TEXT,
      data_emissao TIMESTAMP,
      data_cancelamento TIMESTAMP,
      motivo_cancelamento TEXT,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS notas_fiscais_entrada (
      id SERIAL PRIMARY KEY,
      fornecedor_id INTEGER REFERENCES fornecedores(id),
      usuario_id INTEGER REFERENCES usuarios(id),
      numero VARCHAR(50) NOT NULL,
      serie VARCHAR(10),
      chave_acesso VARCHAR(44),
      data_emissao TIMESTAMP NOT NULL,
      data_entrada TIMESTAMP DEFAULT NOW(),
      valor_total DECIMAL(10, 2) NOT NULL,
      valor_produtos DECIMAL(10, 2),
      valor_frete DECIMAL(10, 2) DEFAULT 0,
      valor_seguro DECIMAL(10, 2) DEFAULT 0,
      valor_desconto DECIMAL(10, 2) DEFAULT 0,
      valor_outras_despesas DECIMAL(10, 2) DEFAULT 0,
      observacoes TEXT,
      xml_nota TEXT,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS notas_fiscais_entrada_itens (
      id SERIAL PRIMARY KEY,
      nota_entrada_id INTEGER REFERENCES notas_fiscais_entrada(id),
      produto_id INTEGER REFERENCES produtos(id),
      descricao VARCHAR(255) NOT NULL,
      quantidade DECIMAL(10, 3) NOT NULL,
      valor_unitario DECIMAL(10, 2) NOT NULL,
      valor_total DECIMAL(10, 2) NOT NULL,
      ncm VARCHAR(10),
      cfop VARCHAR(4),
      unidade VARCHAR(10)
    );

    CREATE TABLE IF NOT EXISTS modelos_etiquetas (
      id SERIAL PRIMARY KEY,
      nome VARCHAR(255) NOT NULL,
      descricao TEXT,
      largura DECIMAL(5, 2) DEFAULT 50,
      altura DECIMAL(5, 2) DEFAULT 30,
      margens JSON DEFAULT '{"top": 5, "right": 5, "bottom": 5, "left": 5}'::json,
      campos JSON DEFAULT '[]'::json,
      incluir_codigo_barras BOOLEAN DEFAULT true,
      incluir_qr_code BOOLEAN DEFAULT false,
      qr_code_posicao JSONB,
      qr_code_tamanho JSONB,
      barcode_posicao JSONB,
      barcode_tamanho JSONB,
      padrao BOOLEAN DEFAULT false,
      ativo BOOLEAN DEFAULT true,
      criado_em TIMESTAMP DEFAULT NOW()
    );
    
    -- Adicionar colunas de tamanho caso a tabela já exista sem elas
    ALTER TABLE modelos_etiquetas ADD COLUMN IF NOT EXISTS qr_code_tamanho JSONB;
    ALTER TABLE modelos_etiquetas ADD COLUMN IF NOT EXISTS barcode_tamanho JSONB;

    CREATE TABLE IF NOT EXISTS movimentacoes_estoque (
      id SERIAL PRIMARY KEY,
      produto_id INTEGER REFERENCES produtos(id) NOT NULL,
      tipo_movimentacao VARCHAR(50) NOT NULL,
      quantidade INTEGER NOT NULL,
      quantidade_anterior INTEGER NOT NULL,
      quantidade_nova INTEGER NOT NULL,
      usuario_id INTEGER REFERENCES usuarios(id) NOT NULL,
      nota_entrada_id INTEGER REFERENCES notas_fiscais_entrada(id),
      venda_id INTEGER REFERENCES vendas(id),
      ordem_servico_id INTEGER REFERENCES ordens_servico(id),
      observacao TEXT,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS campanhas (
      id SERIAL PRIMARY KEY,
      nome VARCHAR(255) NOT NULL,
      tipo VARCHAR(50) NOT NULL,
      descricao TEXT,
      desconto_percentual DECIMAL(5, 2),
      desconto_valor DECIMAL(10, 2),
      cupom_codigo VARCHAR(50),
      data_inicio TIMESTAMP NOT NULL,
      data_fim TIMESTAMP NOT NULL,
      dias_antes_aniversario INTEGER DEFAULT 0,
      dias_depois_aniversario INTEGER DEFAULT 7,
      ativo BOOLEAN DEFAULT true,
      mensagem TEXT,
      enviados INTEGER DEFAULT 0,
      utilizados INTEGER DEFAULT 0,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS campanhas_envios (
      id SERIAL PRIMARY KEY,
      campanha_id INTEGER REFERENCES campanhas(id) NOT NULL,
      cliente_id INTEGER REFERENCES clientes(id) NOT NULL,
      data_envio TIMESTAMP DEFAULT NOW(),
      data_utilizacao TIMESTAMP,
      venda_id INTEGER REFERENCES vendas(id),
      status VARCHAR(50) DEFAULT 'enviado'
    );

    -- MÓDULO DE COMPRAS
    CREATE TABLE IF NOT EXISTS compras (
      id SERIAL PRIMARY KEY,
      fornecedor_id INTEGER REFERENCES fornecedores(id) NOT NULL,
      usuario_id INTEGER REFERENCES usuarios(id) NOT NULL,
      numero_compra VARCHAR(50),
      data_compra TIMESTAMP DEFAULT NOW(),
      data_entrega TIMESTAMP,
      status VARCHAR(50) DEFAULT 'pendente',
      valor_total DECIMAL(10, 2) NOT NULL,
      valor_frete DECIMAL(10, 2) DEFAULT 0,
      valor_desconto DECIMAL(10, 2) DEFAULT 0,
      valor_final DECIMAL(10, 2) NOT NULL,
      forma_pagamento VARCHAR(100),
      observacoes TEXT,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS compras_itens (
      id SERIAL PRIMARY KEY,
      compra_id INTEGER REFERENCES compras(id) NOT NULL,
      produto_id INTEGER REFERENCES produtos(id),
      descricao VARCHAR(255) NOT NULL,
      quantidade DECIMAL(10, 3) NOT NULL,
      quantidade_recebida DECIMAL(10, 3) DEFAULT 0,
      valor_unitario DECIMAL(10, 2) NOT NULL,
      valor_total DECIMAL(10, 2) NOT NULL
    );

    -- MÓDULO CRM
    CREATE TABLE IF NOT EXISTS crm_atividades (
      id SERIAL PRIMARY KEY,
      cliente_id INTEGER REFERENCES clientes(id) NOT NULL,
      usuario_id INTEGER REFERENCES usuarios(id) NOT NULL,
      tipo VARCHAR(50) NOT NULL,
      assunto VARCHAR(255) NOT NULL,
      descricao TEXT,
      data_atividade TIMESTAMP DEFAULT NOW(),
      data_lembrete TIMESTAMP,
      status VARCHAR(50) DEFAULT 'concluida',
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS crm_segmentos (
      id SERIAL PRIMARY KEY,
      nome VARCHAR(255) NOT NULL,
      descricao TEXT,
      cor VARCHAR(20),
      regras JSON DEFAULT '[]'::json,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS crm_clientes_segmentos (
      id SERIAL PRIMARY KEY,
      cliente_id INTEGER REFERENCES clientes(id) NOT NULL,
      segmento_id INTEGER REFERENCES crm_segmentos(id) NOT NULL,
      data_inclusao TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS crm_fidelidade (
      id SERIAL PRIMARY KEY,
      cliente_id INTEGER REFERENCES clientes(id) NOT NULL UNIQUE,
      pontos_atuais INTEGER DEFAULT 0,
      pontos_acumulados INTEGER DEFAULT 0,
      pontos_resgatados INTEGER DEFAULT 0,
      nivel VARCHAR(50) DEFAULT 'bronze',
      data_ultima_compra TIMESTAMP,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS crm_fidelidade_historico (
      id SERIAL PRIMARY KEY,
      cliente_id INTEGER REFERENCES clientes(id) NOT NULL,
      tipo VARCHAR(50) NOT NULL,
      pontos INTEGER NOT NULL,
      descricao TEXT,
      venda_id INTEGER REFERENCES vendas(id),
      usuario_id INTEGER REFERENCES usuarios(id),
      criado_em TIMESTAMP DEFAULT NOW()
    );

    -- CUPONS E PROMOÇÕES
    CREATE TABLE IF NOT EXISTS cupons (
      id SERIAL PRIMARY KEY,
      codigo VARCHAR(50) NOT NULL UNIQUE,
      descricao TEXT,
      tipo VARCHAR(50) NOT NULL,
      valor DECIMAL(10, 2) NOT NULL,
      valor_minimo DECIMAL(10, 2) DEFAULT 0,
      usos_por_cliente INTEGER DEFAULT 1,
      usos_total INTEGER,
      usos_atuais INTEGER DEFAULT 0,
      data_inicio TIMESTAMP NOT NULL,
      data_fim TIMESTAMP NOT NULL,
      ativo BOOLEAN DEFAULT true,
      produtos_ids JSON DEFAULT '[]'::json,
      categorias_ids JSON DEFAULT '[]'::json,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS cupons_usos (
      id SERIAL PRIMARY KEY,
      cupom_id INTEGER REFERENCES cupons(id) NOT NULL,
      cliente_id INTEGER REFERENCES clientes(id) NOT NULL,
      venda_id INTEGER REFERENCES vendas(id) NOT NULL,
      valor_desconto DECIMAL(10, 2) NOT NULL,
      data_uso TIMESTAMP DEFAULT NOW()
    );

    -- TRANSFERÊNCIAS ENTRE LOJAS
    CREATE TABLE IF NOT EXISTS transferencias_estoque (
      id SERIAL PRIMARY KEY,
      unidade_origem_id INTEGER REFERENCES unidades(id) NOT NULL,
      unidade_destino_id INTEGER REFERENCES unidades(id) NOT NULL,
      usuario_id INTEGER REFERENCES usuarios(id) NOT NULL,
      numero_transferencia VARCHAR(50),
      status VARCHAR(50) DEFAULT 'pendente',
      data_saida TIMESTAMP,
      data_recebimento TIMESTAMP,
      observacoes TEXT,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS transferencias_estoque_itens (
      id SERIAL PRIMARY KEY,
      transferencia_id INTEGER REFERENCES transferencias_estoque(id) NOT NULL,
      produto_id INTEGER REFERENCES produtos(id) NOT NULL,
      quantidade INTEGER NOT NULL,
      quantidade_recebida INTEGER DEFAULT 0
    );

    -- PEÇAS PARA ORDENS DE SERVIÇO
    CREATE TABLE IF NOT EXISTS pecas (
      id SERIAL PRIMARY KEY,
      nome VARCHAR(255) NOT NULL,
      codigo VARCHAR(100),
      descricao TEXT,
      preco_custo DECIMAL(10, 2),
      preco_venda DECIMAL(10, 2),
      quantidade INTEGER DEFAULT 0,
      estoque_minimo INTEGER DEFAULT 0,
      fornecedor_id INTEGER REFERENCES fornecedores(id),
      ativo BOOLEAN DEFAULT true,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS ordens_servico_pecas (
      id SERIAL PRIMARY KEY,
      ordem_servico_id INTEGER REFERENCES ordens_servico(id) NOT NULL,
      peca_id INTEGER REFERENCES pecas(id) NOT NULL,
      quantidade INTEGER NOT NULL,
      valor_unitario DECIMAL(10, 2) NOT NULL,
      valor_total DECIMAL(10, 2) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS ordens_servico_fotos (
      id SERIAL PRIMARY KEY,
      ordem_servico_id INTEGER REFERENCES ordens_servico(id) NOT NULL,
      tipo VARCHAR(50) NOT NULL,
      url_foto TEXT NOT NULL,
      descricao TEXT,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS ordens_servico_orcamentos (
      id SERIAL PRIMARY KEY,
      ordem_servico_id INTEGER REFERENCES ordens_servico(id) NOT NULL,
      descricao TEXT NOT NULL,
      valor_mao_obra DECIMAL(10, 2) NOT NULL,
      valor_pecas DECIMAL(10, 2) DEFAULT 0,
      valor_total DECIMAL(10, 2) NOT NULL,
      status VARCHAR(50) DEFAULT 'pendente',
      data_aprovacao TIMESTAMP,
      data_rejeicao TIMESTAMP,
      motivo_rejeicao TEXT,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    -- PARCELAMENTOS
    CREATE TABLE IF NOT EXISTS parcelamentos (
      id SERIAL PRIMARY KEY,
      tipo VARCHAR(50) NOT NULL,
      referencia_id INTEGER NOT NULL,
      cliente_id INTEGER REFERENCES clientes(id),
      valor_total DECIMAL(10, 2) NOT NULL,
      numero_parcelas INTEGER NOT NULL,
      forma_pagamento VARCHAR(100),
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS parcelas (
      id SERIAL PRIMARY KEY,
      parcelamento_id INTEGER REFERENCES parcelamentos(id) NOT NULL,
      numero_parcela INTEGER NOT NULL,
      valor_parcela DECIMAL(10, 2) NOT NULL,
      valor_juros DECIMAL(10, 2) DEFAULT 0,
      valor_multa DECIMAL(10, 2) DEFAULT 0,
      valor_total DECIMAL(10, 2) NOT NULL,
      data_vencimento TIMESTAMP NOT NULL,
      data_pagamento TIMESTAMP,
      status VARCHAR(50) DEFAULT 'pendente',
      forma_pagamento VARCHAR(100),
      observacoes TEXT
    );

    -- COMISSÕES E METAS
    CREATE TABLE IF NOT EXISTS comissoes (
      id SERIAL PRIMARY KEY,
      usuario_id INTEGER REFERENCES usuarios(id) NOT NULL,
      tipo VARCHAR(50) NOT NULL,
      referencia_id INTEGER NOT NULL,
      valor_base DECIMAL(10, 2) NOT NULL,
      percentual_comissao DECIMAL(5, 2) NOT NULL,
      valor_comissao DECIMAL(10, 2) NOT NULL,
      status VARCHAR(50) DEFAULT 'pendente',
      data_pagamento TIMESTAMP,
      observacoes TEXT,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS metas_vendas (
      id SERIAL PRIMARY KEY,
      usuario_id INTEGER REFERENCES usuarios(id),
      tipo VARCHAR(50) NOT NULL,
      periodo VARCHAR(50) NOT NULL,
      mes_referencia INTEGER,
      ano_referencia INTEGER NOT NULL,
      valor_meta DECIMAL(10, 2) NOT NULL,
      valor_alcancado DECIMAL(10, 2) DEFAULT 0,
      quantidade_meta INTEGER,
      quantidade_alcancada INTEGER DEFAULT 0,
      bonus_porcentagem DECIMAL(5, 2) DEFAULT 0,
      bonus_valor DECIMAL(10, 2) DEFAULT 0,
      status VARCHAR(50) DEFAULT 'ativa',
      criado_em TIMESTAMP DEFAULT NOW()
    );

    -- INVENTÁRIO
    CREATE TABLE IF NOT EXISTS inventarios (
      id SERIAL PRIMARY KEY,
      unidade_id INTEGER REFERENCES unidades(id),
      usuario_id INTEGER REFERENCES usuarios(id) NOT NULL,
      data_inicio TIMESTAMP DEFAULT NOW(),
      data_fim TIMESTAMP,
      status VARCHAR(50) DEFAULT 'em_andamento',
      observacoes TEXT,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS inventarios_itens (
      id SERIAL PRIMARY KEY,
      inventario_id INTEGER REFERENCES inventarios(id) NOT NULL,
      produto_id INTEGER REFERENCES produtos(id) NOT NULL,
      quantidade_sistema INTEGER NOT NULL,
      quantidade_contada INTEGER NOT NULL,
      diferenca INTEGER NOT NULL,
      observacoes TEXT
    );

    -- CAMPOS PERSONALIZADOS PARA PRODUTOS
    CREATE TABLE IF NOT EXISTS campos_personalizados (
      id SERIAL PRIMARY KEY,
      nome VARCHAR(255) NOT NULL,
      tipo VARCHAR(50) NOT NULL,
      opcoes JSON DEFAULT '[]'::json,
      obrigatorio BOOLEAN DEFAULT false,
      ordem INTEGER DEFAULT 0,
      ativo BOOLEAN DEFAULT true,
      criado_em TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS valores_campos_personalizados (
      id SERIAL PRIMARY KEY,
      produto_id INTEGER REFERENCES produtos(id) NOT NULL,
      campo_id INTEGER REFERENCES campos_personalizados(id) NOT NULL,
      valor TEXT
    );
    
    COMMIT;
  `);

  console.log('Tabelas criadas com sucesso!');
  
  await pool.end();
  process.exit(0);
}

runMigration().catch((err) => {
  console.error('Erro ao criar tabelas:', err);
  process.exit(1);
});

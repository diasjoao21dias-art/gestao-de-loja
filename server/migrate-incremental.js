import pg from 'pg';

const { Pool } = pg;

async function runIncrementalMigration() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  console.log('🔄 Iniciando migração incremental (preserva dados)...\n');

  try {
    await pool.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'clientes' AND column_name = 'tipo_pessoa'
        ) THEN
          ALTER TABLE clientes ADD COLUMN tipo_pessoa VARCHAR(2);
          RAISE NOTICE 'Adicionado: clientes.tipo_pessoa';
        ELSE
          RAISE NOTICE 'Já existe: clientes.tipo_pessoa';
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'vendas' AND column_name = 'valor_total'
        ) THEN
          ALTER TABLE vendas ADD COLUMN valor_total DECIMAL(10, 2);
          RAISE NOTICE 'Adicionado: vendas.valor_total';
        ELSE
          RAISE NOTICE 'Já existe: vendas.valor_total';
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'vendas' AND column_name = 'valor_desconto'
        ) THEN
          ALTER TABLE vendas ADD COLUMN valor_desconto DECIMAL(10, 2) DEFAULT 0;
          RAISE NOTICE 'Adicionado: vendas.valor_desconto';
        ELSE
          RAISE NOTICE 'Já existe: vendas.valor_desconto';
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'vendas' AND column_name = 'forma_pagamento'
        ) THEN
          ALTER TABLE vendas ADD COLUMN forma_pagamento VARCHAR(100);
          RAISE NOTICE 'Adicionado: vendas.forma_pagamento';
        ELSE
          RAISE NOTICE 'Já existe: vendas.forma_pagamento';
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'vendas' AND column_name = 'data_venda'
        ) THEN
          ALTER TABLE vendas ADD COLUMN data_venda TIMESTAMP DEFAULT NOW();
          RAISE NOTICE 'Adicionado: vendas.data_venda';
        ELSE
          RAISE NOTICE 'Já existe: vendas.data_venda';
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'ordens_servico' AND column_name = 'numero_os'
        ) THEN
          ALTER TABLE ordens_servico ADD COLUMN numero_os VARCHAR(50);
          RAISE NOTICE 'Adicionado: ordens_servico.numero_os';
        ELSE
          RAISE NOTICE 'Já existe: ordens_servico.numero_os';
        END IF;

        IF NOT EXISTS (
          SELECT 1 FROM information_schema.columns 
          WHERE table_name = 'ordens_servico' AND column_name = 'data_saida'
        ) THEN
          ALTER TABLE ordens_servico ADD COLUMN data_saida TIMESTAMP;
          RAISE NOTICE 'Adicionado: ordens_servico.data_saida';
        ELSE
          RAISE NOTICE 'Já existe: ordens_servico.data_saida';
        END IF;

      END $$;
    `);

    console.log('\n✅ Migração incremental concluída com sucesso!');
    console.log('📊 Todos os dados existentes foram preservados.\n');

  } catch (error) {
    console.error('❌ Erro na migração incremental:', error);
    throw error;
  } finally {
    await pool.end();
  }
}

runIncrementalMigration()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Erro fatal:', err);
    process.exit(1);
  });

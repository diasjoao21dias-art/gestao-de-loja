import 'dotenv/config';
import { db } from './db.js';
import { sql } from 'drizzle-orm';

async function addIndexes() {
  console.log('🔧 Adicionando índices ao banco de dados para melhor performance...\n');

  try {
    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);`);
    console.log('✅ Índice criado em usuarios.email');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_usuarios_ativo ON usuarios(ativo);`);
    console.log('✅ Índice criado em usuarios.ativo');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_produtos_categoria ON produtos(categoria_id);`);
    console.log('✅ Índice criado em produtos.categoria_id');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_produtos_marca ON produtos(marca_id);`);
    console.log('✅ Índice criado em produtos.marca_id');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_produtos_ativo ON produtos(ativo);`);
    console.log('✅ Índice criado em produtos.ativo');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_produtos_imei ON produtos(imei);`);
    console.log('✅ Índice criado em produtos.imei');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_clientes_cpf ON clientes(cpf);`);
    console.log('✅ Índice criado em clientes.cpf');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_clientes_cnpj ON clientes(cnpj);`);
    console.log('✅ Índice criado em clientes.cnpj');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_clientes_telefone ON clientes(telefone);`);
    console.log('✅ Índice criado em clientes.telefone');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_vendas_cliente ON vendas(cliente_id);`);
    console.log('✅ Índice criado em vendas.cliente_id');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_vendas_usuario ON vendas(usuario_id);`);
    console.log('✅ Índice criado em vendas.usuario_id');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_vendas_caixa ON vendas(caixa_id);`);
    console.log('✅ Índice criado em vendas.caixa_id');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_vendas_status ON vendas(status);`);
    console.log('✅ Índice criado em vendas.status');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_vendas_criado_em ON vendas(criado_em);`);
    console.log('✅ Índice criado em vendas.criado_em');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_vendas_itens_venda ON vendas_itens(venda_id);`);
    console.log('✅ Índice criado em vendas_itens.venda_id');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_vendas_itens_produto ON vendas_itens(produto_id);`);
    console.log('✅ Índice criado em vendas_itens.produto_id');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_ordens_servico_cliente ON ordens_servico(cliente_id);`);
    console.log('✅ Índice criado em ordens_servico.cliente_id');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_ordens_servico_usuario ON ordens_servico(usuario_id);`);
    console.log('✅ Índice criado em ordens_servico.usuario_id');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_ordens_servico_status ON ordens_servico(status);`);
    console.log('✅ Índice criado em ordens_servico.status');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_ordens_servico_data_entrada ON ordens_servico(data_entrada);`);
    console.log('✅ Índice criado em ordens_servico.data_entrada');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_caixas_usuario ON caixas(usuario_id);`);
    console.log('✅ Índice criado em caixas.usuario_id');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_caixas_status ON caixas(status);`);
    console.log('✅ Índice criado em caixas.status');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_contas_pagar_status ON contas_pagar(status);`);
    console.log('✅ Índice criado em contas_pagar.status');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_contas_pagar_vencimento ON contas_pagar(data_vencimento);`);
    console.log('✅ Índice criado em contas_pagar.data_vencimento');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_contas_receber_status ON contas_receber(status);`);
    console.log('✅ Índice criado em contas_receber.status');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_contas_receber_vencimento ON contas_receber(data_vencimento);`);
    console.log('✅ Índice criado em contas_receber.data_vencimento');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_movimentacoes_caixa_caixa ON movimentacoes_caixa(caixa_id);`);
    console.log('✅ Índice criado em movimentacoes_caixa.caixa_id');

    await db.execute(sql`CREATE INDEX IF NOT EXISTS idx_catalogos_uuid ON catalogos(uuid);`);
    console.log('✅ Índice criado em catalogos.uuid');

    console.log('\n🎉 Todos os índices foram criados com sucesso!');
    console.log('⚡ As queries do sistema agora serão muito mais rápidas!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao criar índices:', error);
    process.exit(1);
  }
}

addIndexes();

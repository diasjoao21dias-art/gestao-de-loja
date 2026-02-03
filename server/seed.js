import bcrypt from 'bcryptjs';
import { db } from './db.js';
import * as schema from './schema.js';
import { eq } from 'drizzle-orm';

async function seed() {
  console.log('🌱 Iniciando seed do banco de dados...\n');

  try {
    const existingUsers = await db.select().from(schema.usuarios).limit(1);
    
    if (existingUsers.length === 0) {
      const senhaHash = await bcrypt.hash('admin123', 10);
      
      await db.insert(schema.usuarios).values({
        nome: 'Administrador',
        email: 'admin@erp.com',
        senha: senhaHash,
        cargo: 'Administrador',
        permissoes: {
          dashboard: true,
          vendas: true,
          pdv: true,
          clientes: true,
          ordens_servico: true,
          estoque: true,
          notas_fiscais: true,
          financeiro: true,
          relatorios: true,
          etiquetas: true,
          equipe: true,
          catalogos: true,
          campanhas: true,
          configuracoes: true
        },
        ativo: true
      });

      console.log('✅ Usuário administrador criado:');
      console.log('   Email: admin@erp.com');
      console.log('   Senha: admin123\n');
    } else {
      console.log('⚠️  Usuário administrador já existe\n');
    }

    const existingCategorias = await db.select().from(schema.categorias).limit(1);
    
    if (existingCategorias.length === 0) {
      await db.insert(schema.categorias).values([
        { nome: 'Smartphones', descricao: 'Celulares e smartphones' },
        { nome: 'Acessórios', descricao: 'Capas, películas e acessórios' },
        { nome: 'Tablets', descricao: 'Tablets e iPads' },
        { nome: 'Smartwatches', descricao: 'Relógios inteligentes' }
      ]);
      console.log('✅ Categorias criadas\n');
    }

    const existingMarcas = await db.select().from(schema.marcas).limit(1);
    
    if (existingMarcas.length === 0) {
      await db.insert(schema.marcas).values([
        { nome: 'Apple' },
        { nome: 'Samsung' },
        { nome: 'Xiaomi' },
        { nome: 'Motorola' },
        { nome: 'LG' }
      ]);
      console.log('✅ Marcas criadas\n');
    }

    const existingClientes = await db.select().from(schema.clientes).limit(1);
    
    if (existingClientes.length === 0) {
      await db.insert(schema.clientes).values([
        {
          nome: 'João Silva',
          cpf: '123.456.789-00',
          telefone: '(11) 98765-4321',
          email: 'joao@email.com',
          endereco: 'Rua das Flores, 123 - São Paulo, SP'
        },
        {
          nome: 'Maria Santos',
          cpf: '987.654.321-00',
          telefone: '(11) 91234-5678',
          email: 'maria@email.com',
          endereco: 'Av. Paulista, 456 - São Paulo, SP'
        },
        {
          nome: 'Pedro Oliveira',
          cpf: '456.789.123-00',
          telefone: '(11) 99876-5432',
          email: 'pedro@email.com',
          endereco: 'Rua da Paz, 789 - São Paulo, SP'
        }
      ]);
      console.log('✅ Clientes de exemplo criados\n');
    }

    const existingUnidades = await db.select().from(schema.unidades).limit(1);
    
    if (existingUnidades.length === 0) {
      await db.insert(schema.unidades).values({
        nome: 'Matriz',
        endereco: 'Endereço da loja principal',
        telefone: '(11) 3333-4444',
        responsavel: 'Administrador'
      });
      console.log('✅ Unidade matriz criada\n');
    }

    const existingCatFinanceiras = await db.select().from(schema.categoriasFinanceiras).limit(1);
    
    if (existingCatFinanceiras.length === 0) {
      await db.insert(schema.categoriasFinanceiras).values([
        { nome: 'Vendas', tipo: 'entrada', descricao: 'Receitas de vendas' },
        { nome: 'Serviços', tipo: 'entrada', descricao: 'Receitas de serviços' },
        { nome: 'Fornecedores', tipo: 'saida', descricao: 'Pagamentos a fornecedores' },
        { nome: 'Salários', tipo: 'saida', descricao: 'Folha de pagamento' },
        { nome: 'Aluguel', tipo: 'saida', descricao: 'Aluguel do imóvel' },
        { nome: 'Contas', tipo: 'saida', descricao: 'Água, luz, internet, etc' }
      ]);
      console.log('✅ Categorias financeiras criadas\n');
    }

    const existingConfigFiscal = await db.select().from(schema.configFiscal).limit(1);
    
    if (existingConfigFiscal.length === 0) {
      await db.insert(schema.configFiscal).values({
        regimeTributario: 'simples',
        aliquotaIcms: '18.00',
        aliquotaIss: '5.00',
        nfeProducao: false,
        serieNfe: '1',
        proximoNumeroNfe: 1,
        focusNfeAmbiente: 'homologacao'
      });
      console.log('✅ Configuração fiscal criada (modo homologação/teste)\n');
    }

    const existingModelos = await db.select().from(schema.modelosEtiquetas).limit(1);
    
    if (existingModelos.length === 0) {
      await db.insert(schema.modelosEtiquetas).values({
        nome: 'Etiqueta Padrão - Produtos',
        descricao: 'Modelo padrão de etiqueta para produtos com código de barras',
        largura: 50,
        altura: 30,
        margens: { top: 3, right: 3, bottom: 3, left: 3 },
        campos: [
          { campo: 'nome', label: 'Nome', tamanhoFonte: 10, alinhamento: 'center', negrito: true, tipo: 'texto' },
          { campo: 'preco', label: 'Preço', tamanhoFonte: 14, alinhamento: 'center', negrito: true, tipo: 'preco' }
        ],
        incluirCodigoBarras: true,
        incluirQRCode: false,
        padrao: true
      });
      console.log('✅ Modelo de etiqueta padrão criado\n');
    }

    console.log('🎉 Seed concluído com sucesso!');
    console.log('\n📌 Para fazer login, use:');
    console.log('   Email: admin@erp.com');
    console.log('   Senha: admin123\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Erro ao fazer seed:', error);
    process.exit(1);
  }
}

seed();

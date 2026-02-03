import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import compression from 'compression';
import { eq, desc, and, sql, inArray } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { db } from './db.js';
import * as schema from './schema.js';
import { generateToken, verifyToken, checkPermission } from './auth.js';

const app = express();
const PORT = 3000;

app.use(compression({ level: 6 }));
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

app.get('/api/check-setup', async (req, res) => {
  try {
    const usuarios = await db.select().from(schema.usuarios).limit(1);
    res.json({ hasUsers: usuarios.length > 0 });
  } catch (error) {
    console.error('Erro ao verificar setup:', error);
    res.json({ hasUsers: false });
  }
});

app.get('/api/config/empresa/public', async (req, res) => {
  try {
    const [config] = await db.select({
      nomeFantasia: schema.configEmpresa.nomeFantasia,
      logoUrl: schema.configEmpresa.logoUrl,
      nomeExibicaoLogin: schema.configEmpresa.nomeExibicaoLogin
    }).from(schema.configEmpresa).limit(1);
    res.json(config || {});
  } catch (error) {
    console.error('Erro ao buscar configuração pública:', error);
    res.json({});
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { email, senha } = req.body;

    const [usuario] = await db.select().from(schema.usuarios).where(eq(schema.usuarios.email, email)).limit(1);

    if (!usuario) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);

    if (!senhaValida) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    if (!usuario.ativo) {
      return res.status(401).json({ error: 'Usuário inativo' });
    }

    const token = generateToken(usuario);

    res.json({
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        cargo: usuario.cargo,
        permissoes: usuario.permissoes
      }
    });
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ error: 'Erro ao fazer login' });
  }
});

app.post('/api/usuarios', verifyToken, checkPermission('equipe'), async (req, res) => {
  try {
    const { nome, email, senha, cargo, permissoes } = req.body;

    const senhaHash = await bcrypt.hash(senha, 10);

    const [novoUsuario] = await db.insert(schema.usuarios).values({
      nome,
      email,
      senha: senhaHash,
      cargo,
      permissoes: permissoes || {}
    }).returning();

    const { senha: _, ...usuarioSemSenha } = novoUsuario;
    res.status(201).json(usuarioSemSenha);
  } catch (error) {
    console.error('Erro ao criar usuário:', error);
    res.status(500).json({ error: 'Erro ao criar usuário' });
  }
});

app.get('/api/usuarios', verifyToken, checkPermission('equipe'), async (req, res) => {
  try {
    const usuarios = await db.select().from(schema.usuarios);
    const usuariosSemSenha = usuarios.map(({ senha, ...usuario }) => usuario);
    res.json(usuariosSemSenha);
  } catch (error) {
    console.error('Erro ao buscar usuários:', error);
    res.status(500).json({ error: 'Erro ao buscar usuários' });
  }
});

app.put('/api/usuarios/:id', verifyToken, checkPermission('equipe'), async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, email, cargo, permissoes, ativo, senha } = req.body;

    const updateData = { nome, email, cargo, permissoes, ativo };
    
    if (senha) {
      updateData.senha = await bcrypt.hash(senha, 10);
    }

    const [usuarioAtualizado] = await db.update(schema.usuarios)
      .set(updateData)
      .where(eq(schema.usuarios.id, parseInt(id)))
      .returning();

    const { senha: _, ...usuarioSemSenha } = usuarioAtualizado;
    res.json(usuarioSemSenha);
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);
    res.status(500).json({ error: 'Erro ao atualizar usuário' });
  }
});

app.get('/api/categorias', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const categorias = await db.select().from(schema.categorias);
    res.json(categorias);
  } catch (error) {
    console.error('Erro ao buscar categorias:', error);
    res.status(500).json({ error: 'Erro ao buscar categorias' });
  }
});

app.post('/api/categorias', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const { nome, descricao } = req.body;
    const [categoria] = await db.insert(schema.categorias).values({ nome, descricao }).returning();
    res.status(201).json(categoria);
  } catch (error) {
    console.error('Erro ao criar categoria:', error);
    res.status(500).json({ error: 'Erro ao criar categoria' });
  }
});

app.put('/api/categorias/:id', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, descricao } = req.body;
    const [categoria] = await db.update(schema.categorias)
      .set({ nome, descricao })
      .where(eq(schema.categorias.id, parseInt(id)))
      .returning();
    res.json(categoria);
  } catch (error) {
    console.error('Erro ao atualizar categoria:', error);
    res.status(500).json({ error: 'Erro ao atualizar categoria' });
  }
});

app.delete('/api/categorias/:id', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const { id } = req.params;
    await db.delete(schema.categorias).where(eq(schema.categorias.id, parseInt(id)));
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao excluir categoria:', error);
    res.status(500).json({ error: 'Erro ao excluir categoria' });
  }
});

app.get('/api/marcas', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const marcas = await db.select().from(schema.marcas);
    res.json(marcas);
  } catch (error) {
    console.error('Erro ao buscar marcas:', error);
    res.status(500).json({ error: 'Erro ao buscar marcas' });
  }
});

app.post('/api/marcas', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const { nome } = req.body;
    const [marca] = await db.insert(schema.marcas).values({ nome }).returning();
    res.status(201).json(marca);
  } catch (error) {
    console.error('Erro ao criar marca:', error);
    res.status(500).json({ error: 'Erro ao criar marca' });
  }
});

app.put('/api/marcas/:id', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const { id } = req.params;
    const { nome } = req.body;
    const [marca] = await db.update(schema.marcas)
      .set({ nome })
      .where(eq(schema.marcas.id, parseInt(id)))
      .returning();
    res.json(marca);
  } catch (error) {
    console.error('Erro ao atualizar marca:', error);
    res.status(500).json({ error: 'Erro ao atualizar marca' });
  }
});

app.delete('/api/marcas/:id', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const { id } = req.params;
    await db.delete(schema.marcas).where(eq(schema.marcas.id, parseInt(id)));
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao excluir marca:', error);
    res.status(500).json({ error: 'Erro ao excluir marca' });
  }
});

app.get('/api/campos-personalizados', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const campos = await db.select().from(schema.camposPersonalizados).where(eq(schema.camposPersonalizados.ativo, true));
    res.json(campos);
  } catch (error) {
    console.error('Erro ao buscar campos personalizados:', error);
    res.status(500).json({ error: 'Erro ao buscar campos personalizados' });
  }
});

app.post('/api/campos-personalizados', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const { nome, tipo, opcoes, obrigatorio, ordem } = req.body;
    const [campo] = await db.insert(schema.camposPersonalizados).values({
      nome,
      tipo,
      opcoes: opcoes || [],
      obrigatorio: obrigatorio || false,
      ordem: ordem || 0
    }).returning();
    res.status(201).json(campo);
  } catch (error) {
    console.error('Erro ao criar campo personalizado:', error);
    res.status(500).json({ error: 'Erro ao criar campo personalizado' });
  }
});

app.put('/api/campos-personalizados/:id', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, tipo, opcoes, obrigatorio, ordem, ativo } = req.body;
    const [campo] = await db.update(schema.camposPersonalizados)
      .set({ nome, tipo, opcoes, obrigatorio, ordem, ativo })
      .where(eq(schema.camposPersonalizados.id, parseInt(id)))
      .returning();
    res.json(campo);
  } catch (error) {
    console.error('Erro ao atualizar campo personalizado:', error);
    res.status(500).json({ error: 'Erro ao atualizar campo personalizado' });
  }
});

app.delete('/api/campos-personalizados/:id', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const { id } = req.params;
    await db.update(schema.camposPersonalizados)
      .set({ ativo: false })
      .where(eq(schema.camposPersonalizados.id, parseInt(id)));
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao excluir campo personalizado:', error);
    res.status(500).json({ error: 'Erro ao excluir campo personalizado' });
  }
});

app.get('/api/produtos', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const produtos = await db.select({
      id: schema.produtos.id,
      nome: schema.produtos.nome,
      codigo: schema.produtos.codigo,
      categoriaNome: schema.categorias.nome,
      marcaNome: schema.marcas.nome,
      modelo: schema.produtos.modelo,
      cor: schema.produtos.cor,
      armazenamento: schema.produtos.armazenamento,
      imei: schema.produtos.imei,
      preco: schema.produtos.preco,
      quantidade: schema.produtos.quantidade,
      fotos: schema.produtos.fotos,
      descricao: schema.produtos.descricao,
      garantiaMeses: schema.produtos.garantiaMeses,
      garantiaCondicoes: schema.produtos.garantiaCondicoes,
      ativo: schema.produtos.ativo,
      criadoEm: schema.produtos.criadoEm,
      categoriaId: schema.produtos.categoriaId,
      marcaId: schema.produtos.marcaId
    })
    .from(schema.produtos)
    .leftJoin(schema.categorias, eq(schema.produtos.categoriaId, schema.categorias.id))
    .leftJoin(schema.marcas, eq(schema.produtos.marcaId, schema.marcas.id));
    
    res.json(produtos);
  } catch (error) {
    console.error('Erro ao buscar produtos:', error);
    res.status(500).json({ error: 'Erro ao buscar produtos' });
  }
});

app.post('/api/produtos', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const produtoData = req.body;
    const camposPersonalizados = produtoData.camposPersonalizados || {};
    delete produtoData.camposPersonalizados;
    
    const camposObrigatorios = await db.select()
      .from(schema.camposPersonalizados)
      .where(and(
        eq(schema.camposPersonalizados.obrigatorio, true),
        eq(schema.camposPersonalizados.ativo, true)
      ));
    
    for (const campo of camposObrigatorios) {
      const valor = camposPersonalizados[campo.id];
      const valorString = valor != null ? String(valor).trim() : '';
      
      if (!valorString || valorString === '') {
        return res.status(400).json({ 
          error: `O campo personalizado '${campo.nome}' é obrigatório` 
        });
      }
    }
    
    if (!produtoData.codigo || produtoData.codigo.trim() === '') {
      const [ultimoProduto] = await db.select({ id: schema.produtos.id })
        .from(schema.produtos)
        .orderBy(desc(schema.produtos.id))
        .limit(1);
      
      const proximoNumero = ultimoProduto ? ultimoProduto.id + 1 : 1;
      produtoData.codigo = String(proximoNumero).padStart(6, '0');
    }
    
    delete produtoData.codigoBarras;
    
    if (produtoData.categoriaId === '' || produtoData.categoriaId === null) {
      delete produtoData.categoriaId;
    }
    if (produtoData.marcaId === '' || produtoData.marcaId === null) {
      delete produtoData.marcaId;
    }
    if (produtoData.garantiaMeses === '' || produtoData.garantiaMeses === null) {
      delete produtoData.garantiaMeses;
    }
    if (produtoData.imei === '' || produtoData.imei === null) {
      delete produtoData.imei;
    }
    
    const [produto] = await db.insert(schema.produtos).values(produtoData).returning();
    
    for (const campoId in camposPersonalizados) {
      if (camposPersonalizados[campoId]) {
        await db.insert(schema.valoresCamposPersonalizados).values({
          produtoId: produto.id,
          campoId: parseInt(campoId),
          valor: camposPersonalizados[campoId]
        });
      }
    }
    
    res.status(201).json(produto);
  } catch (error) {
    console.error('Erro ao criar produto:', error);
    res.status(500).json({ error: 'Erro ao criar produto' });
  }
});

app.put('/api/produtos/:id', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const { id } = req.params;
    const produtoData = req.body;
    const camposPersonalizados = produtoData.camposPersonalizados || {};
    delete produtoData.camposPersonalizados;
    
    const camposObrigatorios = await db.select()
      .from(schema.camposPersonalizados)
      .where(and(
        eq(schema.camposPersonalizados.obrigatorio, true),
        eq(schema.camposPersonalizados.ativo, true)
      ));
    
    for (const campo of camposObrigatorios) {
      const valor = camposPersonalizados[campo.id];
      const valorString = valor != null ? String(valor).trim() : '';
      
      if (!valorString || valorString === '') {
        return res.status(400).json({ 
          error: `O campo personalizado '${campo.nome}' é obrigatório` 
        });
      }
    }
    
    if (produtoData.hasOwnProperty('quantidade')) {
      delete produtoData.quantidade;
    }
    
    const [produto] = await db.update(schema.produtos)
      .set(produtoData)
      .where(eq(schema.produtos.id, parseInt(id)))
      .returning();
    
    await db.delete(schema.valoresCamposPersonalizados)
      .where(eq(schema.valoresCamposPersonalizados.produtoId, parseInt(id)));
    
    for (const campoId in camposPersonalizados) {
      if (camposPersonalizados[campoId]) {
        await db.insert(schema.valoresCamposPersonalizados).values({
          produtoId: parseInt(id),
          campoId: parseInt(campoId),
          valor: camposPersonalizados[campoId]
        });
      }
    }
    
    res.json(produto);
  } catch (error) {
    console.error('Erro ao atualizar produto:', error);
    res.status(500).json({ error: 'Erro ao atualizar produto' });
  }
});

app.get('/api/produtos/:id/campos-personalizados', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const { id } = req.params;
    const valores = await db.select().from(schema.valoresCamposPersonalizados)
      .where(eq(schema.valoresCamposPersonalizados.produtoId, parseInt(id)));
    res.json(valores);
  } catch (error) {
    console.error('Erro ao buscar valores de campos personalizados:', error);
    res.status(500).json({ error: 'Erro ao buscar valores de campos personalizados' });
  }
});

app.get('/api/clientes', verifyToken, checkPermission('clientes'), async (req, res) => {
  try {
    const clientes = await db.select().from(schema.clientes).orderBy(desc(schema.clientes.id));
    res.json(clientes);
  } catch (error) {
    console.error('Erro ao buscar clientes:', error);
    res.status(500).json({ error: 'Erro ao buscar clientes' });
  }
});

app.post('/api/clientes', verifyToken, checkPermission('clientes'), async (req, res) => {
  try {
    const clienteData = { ...req.body };
    
    if (clienteData.dataNascimento && typeof clienteData.dataNascimento === 'string') {
      clienteData.dataNascimento = new Date(clienteData.dataNascimento);
    }
    
    const [cliente] = await db.insert(schema.clientes).values(clienteData).returning();
    res.status(201).json(cliente);
  } catch (error) {
    console.error('Erro ao criar cliente:', error);
    res.status(500).json({ error: 'Erro ao criar cliente' });
  }
});

app.put('/api/clientes/:id', verifyToken, checkPermission('clientes'), async (req, res) => {
  try {
    const { id } = req.params;
    const clienteData = { ...req.body };
    
    if (clienteData.dataNascimento && typeof clienteData.dataNascimento === 'string') {
      clienteData.dataNascimento = new Date(clienteData.dataNascimento);
    }
    
    const [cliente] = await db.update(schema.clientes)
      .set(clienteData)
      .where(eq(schema.clientes.id, parseInt(id)))
      .returning();
    res.json(cliente);
  } catch (error) {
    console.error('Erro ao atualizar cliente:', error);
    res.status(500).json({ error: 'Erro ao atualizar cliente' });
  }
});

app.get('/api/vendas', verifyToken, checkPermission('vendas'), async (req, res) => {
  try {
    const vendas = await db.select({
      id: schema.vendas.id,
      clienteNome: schema.clientes.nome,
      usuarioNome: schema.usuarios.nome,
      total: schema.vendas.total,
      desconto: schema.vendas.desconto,
      valorFinal: schema.vendas.valorFinal,
      status: schema.vendas.status,
      observacoes: schema.vendas.observacoes,
      criadoEm: schema.vendas.criadoEm,
      clienteId: schema.vendas.clienteId,
      usuarioId: schema.vendas.usuarioId
    })
    .from(schema.vendas)
    .leftJoin(schema.clientes, eq(schema.vendas.clienteId, schema.clientes.id))
    .leftJoin(schema.usuarios, eq(schema.vendas.usuarioId, schema.usuarios.id))
    .orderBy(desc(schema.vendas.id));
    
    res.json(vendas);
  } catch (error) {
    console.error('Erro ao buscar vendas:', error);
    res.status(500).json({ error: 'Erro ao buscar vendas' });
  }
});

app.get('/api/vendas/:id', verifyToken, checkPermission('vendas'), async (req, res) => {
  try {
    const { id } = req.params;
    
    const [venda] = await db.select().from(schema.vendas).where(eq(schema.vendas.id, parseInt(id)));
    
    if (!venda) {
      return res.status(404).json({ error: 'Venda não encontrada' });
    }

    const itens = await db.select({
      id: schema.vendasItens.id,
      produtoNome: schema.produtos.nome,
      quantidade: schema.vendasItens.quantidade,
      precoUnitario: schema.vendasItens.precoUnitario,
      subtotal: schema.vendasItens.subtotal,
      produtoId: schema.vendasItens.produtoId
    })
    .from(schema.vendasItens)
    .leftJoin(schema.produtos, eq(schema.vendasItens.produtoId, schema.produtos.id))
    .where(eq(schema.vendasItens.vendaId, parseInt(id)));

    const pagamentos = await db.select().from(schema.vendasPagamentos).where(eq(schema.vendasPagamentos.vendaId, parseInt(id)));

    const [cliente] = await db.select().from(schema.clientes).where(eq(schema.clientes.id, venda.clienteId));

    res.json({ ...venda, itens, pagamentos, cliente });
  } catch (error) {
    console.error('Erro ao buscar venda:', error);
    res.status(500).json({ error: 'Erro ao buscar venda' });
  }
});

app.post('/api/vendas', verifyToken, checkPermission('vendas'), async (req, res) => {
  try {
    const { clienteId, itens, pagamentos, desconto, observacoes } = req.body;
    const usuarioId = req.user.id;

    const [caixaAberto] = await db
      .select()
      .from(schema.caixas)
      .where(and(
        eq(schema.caixas.usuarioId, usuarioId),
        eq(schema.caixas.status, 'aberto')
      ))
      .limit(1);

    if (!caixaAberto) {
      return res.status(400).json({ 
        error: 'Você precisa abrir um caixa antes de realizar vendas. Acesse o módulo PDV para abrir um caixa.' 
      });
    }

    const total = itens.reduce((sum, item) => sum + parseFloat(item.subtotal), 0);
    const valorFinal = total - (parseFloat(desconto) || 0);

    const [venda] = await db.insert(schema.vendas).values({
      clienteId,
      usuarioId,
      caixaId: caixaAberto.id,
      total: total.toFixed(2),
      desconto: (parseFloat(desconto) || 0).toFixed(2),
      valorFinal: valorFinal.toFixed(2),
      observacoes
    }).returning();

    for (const item of itens) {
      await db.insert(schema.vendasItens).values({
        vendaId: venda.id,
        produtoId: item.produtoId,
        quantidade: item.quantidade,
        precoUnitario: item.precoUnitario,
        subtotal: item.subtotal
      });

      await registrarMovimentacaoEstoque(
        item.produtoId,
        -item.quantidade,
        'venda',
        usuarioId,
        `Venda #${venda.id}`,
        { vendaId: venda.id }
      );
    }

    for (const pagamento of pagamentos) {
      await db.insert(schema.vendasPagamentos).values({
        vendaId: venda.id,
        formaPagamento: pagamento.formaPagamento,
        valor: pagamento.valor,
        produtoTrocaId: pagamento.produtoTrocaId,
        observacoes: pagamento.observacoes
      });

      if (caixaAberto && pagamento.formaPagamento === 'dinheiro') {
        await db.insert(schema.movimentacoesCaixa).values({
          caixaId: caixaAberto.id,
          usuarioId: req.user.id,
          tipo: 'venda',
          valor: pagamento.valor,
          descricao: `Venda #${venda.id}`,
          vendaId: venda.id
        });
      }
    }

    res.status(201).json(venda);
  } catch (error) {
    console.error('Erro ao criar venda:', error);
    res.status(500).json({ error: 'Erro ao criar venda' });
  }
});

app.get('/api/ordens-servico', verifyToken, checkPermission('ordens_servico'), async (req, res) => {
  try {
    const ordens = await db.select({
      id: schema.ordensServico.id,
      clienteNome: schema.clientes.nome,
      usuarioNome: schema.usuarios.nome,
      produtoDescricao: schema.ordensServico.produtoDescricao,
      imei: schema.ordensServico.imei,
      valorServico: schema.ordensServico.valorServico,
      status: schema.ordensServico.status,
      dataEntrada: schema.ordensServico.dataEntrada,
      dataPrevisao: schema.ordensServico.dataPrevisao,
      dataConclusao: schema.ordensServico.dataConclusao,
      clienteId: schema.ordensServico.clienteId,
      usuarioId: schema.ordensServico.usuarioId
    })
    .from(schema.ordensServico)
    .leftJoin(schema.clientes, eq(schema.ordensServico.clienteId, schema.clientes.id))
    .leftJoin(schema.usuarios, eq(schema.ordensServico.usuarioId, schema.usuarios.id))
    .orderBy(desc(schema.ordensServico.id));
    
    res.json(ordens);
  } catch (error) {
    console.error('Erro ao buscar ordens de serviço:', error);
    res.status(500).json({ error: 'Erro ao buscar ordens de serviço' });
  }
});

app.get('/api/ordens-servico/:id', verifyToken, checkPermission('ordens_servico'), async (req, res) => {
  try {
    const { id } = req.params;
    
    const [ordem] = await db.select().from(schema.ordensServico).where(eq(schema.ordensServico.id, parseInt(id)));
    
    if (!ordem) {
      return res.status(404).json({ error: 'Ordem de serviço não encontrada' });
    }

    const pagamentos = await db.select().from(schema.ordensServicoPagamentos).where(eq(schema.ordensServicoPagamentos.ordemServicoId, parseInt(id)));
    const [cliente] = await db.select().from(schema.clientes).where(eq(schema.clientes.id, ordem.clienteId));

    res.json({ ...ordem, pagamentos, cliente });
  } catch (error) {
    console.error('Erro ao buscar ordem de serviço:', error);
    res.status(500).json({ error: 'Erro ao buscar ordem de serviço' });
  }
});

app.post('/api/ordens-servico', verifyToken, checkPermission('ordens_servico'), async (req, res) => {
  try {
    const ordemData = {
      ...req.body,
      usuarioId: req.user.id
    };
    
    const [ordem] = await db.insert(schema.ordensServico).values(ordemData).returning();
    res.status(201).json(ordem);
  } catch (error) {
    console.error('Erro ao criar ordem de serviço:', error);
    res.status(500).json({ error: 'Erro ao criar ordem de serviço' });
  }
});

app.put('/api/ordens-servico/:id', verifyToken, checkPermission('ordens_servico'), async (req, res) => {
  try {
    const { id } = req.params;
    const ordemData = req.body;
    
    const [ordem] = await db.update(schema.ordensServico)
      .set(ordemData)
      .where(eq(schema.ordensServico.id, parseInt(id)))
      .returning();
    
    res.json(ordem);
  } catch (error) {
    console.error('Erro ao atualizar ordem de serviço:', error);
    res.status(500).json({ error: 'Erro ao atualizar ordem de serviço' });
  }
});

app.post('/api/ordens-servico/:id/pagamentos', verifyToken, checkPermission('ordens_servico'), async (req, res) => {
  try {
    const { id } = req.params;
    const { formaPagamento, valor } = req.body;
    
    const [pagamento] = await db.insert(schema.ordensServicoPagamentos).values({
      ordemServicoId: parseInt(id),
      formaPagamento,
      valor
    }).returning();
    
    res.status(201).json(pagamento);
  } catch (error) {
    console.error('Erro ao adicionar pagamento:', error);
    res.status(500).json({ error: 'Erro ao adicionar pagamento' });
  }
});

app.get('/api/relatorios/dashboard', verifyToken, checkPermission('relatorios'), async (req, res) => {
  try {
    const hoje = new Date();
    const inicioDia = new Date(hoje.setHours(0, 0, 0, 0));
    const primeiroDiaMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);

    const [vendasHoje] = await db.select({
      total: sql`COALESCE(SUM(${schema.vendas.valorFinal}), 0)`,
      quantidade: sql`COUNT(*)`
    })
    .from(schema.vendas)
    .where(sql`${schema.vendas.criadoEm} >= ${inicioDia}`);

    const [vendasMes] = await db.select({
      total: sql`COALESCE(SUM(${schema.vendas.valorFinal}), 0)`,
      quantidade: sql`COUNT(*)`
    })
    .from(schema.vendas)
    .where(sql`${schema.vendas.criadoEm} >= ${primeiroDiaMes}`);

    const [totalVendas] = await db.select({
      total: sql`COALESCE(SUM(${schema.vendas.valorFinal}), 0)`,
      quantidade: sql`COUNT(*)`
    })
    .from(schema.vendas);

    const [ordemsMes] = await db.select({
      total: sql`COALESCE(SUM(${schema.ordensServico.valorServico}), 0)`,
      quantidade: sql`COUNT(*)`
    })
    .from(schema.ordensServico)
    .where(sql`${schema.ordensServico.dataEntrada} >= ${primeiroDiaMes}`);

    const [ordensStatus] = await db.select({
      abertas: sql`COUNT(*) FILTER (WHERE ${schema.ordensServico.status} = 'aberta')`,
      andamento: sql`COUNT(*) FILTER (WHERE ${schema.ordensServico.status} = 'em_andamento')`,
      concluidas: sql`COUNT(*) FILTER (WHERE ${schema.ordensServico.status} = 'concluida')`
    })
    .from(schema.ordensServico);

    const [estoque] = await db.select({
      valorTotal: sql`COALESCE(SUM(${schema.produtos.preco} * ${schema.produtos.quantidade}), 0)`,
      totalProdutos: sql`COUNT(*)`,
      produtosBaixo: sql`COUNT(*) FILTER (WHERE ${schema.produtos.quantidade} <= 5)`,
      produtosZerado: sql`COUNT(*) FILTER (WHERE ${schema.produtos.quantidade} = 0)`
    })
    .from(schema.produtos)
    .where(eq(schema.produtos.ativo, true));

    const [clientes] = await db.select({
      total: sql`COUNT(*)`,
      novosMes: sql`COUNT(*) FILTER (WHERE ${schema.clientes.criadoEm} >= ${primeiroDiaMes})`
    })
    .from(schema.clientes);

    const contasPagarData = await db.select()
      .from(schema.contasPagar);

    const contasReceberData = await db.select()
      .from(schema.contasReceber);

    const contasPagar = {
      vencidas: contasPagarData.filter(c => c.status === 'pendente' && new Date(c.dataVencimento) < new Date()).length,
      pendentes: contasPagarData.filter(c => c.status === 'pendente').length,
      totalPendente: contasPagarData.filter(c => c.status === 'pendente').reduce((sum, c) => sum + parseFloat(c.valor || 0), 0)
    };

    const contasReceber = {
      vencidas: contasReceberData.filter(c => c.status === 'pendente' && new Date(c.dataVencimento) < new Date()).length,
      pendentes: contasReceberData.filter(c => c.status === 'pendente').length,
      totalPendente: contasReceberData.filter(c => c.status === 'pendente').reduce((sum, c) => sum + parseFloat(c.valor || 0), 0)
    };

    const caixaAberto = null;

    const notasMes = { quantidade: 0 };

    const ticketMedio = vendasMes.quantidade > 0 ? parseFloat(vendasMes.total) / parseInt(vendasMes.quantidade) : 0;

    res.json({
      vendas: {
        hoje: {
          total: parseFloat(vendasHoje.total) || 0,
          quantidade: parseInt(vendasHoje.quantidade) || 0
        },
        mes: {
          total: parseFloat(vendasMes.total) || 0,
          quantidade: parseInt(vendasMes.quantidade) || 0
        },
        geral: {
          total: parseFloat(totalVendas.total) || 0,
          quantidade: parseInt(totalVendas.quantidade) || 0
        },
        ticketMedio: ticketMedio
      },
      ordens: {
        mes: {
          total: parseFloat(ordemsMes.total) || 0,
          quantidade: parseInt(ordemsMes.quantidade) || 0
        },
        abertas: parseInt(ordensStatus.abertas) || 0,
        andamento: parseInt(ordensStatus.andamento) || 0,
        concluidas: parseInt(ordensStatus.concluidas) || 0
      },
      estoque: {
        valorTotal: parseFloat(estoque.valorTotal) || 0,
        totalProdutos: parseInt(estoque.totalProdutos) || 0,
        produtosBaixo: parseInt(estoque.produtosBaixo) || 0,
        produtosZerado: parseInt(estoque.produtosZerado) || 0
      },
      clientes: {
        total: parseInt(clientes.total) || 0,
        novosMes: parseInt(clientes.novosMes) || 0
      },
      financeiro: {
        contasPagar: {
          vencidas: parseInt(contasPagar.vencidas) || 0,
          pendentes: parseInt(contasPagar.pendentes) || 0,
          total: parseFloat(contasPagar.totalPendente) || 0
        },
        contasReceber: {
          vencidas: parseInt(contasReceber.vencidas) || 0,
          pendentes: parseInt(contasReceber.pendentes) || 0,
          total: parseFloat(contasReceber.totalPendente) || 0
        }
      },
      caixa: caixaAberto || null,
      notas: {
        emitidasMes: parseInt(notasMes.quantidade) || 0
      }
    });
  } catch (error) {
    console.error('Erro ao buscar dashboard:', error);
    res.status(500).json({ error: 'Erro ao buscar dashboard' });
  }
});

app.get('/api/catalogos', verifyToken, checkPermission('catalogos'), async (req, res) => {
  try {
    const catalogos = await db.select().from(schema.catalogos).orderBy(desc(schema.catalogos.id));
    res.json(catalogos);
  } catch (error) {
    console.error('Erro ao buscar catálogos:', error);
    res.status(500).json({ error: 'Erro ao buscar catálogos' });
  }
});

app.post('/api/catalogos', verifyToken, checkPermission('catalogos'), async (req, res) => {
  try {
    const { nome, descricao, produtosIds } = req.body;
    const [catalogo] = await db.insert(schema.catalogos).values({
      nome,
      descricao,
      produtosIds: produtosIds || []
    }).returning();
    res.status(201).json(catalogo);
  } catch (error) {
    console.error('Erro ao criar catálogo:', error);
    res.status(500).json({ error: 'Erro ao criar catálogo' });
  }
});

app.get('/catalogo/:uuid', async (req, res) => {
  try {
    const { uuid } = req.params;
    
    const [catalogo] = await db.select().from(schema.catalogos)
      .where(and(eq(schema.catalogos.uuid, uuid), eq(schema.catalogos.ativo, true)));

    if (!catalogo) {
      return res.status(404).json({ error: 'Catálogo não encontrado' });
    }

    const produtosIds = catalogo.produtosIds || [];
    
    let produtos = [];
    if (produtosIds.length > 0) {
      produtos = await db.select({
        id: schema.produtos.id,
        nome: schema.produtos.nome,
        categoriaNome: schema.categorias.nome,
        marcaNome: schema.marcas.nome,
        modelo: schema.produtos.modelo,
        cor: schema.produtos.cor,
        armazenamento: schema.produtos.armazenamento,
        preco: schema.produtos.preco,
        fotos: schema.produtos.fotos,
        descricao: schema.produtos.descricao
      })
      .from(schema.produtos)
      .leftJoin(schema.categorias, eq(schema.produtos.categoriaId, schema.categorias.id))
      .leftJoin(schema.marcas, eq(schema.produtos.marcaId, schema.marcas.id))
      .where(sql`${schema.produtos.id} = ANY(${produtosIds}) AND ${schema.produtos.ativo} = true`);
    }

    const [configEmpresa] = await db.select({
      nomeFantasia: schema.configEmpresa.nomeFantasia,
      logoUrl: schema.configEmpresa.logoUrl,
      telefone: schema.configEmpresa.telefone,
      email: schema.configEmpresa.email,
      site: schema.configEmpresa.site
    }).from(schema.configEmpresa).limit(1);

    res.json({
      nome: catalogo.nome,
      descricao: catalogo.descricao,
      produtos,
      empresa: configEmpresa || {}
    });
  } catch (error) {
    console.error('Erro ao buscar catálogo público:', error);
    res.status(500).json({ error: 'Erro ao buscar catálogo' });
  }
});

app.get('/api/unidades', verifyToken, checkPermission('configuracoes'), async (req, res) => {
  try {
    const unidades = await db.select().from(schema.unidades);
    res.json(unidades);
  } catch (error) {
    console.error('Erro ao buscar unidades:', error);
    res.status(500).json({ error: 'Erro ao buscar unidades' });
  }
});

app.post('/api/unidades', verifyToken, checkPermission('configuracoes'), async (req, res) => {
  try {
    const unidadeData = req.body;
    const [unidade] = await db.insert(schema.unidades).values(unidadeData).returning();
    res.status(201).json(unidade);
  } catch (error) {
    console.error('Erro ao criar unidade:', error);
    res.status(500).json({ error: 'Erro ao criar unidade' });
  }
});

app.get('/api/categorias-financeiras', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const categorias = await db.select().from(schema.categoriasFinanceiras);
    res.json(categorias);
  } catch (error) {
    console.error('Erro ao buscar categorias financeiras:', error);
    res.status(500).json({ error: 'Erro ao buscar categorias financeiras' });
  }
});

app.post('/api/categorias-financeiras', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const categoriaData = req.body;
    const [categoria] = await db.insert(schema.categoriasFinanceiras).values(categoriaData).returning();
    res.status(201).json(categoria);
  } catch (error) {
    console.error('Erro ao criar categoria financeira:', error);
    res.status(500).json({ error: 'Erro ao criar categoria financeira' });
  }
});

app.get('/api/contas-pagar', verifyToken, checkPermission('financeiro'), async (req, res) => {
  try {
    const contas = await db.select({
      id: schema.contasPagar.id,
      descricao: schema.contasPagar.descricao,
      categoriaNome: schema.categoriasFinanceiras.nome,
      valor: schema.contasPagar.valor,
      dataVencimento: schema.contasPagar.dataVencimento,
      dataPagamento: schema.contasPagar.dataPagamento,
      status: schema.contasPagar.status,
      fornecedor: schema.contasPagar.fornecedor,
      observacoes: schema.contasPagar.observacoes,
      unidadeNome: schema.unidades.nome,
      criadoEm: schema.contasPagar.criadoEm
    })
    .from(schema.contasPagar)
    .leftJoin(schema.categoriasFinanceiras, eq(schema.contasPagar.categoriaId, schema.categoriasFinanceiras.id))
    .leftJoin(schema.unidades, eq(schema.contasPagar.unidadeId, schema.unidades.id))
    .orderBy(desc(schema.contasPagar.id));
    
    res.json(contas);
  } catch (error) {
    console.error('Erro ao buscar contas a pagar:', error);
    res.status(500).json({ error: 'Erro ao buscar contas a pagar' });
  }
});

app.post('/api/contas-pagar', verifyToken, checkPermission('financeiro'), async (req, res) => {
  try {
    const contaData = {
      ...req.body,
      usuarioId: req.user.id
    };
    const [conta] = await db.insert(schema.contasPagar).values(contaData).returning();
    res.status(201).json(conta);
  } catch (error) {
    console.error('Erro ao criar conta a pagar:', error);
    res.status(500).json({ error: 'Erro ao criar conta a pagar' });
  }
});

app.put('/api/contas-pagar/:id', verifyToken, checkPermission('financeiro'), async (req, res) => {
  try {
    const { id } = req.params;
    const contaData = req.body;
    const [conta] = await db.update(schema.contasPagar)
      .set(contaData)
      .where(eq(schema.contasPagar.id, parseInt(id)))
      .returning();
    res.json(conta);
  } catch (error) {
    console.error('Erro ao atualizar conta a pagar:', error);
    res.status(500).json({ error: 'Erro ao atualizar conta a pagar' });
  }
});

app.get('/api/contas-receber', verifyToken, checkPermission('financeiro'), async (req, res) => {
  try {
    const contas = await db.select({
      id: schema.contasReceber.id,
      descricao: schema.contasReceber.descricao,
      categoriaNome: schema.categoriasFinanceiras.nome,
      valor: schema.contasReceber.valor,
      dataVencimento: schema.contasReceber.dataVencimento,
      dataRecebimento: schema.contasReceber.dataRecebimento,
      status: schema.contasReceber.status,
      clienteNome: schema.clientes.nome,
      observacoes: schema.contasReceber.observacoes,
      unidadeNome: schema.unidades.nome,
      criadoEm: schema.contasReceber.criadoEm
    })
    .from(schema.contasReceber)
    .leftJoin(schema.categoriasFinanceiras, eq(schema.contasReceber.categoriaId, schema.categoriasFinanceiras.id))
    .leftJoin(schema.clientes, eq(schema.contasReceber.clienteId, schema.clientes.id))
    .leftJoin(schema.unidades, eq(schema.contasReceber.unidadeId, schema.unidades.id))
    .orderBy(desc(schema.contasReceber.id));
    
    res.json(contas);
  } catch (error) {
    console.error('Erro ao buscar contas a receber:', error);
    res.status(500).json({ error: 'Erro ao buscar contas a receber' });
  }
});

app.post('/api/contas-receber', verifyToken, checkPermission('financeiro'), async (req, res) => {
  try {
    const contaData = {
      ...req.body,
      usuarioId: req.user.id
    };
    const [conta] = await db.insert(schema.contasReceber).values(contaData).returning();
    res.status(201).json(conta);
  } catch (error) {
    console.error('Erro ao criar conta a receber:', error);
    res.status(500).json({ error: 'Erro ao criar conta a receber' });
  }
});

app.put('/api/contas-receber/:id', verifyToken, checkPermission('financeiro'), async (req, res) => {
  try {
    const { id } = req.params;
    const contaData = req.body;
    const [conta] = await db.update(schema.contasReceber)
      .set(contaData)
      .where(eq(schema.contasReceber.id, parseInt(id)))
      .returning();
    res.json(conta);
  } catch (error) {
    console.error('Erro ao atualizar conta a receber:', error);
    res.status(500).json({ error: 'Erro ao atualizar conta a receber' });
  }
});

app.get('/api/fluxo-caixa', verifyToken, checkPermission('financeiro'), async (req, res) => {
  try {
    const { dataInicio, dataFim } = req.query;
    
    let query = db.select({
      id: schema.fluxoCaixa.id,
      tipo: schema.fluxoCaixa.tipo,
      descricao: schema.fluxoCaixa.descricao,
      valor: schema.fluxoCaixa.valor,
      data: schema.fluxoCaixa.data,
      categoriaNome: schema.categoriasFinanceiras.nome,
      formaPagamento: schema.fluxoCaixa.formaPagamento,
      unidadeNome: schema.unidades.nome
    })
    .from(schema.fluxoCaixa)
    .leftJoin(schema.categoriasFinanceiras, eq(schema.fluxoCaixa.categoriaId, schema.categoriasFinanceiras.id))
    .leftJoin(schema.unidades, eq(schema.fluxoCaixa.unidadeId, schema.unidades.id));

    if (dataInicio && dataFim) {
      query = query.where(and(
        sql`${schema.fluxoCaixa.data} >= ${dataInicio}`,
        sql`${schema.fluxoCaixa.data} <= ${dataFim}`
      ));
    }

    const fluxo = await query.orderBy(desc(schema.fluxoCaixa.data));
    res.json(fluxo);
  } catch (error) {
    console.error('Erro ao buscar fluxo de caixa:', error);
    res.status(500).json({ error: 'Erro ao buscar fluxo de caixa' });
  }
});

app.post('/api/fluxo-caixa', verifyToken, checkPermission('financeiro'), async (req, res) => {
  try {
    const fluxoData = {
      ...req.body,
      usuarioId: req.user.id
    };
    const [fluxo] = await db.insert(schema.fluxoCaixa).values(fluxoData).returning();
    res.status(201).json(fluxo);
  } catch (error) {
    console.error('Erro ao criar entrada no fluxo de caixa:', error);
    res.status(500).json({ error: 'Erro ao criar entrada no fluxo de caixa' });
  }
});

app.get('/api/relatorios/financeiro-resumo', verifyToken, checkPermission('relatorios'), async (req, res) => {
  try {
    const hoje = new Date();
    const primeiroDiaMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);

    const [contasPagarPendentes] = await db.select({
      total: sql`COALESCE(SUM(${schema.contasPagar.valor}), 0)`,
      quantidade: sql`COUNT(*)`
    })
    .from(schema.contasPagar)
    .where(eq(schema.contasPagar.status, 'pendente'));

    const [contasReceberPendentes] = await db.select({
      total: sql`COALESCE(SUM(${schema.contasReceber.valor}), 0)`,
      quantidade: sql`COUNT(*)`
    })
    .from(schema.contasReceber)
    .where(eq(schema.contasReceber.status, 'pendente'));

    const [receitasMes] = await db.select({
      total: sql`COALESCE(SUM(${schema.fluxoCaixa.valor}), 0)`
    })
    .from(schema.fluxoCaixa)
    .where(and(
      eq(schema.fluxoCaixa.tipo, 'entrada'),
      sql`${schema.fluxoCaixa.data} >= ${primeiroDiaMes}`
    ));

    const [despesasMes] = await db.select({
      total: sql`COALESCE(SUM(${schema.fluxoCaixa.valor}), 0)`
    })
    .from(schema.fluxoCaixa)
    .where(and(
      eq(schema.fluxoCaixa.tipo, 'saida'),
      sql`${schema.fluxoCaixa.data} >= ${primeiroDiaMes}`
    ));

    res.json({
      contasPagarPendentes: {
        total: parseFloat(contasPagarPendentes.total) || 0,
        quantidade: parseInt(contasPagarPendentes.quantidade) || 0
      },
      contasReceberPendentes: {
        total: parseFloat(contasReceberPendentes.total) || 0,
        quantidade: parseInt(contasReceberPendentes.quantidade) || 0
      },
      receitasMes: parseFloat(receitasMes.total) || 0,
      despesasMes: parseFloat(despesasMes.total) || 0,
      saldoMes: (parseFloat(receitasMes.total) || 0) - (parseFloat(despesasMes.total) || 0)
    });
  } catch (error) {
    console.error('Erro ao buscar relatório financeiro:', error);
    res.status(500).json({ error: 'Erro ao buscar relatório financeiro' });
  }
});

app.get('/api/config/empresa', verifyToken, checkPermission('configuracoes'), async (req, res) => {
  try {
    const [config] = await db.select().from(schema.configEmpresa).limit(1);
    res.json(config || {});
  } catch (error) {
    console.error('Erro ao buscar configuração da empresa:', error);
    res.status(500).json({ error: 'Erro ao buscar configuração da empresa' });
  }
});

app.post('/api/config/empresa', verifyToken, checkPermission('configuracoes'), async (req, res) => {
  try {
    const existing = await db.select().from(schema.configEmpresa).limit(1);
    
    if (existing.length > 0) {
      const [config] = await db.update(schema.configEmpresa)
        .set({ ...req.body, atualizadoEm: new Date() })
        .where(eq(schema.configEmpresa.id, existing[0].id))
        .returning();
      res.json(config);
    } else {
      const [config] = await db.insert(schema.configEmpresa).values(req.body).returning();
      res.status(201).json(config);
    }
  } catch (error) {
    console.error('Erro ao salvar configuração da empresa:', error);
    res.status(500).json({ error: 'Erro ao salvar configuração da empresa' });
  }
});

app.get('/api/config/fiscal', verifyToken, checkPermission('configuracoes'), async (req, res) => {
  try {
    const [config] = await db.select().from(schema.configFiscal).limit(1);
    res.json(config || {});
  } catch (error) {
    console.error('Erro ao buscar configuração fiscal:', error);
    res.status(500).json({ error: 'Erro ao buscar configuração fiscal' });
  }
});

app.post('/api/config/fiscal', verifyToken, checkPermission('configuracoes'), async (req, res) => {
  try {
    const existing = await db.select().from(schema.configFiscal).limit(1);
    
    if (existing.length > 0) {
      const [config] = await db.update(schema.configFiscal)
        .set({ ...req.body, atualizadoEm: new Date() })
        .where(eq(schema.configFiscal.id, existing[0].id))
        .returning();
      res.json(config);
    } else {
      const [config] = await db.insert(schema.configFiscal).values(req.body).returning();
      res.status(201).json(config);
    }
  } catch (error) {
    console.error('Erro ao salvar configuração fiscal:', error);
    res.status(500).json({ error: 'Erro ao salvar configuração fiscal' });
  }
});

app.get('/api/config/produtos', verifyToken, checkPermission('configuracoes'), async (req, res) => {
  try {
    const [config] = await db.select().from(schema.configProdutos).limit(1);
    res.json(config || {});
  } catch (error) {
    console.error('Erro ao buscar configuração de produtos:', error);
    res.status(500).json({ error: 'Erro ao buscar configuração de produtos' });
  }
});

app.post('/api/config/produtos', verifyToken, checkPermission('configuracoes'), async (req, res) => {
  try {
    const existing = await db.select().from(schema.configProdutos).limit(1);
    
    if (existing.length > 0) {
      const [config] = await db.update(schema.configProdutos)
        .set({ ...req.body, atualizadoEm: new Date() })
        .where(eq(schema.configProdutos.id, existing[0].id))
        .returning();
      res.json(config);
    } else {
      const [config] = await db.insert(schema.configProdutos).values(req.body).returning();
      res.status(201).json(config);
    }
  } catch (error) {
    console.error('Erro ao salvar configuração de produtos:', error);
    res.status(500).json({ error: 'Erro ao salvar configuração de produtos' });
  }
});

app.get('/api/config/ordem-servico', verifyToken, checkPermission('configuracoes'), async (req, res) => {
  try {
    const [config] = await db.select().from(schema.configOrdemServico).limit(1);
    res.json(config || {});
  } catch (error) {
    console.error('Erro ao buscar configuração de ordem de serviço:', error);
    res.status(500).json({ error: 'Erro ao buscar configuração de ordem de serviço' });
  }
});

app.post('/api/config/ordem-servico', verifyToken, checkPermission('configuracoes'), async (req, res) => {
  try {
    const existing = await db.select().from(schema.configOrdemServico).limit(1);
    
    if (existing.length > 0) {
      const [config] = await db.update(schema.configOrdemServico)
        .set({ ...req.body, atualizadoEm: new Date() })
        .where(eq(schema.configOrdemServico.id, existing[0].id))
        .returning();
      res.json(config);
    } else {
      const [config] = await db.insert(schema.configOrdemServico).values(req.body).returning();
      res.status(201).json(config);
    }
  } catch (error) {
    console.error('Erro ao salvar configuração de ordem de serviço:', error);
    res.status(500).json({ error: 'Erro ao salvar configuração de ordem de serviço' });
  }
});

app.get('/api/config/clientes', verifyToken, checkPermission('configuracoes'), async (req, res) => {
  try {
    const [config] = await db.select().from(schema.configClientes).limit(1);
    res.json(config || {});
  } catch (error) {
    console.error('Erro ao buscar configuração de clientes:', error);
    res.status(500).json({ error: 'Erro ao buscar configuração de clientes' });
  }
});

app.post('/api/config/clientes', verifyToken, checkPermission('configuracoes'), async (req, res) => {
  try {
    const existing = await db.select().from(schema.configClientes).limit(1);
    
    if (existing.length > 0) {
      const [config] = await db.update(schema.configClientes)
        .set({ ...req.body, atualizadoEm: new Date() })
        .where(eq(schema.configClientes.id, existing[0].id))
        .returning();
      res.json(config);
    } else {
      const [config] = await db.insert(schema.configClientes).values(req.body).returning();
      res.status(201).json(config);
    }
  } catch (error) {
    console.error('Erro ao salvar configuração de clientes:', error);
    res.status(500).json({ error: 'Erro ao salvar configuração de clientes' });
  }
});

app.get('/api/config/financeiro', verifyToken, checkPermission('configuracoes'), async (req, res) => {
  try {
    const [config] = await db.select().from(schema.configFinanceiro).limit(1);
    res.json(config || {});
  } catch (error) {
    console.error('Erro ao buscar configuração financeira:', error);
    res.status(500).json({ error: 'Erro ao buscar configuração financeira' });
  }
});

app.post('/api/config/financeiro', verifyToken, checkPermission('configuracoes'), async (req, res) => {
  try {
    const existing = await db.select().from(schema.configFinanceiro).limit(1);
    
    if (existing.length > 0) {
      const [config] = await db.update(schema.configFinanceiro)
        .set({ ...req.body, atualizadoEm: new Date() })
        .where(eq(schema.configFinanceiro.id, existing[0].id))
        .returning();
      res.json(config);
    } else {
      const [config] = await db.insert(schema.configFinanceiro).values(req.body).returning();
      res.status(201).json(config);
    }
  } catch (error) {
    console.error('Erro ao salvar configuração financeira:', error);
    res.status(500).json({ error: 'Erro ao salvar configuração financeira' });
  }
});

app.get('/api/config/uploads', verifyToken, checkPermission('configuracoes'), async (req, res) => {
  try {
    const [config] = await db.select().from(schema.configUploads).limit(1);
    res.json(config || {});
  } catch (error) {
    console.error('Erro ao buscar configuração de uploads:', error);
    res.status(500).json({ error: 'Erro ao buscar configuração de uploads' });
  }
});

app.post('/api/config/uploads', verifyToken, checkPermission('configuracoes'), async (req, res) => {
  try {
    const existing = await db.select().from(schema.configUploads).limit(1);
    
    if (existing.length > 0) {
      const [config] = await db.update(schema.configUploads)
        .set({ ...req.body, atualizadoEm: new Date() })
        .where(eq(schema.configUploads.id, existing[0].id))
        .returning();
      res.json(config);
    } else {
      const [config] = await db.insert(schema.configUploads).values(req.body).returning();
      res.status(201).json(config);
    }
  } catch (error) {
    console.error('Erro ao salvar configuração de uploads:', error);
    res.status(500).json({ error: 'Erro ao salvar configuração de uploads' });
  }
});

app.get('/api/fornecedores', verifyToken, checkPermission('notas_fiscais'), async (req, res) => {
  try {
    const fornecedores = await db.select().from(schema.fornecedores).orderBy(desc(schema.fornecedores.id));
    res.json(fornecedores);
  } catch (error) {
    console.error('Erro ao buscar fornecedores:', error);
    res.status(500).json({ error: 'Erro ao buscar fornecedores' });
  }
});

app.post('/api/fornecedores', verifyToken, checkPermission('notas_fiscais'), async (req, res) => {
  try {
    const [fornecedor] = await db.insert(schema.fornecedores).values(req.body).returning();
    res.status(201).json(fornecedor);
  } catch (error) {
    console.error('Erro ao criar fornecedor:', error);
    res.status(500).json({ error: 'Erro ao criar fornecedor' });
  }
});

app.get('/api/notas-fiscais-entrada', verifyToken, checkPermission('notas_fiscais'), async (req, res) => {
  try {
    const notas = await db.select({
      id: schema.notasFiscaisEntrada.id,
      numero: schema.notasFiscaisEntrada.numero,
      serie: schema.notasFiscaisEntrada.serie,
      chaveAcesso: schema.notasFiscaisEntrada.chaveAcesso,
      dataEmissao: schema.notasFiscaisEntrada.dataEmissao,
      dataEntrada: schema.notasFiscaisEntrada.dataEntrada,
      valorTotal: schema.notasFiscaisEntrada.valorTotal,
      valorProdutos: schema.notasFiscaisEntrada.valorProdutos,
      fornecedorNome: schema.fornecedores.nome,
      fornecedorId: schema.notasFiscaisEntrada.fornecedorId
    })
    .from(schema.notasFiscaisEntrada)
    .leftJoin(schema.fornecedores, eq(schema.notasFiscaisEntrada.fornecedorId, schema.fornecedores.id))
    .orderBy(desc(schema.notasFiscaisEntrada.id));
    
    const notasComItens = await Promise.all(notas.map(async (nota) => {
      const itens = await db.select()
        .from(schema.notasFiscaisEntradaItens)
        .where(eq(schema.notasFiscaisEntradaItens.notaEntradaId, nota.id));
      return { ...nota, totalItens: itens.length };
    }));
    
    res.json(notasComItens);
  } catch (error) {
    console.error('Erro ao buscar notas de entrada:', error);
    res.status(500).json({ error: 'Erro ao buscar notas de entrada' });
  }
});

app.post('/api/notas-fiscais-entrada', verifyToken, checkPermission('notas_fiscais'), async (req, res) => {
  try {
    const { itens, ...notaData } = req.body;
    
    const [nota] = await db.insert(schema.notasFiscaisEntrada).values({
      ...notaData,
      usuarioId: req.user.id
    }).returning();

    for (const item of itens) {
      await db.insert(schema.notasFiscaisEntradaItens).values({
        notaEntradaId: nota.id,
        ...item
      });

      if (item.produtoId) {
        await registrarMovimentacaoEstoque(
          parseInt(item.produtoId),
          parseInt(item.quantidade),
          'entrada_nfe',
          req.user.id,
          `Nota Fiscal de Entrada #${nota.numero}${nota.serie ? '/' + nota.serie : ''}`,
          { notaEntradaId: nota.id }
        );
      }
    }

    res.status(201).json(nota);
  } catch (error) {
    console.error('Erro ao criar nota de entrada:', error);
    res.status(500).json({ error: 'Erro ao criar nota de entrada' });
  }
});

app.get('/api/notas-fiscais-emitidas', verifyToken, checkPermission('notas_fiscais'), async (req, res) => {
  try {
    const notas = await db.select({
      id: schema.notasFiscaisEmitidas.id,
      tipo: schema.notasFiscaisEmitidas.tipo,
      numero: schema.notasFiscaisEmitidas.numero,
      serie: schema.notasFiscaisEmitidas.serie,
      chaveAcesso: schema.notasFiscaisEmitidas.chaveAcesso,
      vendaId: schema.notasFiscaisEmitidas.vendaId,
      ordemServicoId: schema.notasFiscaisEmitidas.ordemServicoId,
      clienteNome: schema.clientes.nome,
      valor: schema.notasFiscaisEmitidas.valor,
      status: schema.notasFiscaisEmitidas.status,
      ambiente: schema.notasFiscaisEmitidas.ambiente,
      linkDanfe: schema.notasFiscaisEmitidas.linkDanfe,
      linkXml: schema.notasFiscaisEmitidas.linkXml,
      dataEmissao: schema.notasFiscaisEmitidas.dataEmissao,
      dataCancelamento: schema.notasFiscaisEmitidas.dataCancelamento,
      criadoEm: schema.notasFiscaisEmitidas.criadoEm
    })
    .from(schema.notasFiscaisEmitidas)
    .leftJoin(schema.clientes, eq(schema.notasFiscaisEmitidas.clienteId, schema.clientes.id))
    .orderBy(desc(schema.notasFiscaisEmitidas.id));
    
    res.json(notas);
  } catch (error) {
    console.error('Erro ao buscar notas emitidas:', error);
    res.status(500).json({ error: 'Erro ao buscar notas emitidas' });
  }
});

app.post('/api/notas-fiscais/emitir-nfe', verifyToken, checkPermission('notas_fiscais'), async (req, res) => {
  try {
    const { vendaId } = req.body;

    const [venda] = await db.select().from(schema.vendas).where(eq(schema.vendas.id, vendaId));
    if (!venda) {
      return res.status(404).json({ error: 'Venda não encontrada' });
    }

    const [cliente] = await db.select().from(schema.clientes).where(eq(schema.clientes.id, venda.clienteId));
    const [configEmpresa] = await db.select().from(schema.configEmpresa).limit(1);
    const [configFiscal] = await db.select().from(schema.configFiscal).limit(1);

    if (!configFiscal?.focusNfeApiKey) {
      return res.status(400).json({ error: 'Configure a API Key do Focus NFe nas configurações fiscais' });
    }

    const itens = await db.select({
      produtoNome: schema.produtos.nome,
      quantidade: schema.vendasItens.quantidade,
      valorUnitario: schema.vendasItens.precoUnitario,
      valorTotal: schema.vendasItens.subtotal,
      produtoId: schema.vendasItens.produtoId
    })
    .from(schema.vendasItens)
    .leftJoin(schema.produtos, eq(schema.vendasItens.produtoId, schema.produtos.id))
    .where(eq(schema.vendasItens.vendaId, vendaId));

    const dataAtual = new Date().toISOString();
    const ref = `VENDA-${vendaId}-${Date.now()}`;

    const nfeData = {
      natureza_operacao: "Venda de Mercadoria",
      data_emissao: dataAtual,
      data_entrada_saida: dataAtual,
      tipo_documento: "1",
      finalidade_emissao: "1",
      cnpj_emitente: configEmpresa?.cnpj?.replace(/\D/g, ''),
      nome_emitente: configEmpresa?.razaoSocial || configEmpresa?.nomeFantasia,
      nome_fantasia_emitente: configEmpresa?.nomeFantasia,
      logradouro_emitente: configEmpresa?.logradouro,
      numero_emitente: configEmpresa?.numero,
      bairro_emitente: configEmpresa?.bairro,
      municipio_emitente: configEmpresa?.cidade,
      uf_emitente: configEmpresa?.estado,
      cep_emitente: configEmpresa?.cep?.replace(/\D/g, ''),
      inscricao_estadual_emitente: configEmpresa?.inscricaoEstadual,
      nome_destinatario: cliente?.nome,
      cpf_destinatario: cliente?.cpf?.replace(/\D/g, ''),
      cnpj_destinatario: cliente?.cnpj?.replace(/\D/g, ''),
      telefone_destinatario: cliente?.telefone?.replace(/\D/g, ''),
      logradouro_destinatario: cliente?.endereco,
      bairro_destinatario: cliente?.bairro,
      municipio_destinatario: cliente?.cidade,
      uf_destinatario: cliente?.estado,
      cep_destinatario: cliente?.cep?.replace(/\D/g, ''),
      itens: itens.map((item, index) => ({
        numero_item: String(index + 1),
        codigo_produto: `PROD${item.produtoId}`,
        descricao: item.produtoNome,
        cfop: "5102",
        unidade_comercial: "UN",
        quantidade_comercial: String(item.quantidade),
        valor_unitario_comercial: String(item.valorUnitario),
        valor_bruto: String(item.valorTotal),
        ncm: "00000000",
        icms_situacao_tributaria: "00",
        icms_origem: "0",
        pis_situacao_tributaria: "99",
        cofins_situacao_tributaria: "99"
      })),
      formas_pagamento: [{
        forma_pagamento: "01",
        valor_pagamento: String(venda.valorFinal)
      }]
    };

    const ambiente = configFiscal.focusNfeAmbiente === 'producao' ? 'producao' : 'homologacao';
    const apiUrl = `https://api.focusnfe.com.br/v2/nfe?ref=${ref}`;
    const authHeader = 'Basic ' + Buffer.from(configFiscal.focusNfeApiKey + ':').toString('base64');

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader
      },
      body: JSON.stringify(nfeData)
    });

    const result = await response.json();

    const [notaFiscal] = await db.insert(schema.notasFiscaisEmitidas).values({
      tipo: 'nfe',
      vendaId: vendaId,
      clienteId: venda.clienteId,
      usuarioId: req.user.id,
      valor: venda.valorFinal,
      status: result.status || 'processando',
      ambiente: ambiente,
      protocolo: result.protocolo || null,
      xmlEnvio: JSON.stringify(nfeData),
      xmlRetorno: JSON.stringify(result),
      mensagemErro: result.mensagem || null,
      dataEmissao: new Date()
    }).returning();

    res.json({ success: true, nota: notaFiscal, focusResponse: result });
  } catch (error) {
    console.error('Erro ao emitir NF-e:', error);
    res.status(500).json({ error: 'Erro ao emitir NF-e' });
  }
});

app.post('/api/notas-fiscais/emitir-nfse', verifyToken, checkPermission('notas_fiscais'), async (req, res) => {
  try {
    const { ordemServicoId } = req.body;

    const [ordemServico] = await db.select().from(schema.ordensServico).where(eq(schema.ordensServico.id, ordemServicoId));
    if (!ordemServico) {
      return res.status(404).json({ error: 'Ordem de serviço não encontrada' });
    }

    const [cliente] = await db.select().from(schema.clientes).where(eq(schema.clientes.id, ordemServico.clienteId));
    const [configEmpresa] = await db.select().from(schema.configEmpresa).limit(1);
    const [configFiscal] = await db.select().from(schema.configFiscal).limit(1);

    if (!configFiscal?.focusNfeApiKey) {
      return res.status(400).json({ error: 'Configure a API Key do Focus NFe nas configurações fiscais' });
    }

    const dataAtual = new Date().toISOString();
    const ref = `OS-${ordemServicoId}-${Date.now()}`;

    const nfseData = {
      data_emissao: dataAtual,
      prestador: {
        cnpj: configEmpresa?.cnpj?.replace(/\D/g, ''),
        inscricao_municipal: configEmpresa?.inscricaoMunicipal,
        codigo_municipio: configEmpresa?.cidade
      },
      tomador: {
        cpf: cliente?.cpf?.replace(/\D/g, ''),
        cnpj: cliente?.cnpj?.replace(/\D/g, ''),
        razao_social: cliente?.nome,
        email: cliente?.email,
        endereco: {
          logradouro: cliente?.endereco,
          bairro: cliente?.bairro,
          codigo_municipio: cliente?.cidade,
          uf: cliente?.estado,
          cep: cliente?.cep?.replace(/\D/g, '')
        }
      },
      servico: {
        aliquota: parseFloat(configFiscal?.aliquotaIss || 0),
        discriminacao: ordemServico.descricaoProblema || 'Serviço de manutenção',
        iss_retido: false,
        item_lista_servico: "1401",
        codigo_tributario_municipio: "1401",
        valor_servicos: parseFloat(ordemServico.valorServico)
      }
    };

    const ambiente = configFiscal.focusNfeAmbiente === 'producao' ? 'producao' : 'homologacao';
    const apiUrl = `https://api.focusnfe.com.br/v2/nfse?ref=${ref}`;
    const authHeader = 'Basic ' + Buffer.from(configFiscal.focusNfeApiKey + ':').toString('base64');

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader
      },
      body: JSON.stringify(nfseData)
    });

    const result = await response.json();

    const [notaFiscal] = await db.insert(schema.notasFiscaisEmitidas).values({
      tipo: 'nfse',
      ordemServicoId: ordemServicoId,
      clienteId: ordemServico.clienteId,
      usuarioId: req.user.id,
      valor: ordemServico.valorServico,
      status: result.status || 'processando',
      ambiente: ambiente,
      protocolo: result.protocolo || null,
      xmlEnvio: JSON.stringify(nfseData),
      xmlRetorno: JSON.stringify(result),
      mensagemErro: result.mensagem || null,
      dataEmissao: new Date()
    }).returning();

    res.json({ success: true, nota: notaFiscal, focusResponse: result });
  } catch (error) {
    console.error('Erro ao emitir NFS-e:', error);
    res.status(500).json({ error: 'Erro ao emitir NFS-e' });
  }
});

app.get('/api/notas-fiscais/:id/consultar', verifyToken, checkPermission('notas_fiscais'), async (req, res) => {
  try {
    const { id } = req.params;
    
    const [nota] = await db.select().from(schema.notasFiscaisEmitidas).where(eq(schema.notasFiscaisEmitidas.id, parseInt(id)));
    if (!nota) {
      return res.status(404).json({ error: 'Nota fiscal não encontrada' });
    }

    const [configFiscal] = await db.select().from(schema.configFiscal).limit(1);
    if (!configFiscal?.focusNfeApiKey) {
      return res.status(400).json({ error: 'API Key do Focus NFe não configurada' });
    }

    const xmlEnvio = JSON.parse(nota.xmlEnvio);
    const ref = xmlEnvio.ref || `${nota.tipo.toUpperCase()}-${id}`;
    
    const endpoint = nota.tipo === 'nfe' ? 'nfe' : 'nfse';
    const apiUrl = `https://api.focusnfe.com.br/v2/${endpoint}/${ref}`;
    const authHeader = 'Basic ' + Buffer.from(configFiscal.focusNfeApiKey + ':').toString('base64');

    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Authorization': authHeader
      }
    });

    const result = await response.json();

    await db.update(schema.notasFiscaisEmitidas)
      .set({
        status: result.status || nota.status,
        numero: result.numero || nota.numero,
        serie: result.serie || nota.serie,
        chaveAcesso: result.chave_nfe || result.chave_nfse || nota.chaveAcesso,
        protocolo: result.protocolo || nota.protocolo,
        linkDanfe: result.caminho_danfe || nota.linkDanfe,
        linkXml: result.caminho_xml_nota_fiscal || nota.linkXml,
        xmlRetorno: JSON.stringify(result),
        mensagemErro: result.mensagem_sefaz || result.mensagem || nota.mensagemErro
      })
      .where(eq(schema.notasFiscaisEmitidas.id, parseInt(id)));

    res.json({ success: true, status: result.status, data: result });
  } catch (error) {
    console.error('Erro ao consultar nota fiscal:', error);
    res.status(500).json({ error: 'Erro ao consultar nota fiscal' });
  }
});

app.post('/api/notas-fiscais/:id/cancelar', verifyToken, checkPermission('notas_fiscais'), async (req, res) => {
  try {
    const { id } = req.params;
    const { motivo } = req.body;

    if (!motivo || motivo.length < 15) {
      return res.status(400).json({ error: 'Motivo do cancelamento deve ter no mínimo 15 caracteres' });
    }

    const [nota] = await db.select().from(schema.notasFiscaisEmitidas).where(eq(schema.notasFiscaisEmitidas.id, parseInt(id)));
    if (!nota) {
      return res.status(404).json({ error: 'Nota fiscal não encontrada' });
    }

    if (nota.status === 'cancelada') {
      return res.status(400).json({ error: 'Nota fiscal já está cancelada' });
    }

    const [configFiscal] = await db.select().from(schema.configFiscal).limit(1);
    if (!configFiscal?.focusNfeApiKey) {
      return res.status(400).json({ error: 'API Key do Focus NFe não configurada' });
    }

    const xmlEnvio = JSON.parse(nota.xmlEnvio);
    const ref = xmlEnvio.ref || `${nota.tipo.toUpperCase()}-${id}`;
    
    const endpoint = nota.tipo === 'nfe' ? 'nfe' : 'nfse';
    const apiUrl = `https://api.focusnfe.com.br/v2/${endpoint}/${ref}`;
    const authHeader = 'Basic ' + Buffer.from(configFiscal.focusNfeApiKey + ':').toString('base64');

    const response = await fetch(apiUrl, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader
      },
      body: JSON.stringify({ justificativa: motivo })
    });

    const result = await response.json();

    await db.update(schema.notasFiscaisEmitidas)
      .set({
        status: 'cancelada',
        dataCancelamento: new Date(),
        motivoCancelamento: motivo,
        xmlRetorno: JSON.stringify(result)
      })
      .where(eq(schema.notasFiscaisEmitidas.id, parseInt(id)));

    res.json({ success: true, message: 'Nota fiscal cancelada com sucesso', data: result });
  } catch (error) {
    console.error('Erro ao cancelar nota fiscal:', error);
    res.status(500).json({ error: 'Erro ao cancelar nota fiscal' });
  }
});

// ===== ROTAS DO PDV =====

// Verificar se há caixa aberto do usuário logado
app.get('/api/pdv/caixa-aberto', verifyToken, checkPermission('pdv'), async (req, res) => {
  try {
    const usuarioId = req.user.id;
    
    const [caixaAberto] = await db
      .select()
      .from(schema.caixas)
      .where(and(
        eq(schema.caixas.usuarioId, usuarioId),
        eq(schema.caixas.status, 'aberto')
      ))
      .orderBy(desc(schema.caixas.id))
      .limit(1);

    if (!caixaAberto) {
      return res.json({ caixaAberto: null });
    }

    const usuario = await db
      .select()
      .from(schema.usuarios)
      .where(eq(schema.usuarios.id, caixaAberto.usuarioId))
      .limit(1);

    res.json({
      caixaAberto: {
        ...caixaAberto,
        usuario: usuario[0] ? { id: usuario[0].id, nome: usuario[0].nome } : null
      }
    });
  } catch (error) {
    console.error('Erro ao verificar caixa aberto:', error);
    res.status(500).json({ error: 'Erro ao verificar caixa aberto' });
  }
});

// Buscar saldo inicial sugerido para novo caixa
app.get('/api/pdv/saldo-inicial-sugerido', verifyToken, checkPermission('pdv'), async (req, res) => {
  try {
    const [ultimoCaixaFechado] = await db
      .select()
      .from(schema.caixas)
      .where(eq(schema.caixas.status, 'fechado'))
      .orderBy(desc(schema.caixas.dataFechamento))
      .limit(1);

    const valorSugerido = ultimoCaixaFechado ? ultimoCaixaFechado.valorFinal : '0.00';
    
    res.json({ 
      valorSugerido,
      ultimoCaixa: ultimoCaixaFechado ? {
        id: ultimoCaixaFechado.id,
        dataFechamento: ultimoCaixaFechado.dataFechamento,
        valorFinal: ultimoCaixaFechado.valorFinal
      } : null
    });
  } catch (error) {
    console.error('Erro ao buscar saldo inicial sugerido:', error);
    res.status(500).json({ error: 'Erro ao buscar saldo inicial sugerido' });
  }
});

// Abrir novo caixa
app.post('/api/pdv/abrir-caixa', verifyToken, checkPermission('pdv'), async (req, res) => {
  try {
    const { observacoes } = req.body;
    const usuarioId = req.user.id;

    const [caixaAbertoDoUsuario] = await db
      .select()
      .from(schema.caixas)
      .where(and(
        eq(schema.caixas.usuarioId, usuarioId),
        eq(schema.caixas.status, 'aberto')
      ))
      .limit(1);

    if (caixaAbertoDoUsuario) {
      return res.status(400).json({ error: 'Você já possui um caixa aberto. Feche o caixa atual antes de abrir um novo.' });
    }

    const [ultimoCaixaFechado] = await db
      .select()
      .from(schema.caixas)
      .where(eq(schema.caixas.status, 'fechado'))
      .orderBy(desc(schema.caixas.dataFechamento))
      .limit(1);

    const valorInicial = ultimoCaixaFechado ? ultimoCaixaFechado.valorFinal : '0.00';

    const [novoCaixa] = await db
      .insert(schema.caixas)
      .values({
        usuarioId,
        valorInicial,
        observacoesAbertura: observacoes || null,
        status: 'aberto'
      })
      .returning();

    res.status(201).json(novoCaixa);
  } catch (error) {
    console.error('Erro ao abrir caixa:', error);
    res.status(500).json({ error: 'Erro ao abrir caixa' });
  }
});

// Fechar caixa
app.post('/api/pdv/fechar-caixa/:id', verifyToken, checkPermission('pdv'), async (req, res) => {
  try {
    const { id } = req.params;
    const { valorFinal, observacoes } = req.body;

    const [caixa] = await db
      .select()
      .from(schema.caixas)
      .where(eq(schema.caixas.id, parseInt(id)))
      .limit(1);

    if (!caixa) {
      return res.status(404).json({ error: 'Caixa não encontrado' });
    }

    if (caixa.status === 'fechado') {
      return res.status(400).json({ error: 'Caixa já está fechado' });
    }

    const [caixaFechado] = await db
      .update(schema.caixas)
      .set({
        valorFinal: valorFinal || '0',
        observacoesFechamento: observacoes || null,
        status: 'fechado',
        dataFechamento: new Date()
      })
      .where(eq(schema.caixas.id, parseInt(id)))
      .returning();

    res.json(caixaFechado);
  } catch (error) {
    console.error('Erro ao fechar caixa:', error);
    res.status(500).json({ error: 'Erro ao fechar caixa' });
  }
});

// Listar histórico de caixas
app.get('/api/pdv/caixas', verifyToken, checkPermission('pdv'), async (req, res) => {
  try {
    const caixas = await db
      .select({
        id: schema.caixas.id,
        usuarioId: schema.caixas.usuarioId,
        valorInicial: schema.caixas.valorInicial,
        valorFinal: schema.caixas.valorFinal,
        status: schema.caixas.status,
        dataAbertura: schema.caixas.dataAbertura,
        dataFechamento: schema.caixas.dataFechamento,
        observacoesAbertura: schema.caixas.observacoesAbertura,
        observacoesFechamento: schema.caixas.observacoesFechamento,
        usuario: {
          id: schema.usuarios.id,
          nome: schema.usuarios.nome
        }
      })
      .from(schema.caixas)
      .leftJoin(schema.usuarios, eq(schema.caixas.usuarioId, schema.usuarios.id))
      .orderBy(desc(schema.caixas.id));

    res.json(caixas);
  } catch (error) {
    console.error('Erro ao listar caixas:', error);
    res.status(500).json({ error: 'Erro ao listar caixas' });
  }
});

// Detalhes de um caixa específico
app.get('/api/pdv/caixas/:id', verifyToken, checkPermission('pdv'), async (req, res) => {
  try {
    const { id } = req.params;

    const [caixa] = await db
      .select()
      .from(schema.caixas)
      .where(eq(schema.caixas.id, parseInt(id)))
      .limit(1);

    if (!caixa) {
      return res.status(404).json({ error: 'Caixa não encontrado' });
    }

    const usuario = await db
      .select()
      .from(schema.usuarios)
      .where(eq(schema.usuarios.id, caixa.usuarioId))
      .limit(1);

    const movimentacoes = await db
      .select()
      .from(schema.movimentacoesCaixa)
      .where(eq(schema.movimentacoesCaixa.caixaId, parseInt(id)))
      .orderBy(schema.movimentacoesCaixa.criadoEm);

    const vendas = await db
      .select()
      .from(schema.vendas)
      .where(eq(schema.vendas.caixaId, parseInt(id)));

    res.json({
      ...caixa,
      usuario: usuario[0] ? { id: usuario[0].id, nome: usuario[0].nome } : null,
      movimentacoes,
      vendas
    });
  } catch (error) {
    console.error('Erro ao buscar detalhes do caixa:', error);
    res.status(500).json({ error: 'Erro ao buscar detalhes do caixa' });
  }
});

// Adicionar movimentação (sangria/suprimento)
app.post('/api/pdv/movimentacao', verifyToken, checkPermission('pdv'), async (req, res) => {
  try {
    const { caixaId, tipo, valor, descricao } = req.body;
    const usuarioId = req.user.id;

    const [caixa] = await db
      .select()
      .from(schema.caixas)
      .where(eq(schema.caixas.id, caixaId))
      .limit(1);

    if (!caixa) {
      return res.status(404).json({ error: 'Caixa não encontrado' });
    }

    if (caixa.status === 'fechado') {
      return res.status(400).json({ error: 'Não é possível adicionar movimentação em caixa fechado' });
    }

    const [movimentacao] = await db
      .insert(schema.movimentacoesCaixa)
      .values({
        caixaId,
        usuarioId,
        tipo,
        valor,
        descricao: descricao || null
      })
      .returning();

    res.status(201).json(movimentacao);
  } catch (error) {
    console.error('Erro ao adicionar movimentação:', error);
    res.status(500).json({ error: 'Erro ao adicionar movimentação' });
  }
});

// Listar movimentações de um caixa
app.get('/api/pdv/caixas/:id/movimentacoes', verifyToken, checkPermission('pdv'), async (req, res) => {
  try {
    const { id } = req.params;

    const movimentacoes = await db
      .select({
        id: schema.movimentacoesCaixa.id,
        caixaId: schema.movimentacoesCaixa.caixaId,
        tipo: schema.movimentacoesCaixa.tipo,
        valor: schema.movimentacoesCaixa.valor,
        descricao: schema.movimentacoesCaixa.descricao,
        vendaId: schema.movimentacoesCaixa.vendaId,
        criadoEm: schema.movimentacoesCaixa.criadoEm,
        usuario: {
          id: schema.usuarios.id,
          nome: schema.usuarios.nome
        }
      })
      .from(schema.movimentacoesCaixa)
      .leftJoin(schema.usuarios, eq(schema.movimentacoesCaixa.usuarioId, schema.usuarios.id))
      .where(eq(schema.movimentacoesCaixa.caixaId, parseInt(id)))
      .orderBy(schema.movimentacoesCaixa.criadoEm);

    res.json(movimentacoes);
  } catch (error) {
    console.error('Erro ao listar movimentações:', error);
    res.status(500).json({ error: 'Erro ao listar movimentações' });
  }
});

// Relatório de fluxo de caixa com filtros
app.get('/api/relatorios/fluxo-caixa', verifyToken, checkPermission('relatorios'), async (req, res) => {
  try {
    const { dataInicio, dataFim, usuarioId, tipo, status } = req.query;
    
    let query = db
      .select({
        caixaId: schema.caixas.id,
        usuarioNome: schema.usuarios.nome,
        valorInicial: schema.caixas.valorInicial,
        valorFinal: schema.caixas.valorFinal,
        status: schema.caixas.status,
        dataAbertura: schema.caixas.dataAbertura,
        dataFechamento: schema.caixas.dataFechamento,
        observacoesAbertura: schema.caixas.observacoesAbertura,
        observacoesFechamento: schema.caixas.observacoesFechamento,
        usuarioId: schema.caixas.usuarioId
      })
      .from(schema.caixas)
      .leftJoin(schema.usuarios, eq(schema.caixas.usuarioId, schema.usuarios.id))
      .orderBy(desc(schema.caixas.dataAbertura));

    const conditions = [];
    
    if (dataInicio) {
      conditions.push(sql`${schema.caixas.dataAbertura} >= ${new Date(dataInicio)}`);
    }
    
    if (dataFim) {
      const dataFimDate = new Date(dataFim);
      dataFimDate.setHours(23, 59, 59, 999);
      conditions.push(sql`${schema.caixas.dataAbertura} <= ${dataFimDate}`);
    }
    
    if (usuarioId) {
      conditions.push(eq(schema.caixas.usuarioId, parseInt(usuarioId)));
    }
    
    if (status) {
      conditions.push(eq(schema.caixas.status, status));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const caixas = await query;

    const caixasComMovimentacoes = await Promise.all(
      caixas.map(async (caixa) => {
        const movimentacoes = await db
          .select({
            id: schema.movimentacoesCaixa.id,
            tipo: schema.movimentacoesCaixa.tipo,
            valor: schema.movimentacoesCaixa.valor,
            descricao: schema.movimentacoesCaixa.descricao,
            vendaId: schema.movimentacoesCaixa.vendaId,
            criadoEm: schema.movimentacoesCaixa.criadoEm,
            usuarioNome: schema.usuarios.nome
          })
          .from(schema.movimentacoesCaixa)
          .leftJoin(schema.usuarios, eq(schema.movimentacoesCaixa.usuarioId, schema.usuarios.id))
          .where(eq(schema.movimentacoesCaixa.caixaId, caixa.caixaId))
          .orderBy(schema.movimentacoesCaixa.criadoEm);

        let movimentacoesFiltradas = movimentacoes;
        if (tipo && tipo !== 'todos') {
          movimentacoesFiltradas = movimentacoes.filter(m => m.tipo === tipo);
        }

        const totalVendas = movimentacoesFiltradas
          .filter(m => m.tipo === 'venda')
          .reduce((sum, m) => sum + parseFloat(m.valor || 0), 0);
        
        const totalSangrias = movimentacoesFiltradas
          .filter(m => m.tipo === 'sangria')
          .reduce((sum, m) => sum + parseFloat(m.valor || 0), 0);
        
        const totalSuprimentos = movimentacoesFiltradas
          .filter(m => m.tipo === 'suprimento')
          .reduce((sum, m) => sum + parseFloat(m.valor || 0), 0);

        const saldoCalculado = parseFloat(caixa.valorInicial || 0) + totalVendas + totalSuprimentos - totalSangrias;

        return {
          ...caixa,
          movimentacoes: movimentacoesFiltradas,
          resumo: {
            totalVendas,
            totalSangrias,
            totalSuprimentos,
            saldoCalculado,
            diferencaCaixa: caixa.valorFinal ? parseFloat(caixa.valorFinal) - saldoCalculado : null
          }
        };
      })
    );

    res.json(caixasComMovimentacoes);
  } catch (error) {
    console.error('Erro ao gerar relatório de fluxo de caixa:', error);
    res.status(500).json({ error: 'Erro ao gerar relatório de fluxo de caixa' });
  }
});

// Relatório de Vendas
app.get('/api/relatorios/vendas', verifyToken, checkPermission('relatorios'), async (req, res) => {
  try {
    const { dataInicio, dataFim, clienteId, usuarioId, formaPagamento } = req.query;
    
    let query = db
      .select({
        id: schema.vendas.id,
        dataVenda: schema.vendas.dataVenda,
        valorTotal: schema.vendas.valorTotal,
        valorDesconto: schema.vendas.valorDesconto,
        valorFinal: schema.vendas.valorFinal,
        formaPagamento: schema.vendas.formaPagamento,
        clienteNome: schema.clientes.nome,
        usuarioNome: schema.usuarios.nome,
        clienteId: schema.vendas.clienteId,
        usuarioId: schema.vendas.usuarioId
      })
      .from(schema.vendas)
      .leftJoin(schema.clientes, eq(schema.vendas.clienteId, schema.clientes.id))
      .leftJoin(schema.usuarios, eq(schema.vendas.usuarioId, schema.usuarios.id))
      .orderBy(desc(schema.vendas.dataVenda));

    const conditions = [];
    
    if (dataInicio) {
      conditions.push(sql`${schema.vendas.dataVenda} >= ${new Date(dataInicio)}`);
    }
    
    if (dataFim) {
      const dataFimDate = new Date(dataFim);
      dataFimDate.setHours(23, 59, 59, 999);
      conditions.push(sql`${schema.vendas.dataVenda} <= ${dataFimDate}`);
    }
    
    if (clienteId) {
      conditions.push(eq(schema.vendas.clienteId, parseInt(clienteId)));
    }
    
    if (usuarioId) {
      conditions.push(eq(schema.vendas.usuarioId, parseInt(usuarioId)));
    }
    
    if (formaPagamento) {
      conditions.push(eq(schema.vendas.formaPagamento, formaPagamento));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const vendas = await query;

    const resumo = {
      totalVendas: vendas.length,
      valorTotal: vendas.reduce((sum, v) => sum + parseFloat(v.valorFinal || 0), 0),
      ticketMedio: vendas.length > 0 ? vendas.reduce((sum, v) => sum + parseFloat(v.valorFinal || 0), 0) / vendas.length : 0
    };

    res.json({ vendas, resumo });
  } catch (error) {
    console.error('Erro ao gerar relatório de vendas:', error);
    res.status(500).json({ error: 'Erro ao gerar relatório de vendas' });
  }
});

// Relatório de Produtos
app.get('/api/relatorios/produtos', verifyToken, checkPermission('relatorios'), async (req, res) => {
  try {
    const { categoriaId, marcaId, estoqueMinimo } = req.query;
    
    let query = db
      .select({
        id: schema.produtos.id,
        nome: schema.produtos.nome,
        preco: schema.produtos.preco,
        quantidade: schema.produtos.quantidade,
        categoria: schema.categorias.nome,
        marca: schema.marcas.nome,
        categoriaId: schema.produtos.categoriaId,
        marcaId: schema.produtos.marcaId
      })
      .from(schema.produtos)
      .leftJoin(schema.categorias, eq(schema.produtos.categoriaId, schema.categorias.id))
      .leftJoin(schema.marcas, eq(schema.produtos.marcaId, schema.marcas.id))
      .orderBy(schema.produtos.nome);

    const conditions = [];
    
    if (categoriaId) {
      conditions.push(eq(schema.produtos.categoriaId, parseInt(categoriaId)));
    }
    
    if (marcaId) {
      conditions.push(eq(schema.produtos.marcaId, parseInt(marcaId)));
    }
    
    if (estoqueMinimo) {
      conditions.push(sql`${schema.produtos.quantidade} <= ${parseInt(estoqueMinimo)}`);
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const produtos = await query;

    const camposPersonalizados = await db.select().from(schema.camposPersonalizados).where(eq(schema.camposPersonalizados.ativo, true));
    
    const produtosComCampos = await Promise.all(produtos.map(async (produto) => {
      const valoresCampos = await db
        .select({
          campoId: schema.valoresCamposPersonalizados.campoId,
          valor: schema.valoresCamposPersonalizados.valor
        })
        .from(schema.valoresCamposPersonalizados)
        .where(eq(schema.valoresCamposPersonalizados.produtoId, produto.id));
      
      const camposObj = {};
      valoresCampos.forEach(vc => {
        const campo = camposPersonalizados.find(c => c.id === vc.campoId);
        if (campo) {
          camposObj[campo.nome] = vc.valor;
        }
      });
      
      return {
        ...produto,
        camposPersonalizados: camposObj
      };
    }));

    const resumo = {
      totalProdutos: produtos.length,
      valorTotalEstoque: produtos.reduce((sum, p) => sum + (parseFloat(p.preco || 0) * p.quantidade), 0),
      produtosEstoqueBaixo: produtos.filter(p => p.quantidade <= 5).length
    };

    res.json({ produtos: produtosComCampos, resumo, camposPersonalizados });
  } catch (error) {
    console.error('Erro ao gerar relatório de produtos:', error);
    res.status(500).json({ error: 'Erro ao gerar relatório de produtos' });
  }
});

// Relatório de Clientes
app.get('/api/relatorios/clientes', verifyToken, checkPermission('relatorios'), async (req, res) => {
  try {
    const { tipoPessoa, cidade, estado } = req.query;
    
    let query = db
      .select()
      .from(schema.clientes)
      .orderBy(schema.clientes.nome);

    const conditions = [];
    
    if (tipoPessoa) {
      conditions.push(eq(schema.clientes.tipoPessoa, tipoPessoa));
    }
    
    if (cidade) {
      conditions.push(eq(schema.clientes.cidade, cidade));
    }
    
    if (estado) {
      conditions.push(eq(schema.clientes.estado, estado));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const clientes = await query;

    const resumo = {
      totalClientes: clientes.length,
      pessoasFisicas: clientes.filter(c => c.tipoPessoa === 'pf').length,
      pessoasJuridicas: clientes.filter(c => c.tipoPessoa === 'pj').length
    };

    res.json({ clientes, resumo });
  } catch (error) {
    console.error('Erro ao gerar relatório de clientes:', error);
    res.status(500).json({ error: 'Erro ao gerar relatório de clientes' });
  }
});

// Relatório de Ordens de Serviço
app.get('/api/relatorios/ordens-servico', verifyToken, checkPermission('relatorios'), async (req, res) => {
  try {
    const { dataInicio, dataFim, status, clienteId } = req.query;
    
    let query = db
      .select({
        id: schema.ordensServico.id,
        numeroOS: schema.ordensServico.numeroOS,
        dataEntrada: schema.ordensServico.dataEntrada,
        dataSaida: schema.ordensServico.dataSaida,
        status: schema.ordensServico.status,
        valorServico: schema.ordensServico.valorServico,
        clienteNome: schema.clientes.nome,
        clienteId: schema.ordensServico.clienteId
      })
      .from(schema.ordensServico)
      .leftJoin(schema.clientes, eq(schema.ordensServico.clienteId, schema.clientes.id))
      .orderBy(desc(schema.ordensServico.dataEntrada));

    const conditions = [];
    
    if (dataInicio) {
      conditions.push(sql`${schema.ordensServico.dataEntrada} >= ${new Date(dataInicio)}`);
    }
    
    if (dataFim) {
      const dataFimDate = new Date(dataFim);
      dataFimDate.setHours(23, 59, 59, 999);
      conditions.push(sql`${schema.ordensServico.dataEntrada} <= ${dataFimDate}`);
    }
    
    if (status) {
      conditions.push(eq(schema.ordensServico.status, status));
    }
    
    if (clienteId) {
      conditions.push(eq(schema.ordensServico.clienteId, parseInt(clienteId)));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const ordens = await query;

    const resumo = {
      totalOrdens: ordens.length,
      valorTotal: ordens.reduce((sum, o) => sum + parseFloat(o.valorServico || 0), 0),
      aguardandoAprovacao: ordens.filter(o => o.status === 'aguardando_aprovacao').length,
      emAndamento: ordens.filter(o => o.status === 'em_andamento').length,
      concluidas: ordens.filter(o => o.status === 'concluida').length
    };

    res.json({ ordens, resumo });
  } catch (error) {
    console.error('Erro ao gerar relatório de ordens de serviço:', error);
    res.status(500).json({ error: 'Erro ao gerar relatório de ordens de serviço' });
  }
});

// Relatório Financeiro
app.get('/api/relatorios/financeiro', verifyToken, checkPermission('relatorios'), async (req, res) => {
  try {
    const { dataInicio, dataFim, tipo, status } = req.query;
    
    const conditionsPagar = [];
    const conditionsReceber = [];
    
    if (dataInicio) {
      const dataInicioDate = new Date(dataInicio);
      conditionsPagar.push(sql`${schema.contasPagar.dataVencimento} >= ${dataInicioDate}`);
      conditionsReceber.push(sql`${schema.contasReceber.dataVencimento} >= ${dataInicioDate}`);
    }
    
    if (dataFim) {
      const dataFimDate = new Date(dataFim);
      dataFimDate.setHours(23, 59, 59, 999);
      conditionsPagar.push(sql`${schema.contasPagar.dataVencimento} <= ${dataFimDate}`);
      conditionsReceber.push(sql`${schema.contasReceber.dataVencimento} <= ${dataFimDate}`);
    }
    
    if (status) {
      conditionsPagar.push(eq(schema.contasPagar.status, status));
      conditionsReceber.push(eq(schema.contasReceber.status, status));
    }

    let lancamentos = [];
    
    if (!tipo || tipo === 'pagar') {
      let queryPagar = db
        .select({
          id: schema.contasPagar.id,
          descricao: schema.contasPagar.descricao,
          valor: schema.contasPagar.valor,
          dataVencimento: schema.contasPagar.dataVencimento,
          dataPagamento: schema.contasPagar.dataPagamento,
          status: schema.contasPagar.status,
          categoriaId: schema.contasPagar.categoriaId
        })
        .from(schema.contasPagar);
      
      if (conditionsPagar.length > 0) {
        queryPagar = queryPagar.where(and(...conditionsPagar));
      }
      
      const contasPagar = await queryPagar;
      
      lancamentos = [...lancamentos, ...contasPagar.map(c => ({
        ...c,
        tipo: 'pagar',
        categoria: c.categoriaId
      }))];
    }
    
    if (!tipo || tipo === 'receber') {
      let queryReceber = db
        .select({
          id: schema.contasReceber.id,
          descricao: schema.contasReceber.descricao,
          valor: schema.contasReceber.valor,
          dataVencimento: schema.contasReceber.dataVencimento,
          dataPagamento: schema.contasReceber.dataRecebimento,
          status: schema.contasReceber.status,
          categoriaId: schema.contasReceber.categoriaId
        })
        .from(schema.contasReceber);
      
      if (conditionsReceber.length > 0) {
        queryReceber = queryReceber.where(and(...conditionsReceber));
      }
      
      const contasReceber = await queryReceber;
      
      lancamentos = [...lancamentos, ...contasReceber.map(c => ({
        ...c,
        tipo: 'receber',
        categoria: c.categoriaId
      }))];
    }
    
    lancamentos.sort((a, b) => new Date(b.dataVencimento) - new Date(a.dataVencimento));

    const resumo = {
      totalLancamentos: lancamentos.length,
      totalPagar: lancamentos.filter(l => l.tipo === 'pagar').reduce((sum, l) => sum + parseFloat(l.valor || 0), 0),
      totalReceber: lancamentos.filter(l => l.tipo === 'receber').reduce((sum, l) => sum + parseFloat(l.valor || 0), 0),
      saldoGeral: lancamentos.filter(l => l.tipo === 'receber').reduce((sum, l) => sum + parseFloat(l.valor || 0), 0) - lancamentos.filter(l => l.tipo === 'pagar').reduce((sum, l) => sum + parseFloat(l.valor || 0), 0),
      pagas: lancamentos.filter(l => l.status === 'pago').length,
      pendentes: lancamentos.filter(l => l.status === 'pendente').length,
      vencidas: lancamentos.filter(l => l.status === 'vencido').length
    };

    res.json({ lancamentos, resumo });
  } catch (error) {
    console.error('Erro ao gerar relatório financeiro:', error);
    res.status(500).json({ error: 'Erro ao gerar relatório financeiro' });
  }
});

app.get('/api/modelos-etiquetas', verifyToken, checkPermission('etiquetas'), async (req, res) => {
  try {
    const modelos = await db.select().from(schema.modelosEtiquetas).orderBy(desc(schema.modelosEtiquetas.id));
    res.json(modelos);
  } catch (error) {
    console.error('Erro ao buscar modelos de etiquetas:', error);
    res.status(500).json({ error: 'Erro ao buscar modelos de etiquetas' });
  }
});

app.post('/api/modelos-etiquetas', verifyToken, checkPermission('etiquetas'), async (req, res) => {
  try {
    const { nome, descricao, largura, altura, margens, campos, incluirCodigoBarras, incluirQRCode, qrCodePosicao, qrCodeTamanho, barcodePosicao, barcodeTamanho, padrao } = req.body;
    
    if (padrao) {
      await db.update(schema.modelosEtiquetas)
        .set({ padrao: false })
        .where(eq(schema.modelosEtiquetas.padrao, true));
    }
    
    const [novoModelo] = await db.insert(schema.modelosEtiquetas).values({
      nome,
      descricao,
      largura,
      altura,
      margens: margens || { top: 5, right: 5, bottom: 5, left: 5 },
      campos: campos || [],
      incluirCodigoBarras: incluirCodigoBarras !== undefined ? incluirCodigoBarras : true,
      incluirQRCode: incluirQRCode !== undefined ? incluirQRCode : false,
      qrCodePosicao: qrCodePosicao || null,
      qrCodeTamanho: qrCodeTamanho || null,
      barcodePosicao: barcodePosicao || null,
      barcodeTamanho: barcodeTamanho || null,
      padrao: padrao || false
    }).returning();
    
    res.status(201).json(novoModelo);
  } catch (error) {
    console.error('Erro ao criar modelo de etiqueta:', error);
    res.status(500).json({ error: 'Erro ao criar modelo de etiqueta' });
  }
});

app.put('/api/modelos-etiquetas/:id', verifyToken, checkPermission('etiquetas'), async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, descricao, largura, altura, margens, campos, incluirCodigoBarras, incluirQRCode, qrCodePosicao, qrCodeTamanho, barcodePosicao, barcodeTamanho, padrao, ativo } = req.body;
    
    if (padrao) {
      await db.update(schema.modelosEtiquetas)
        .set({ padrao: false })
        .where(eq(schema.modelosEtiquetas.padrao, true));
    }
    
    const [modeloAtualizado] = await db.update(schema.modelosEtiquetas)
      .set({
        nome,
        descricao,
        largura,
        altura,
        margens,
        campos,
        incluirCodigoBarras,
        incluirQRCode,
        qrCodePosicao: qrCodePosicao || null,
        qrCodeTamanho: qrCodeTamanho || null,
        barcodePosicao: barcodePosicao || null,
        barcodeTamanho: barcodeTamanho || null,
        padrao,
        ativo
      })
      .where(eq(schema.modelosEtiquetas.id, parseInt(id)))
      .returning();
    
    if (!modeloAtualizado) {
      return res.status(404).json({ error: 'Modelo não encontrado' });
    }
    
    res.json(modeloAtualizado);
  } catch (error) {
    console.error('Erro ao atualizar modelo de etiqueta:', error);
    res.status(500).json({ error: 'Erro ao atualizar modelo de etiqueta' });
  }
});

app.delete('/api/modelos-etiquetas/:id', verifyToken, checkPermission('etiquetas'), async (req, res) => {
  try {
    const { id } = req.params;
    await db.delete(schema.modelosEtiquetas).where(eq(schema.modelosEtiquetas.id, parseInt(id)));
    res.json({ message: 'Modelo excluído com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir modelo de etiqueta:', error);
    res.status(500).json({ error: 'Erro ao excluir modelo de etiqueta' });
  }
});

app.post('/api/etiquetas/gerar', verifyToken, checkPermission('etiquetas'), async (req, res) => {
  try {
    const { produtosIds, modeloId, colunas, linhas } = req.body;
    
    let modelo;
    if (modeloId) {
      [modelo] = await db.select().from(schema.modelosEtiquetas).where(eq(schema.modelosEtiquetas.id, modeloId)).limit(1);
    } else {
      [modelo] = await db.select().from(schema.modelosEtiquetas).where(eq(schema.modelosEtiquetas.padrao, true)).limit(1);
    }
    
    if (!modelo) {
      return res.status(404).json({ error: 'Modelo de etiqueta não encontrado' });
    }
    
    const idsArray = Array.isArray(produtosIds) ? produtosIds : [produtosIds];
    const produtos = await db.select().from(schema.produtos)
      .where(inArray(schema.produtos.id, idsArray));
    
    if (produtos.length === 0) {
      return res.status(404).json({ error: 'Nenhum produto encontrado' });
    }
    
    const [configEmpresa] = await db.select({
      logoUrl: schema.configEmpresa.logoUrl
    }).from(schema.configEmpresa).limit(1);
    
    const { gerarEtiquetasPDF } = await import('./etiquetas.js');
    const pdfBuffer = await gerarEtiquetasPDF(produtos, modelo, { 
      colunas: colunas || 3, 
      linhas: linhas || 8,
      logoUrl: configEmpresa?.logoUrl || null
    });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=etiquetas.pdf');
    res.send(pdfBuffer);
  } catch (error) {
    console.error('Erro ao gerar etiquetas:', error);
    res.status(500).json({ error: 'Erro ao gerar etiquetas' });
  }
});

app.post('/api/etiquetas/gerar-html', verifyToken, checkPermission('etiquetas'), async (req, res) => {
  try {
    const { produtosIds, modeloId, colunas, linhas } = req.body;
    
    let modelo;
    if (modeloId) {
      [modelo] = await db.select().from(schema.modelosEtiquetas).where(eq(schema.modelosEtiquetas.id, modeloId)).limit(1);
    } else {
      [modelo] = await db.select().from(schema.modelosEtiquetas).where(eq(schema.modelosEtiquetas.padrao, true)).limit(1);
    }
    
    if (!modelo) {
      return res.status(404).json({ error: 'Modelo de etiqueta não encontrado' });
    }
    
    const idsArray = Array.isArray(produtosIds) ? produtosIds : [produtosIds];
    const produtos = await db.select().from(schema.produtos)
      .where(inArray(schema.produtos.id, idsArray));
    
    if (produtos.length === 0) {
      return res.status(404).json({ error: 'Nenhum produto encontrado' });
    }
    
    const camposPersonalizados = await db.select().from(schema.camposPersonalizados).where(eq(schema.camposPersonalizados.ativo, true));
    
    const produtosComCampos = await Promise.all(produtos.map(async (produto) => {
      const valoresCampos = await db
        .select({
          campoId: schema.valoresCamposPersonalizados.campoId,
          valor: schema.valoresCamposPersonalizados.valor
        })
        .from(schema.valoresCamposPersonalizados)
        .where(eq(schema.valoresCamposPersonalizados.produtoId, produto.id));
      
      const camposObj = {};
      valoresCampos.forEach(vc => {
        const campo = camposPersonalizados.find(c => c.id === vc.campoId);
        if (campo) {
          camposObj[campo.nome] = vc.valor;
        }
      });
      
      return {
        ...produto,
        camposPersonalizados: camposObj
      };
    }));
    
    const [configEmpresa] = await db.select({
      logoUrl: schema.configEmpresa.logoUrl
    }).from(schema.configEmpresa).limit(1);
    
    const { gerarEtiquetasHTML } = await import('./etiquetasHtml.js');
    const html = await gerarEtiquetasHTML(produtosComCampos, modelo, { 
      colunas: colunas || 3, 
      linhas: linhas || 8,
      logoUrl: configEmpresa?.logoUrl || null,
      camposPersonalizados
    });
    
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (error) {
    console.error('Erro ao gerar etiquetas HTML:', error);
    res.status(500).json({ error: 'Erro ao gerar etiquetas' });
  }
});

async function registrarMovimentacaoEstoque(produtoId, quantidade, tipoMovimentacao, usuarioId, observacao = null, refs = {}) {
  const [produtoAntes] = await db.select().from(schema.produtos).where(eq(schema.produtos.id, produtoId)).limit(1);
  
  if (!produtoAntes) {
    throw new Error('Produto não encontrado');
  }

  const quantidadeAnterior = produtoAntes.quantidade;
  const quantidadeNova = quantidadeAnterior + quantidade;

  await db.insert(schema.movimentacoesEstoque).values({
    produtoId,
    tipoMovimentacao,
    quantidade,
    quantidadeAnterior,
    quantidadeNova,
    usuarioId,
    notaEntradaId: refs.notaEntradaId || null,
    vendaId: refs.vendaId || null,
    ordemServicoId: refs.ordemServicoId || null,
    observacao
  });

  await db.update(schema.produtos)
    .set({ quantidade: quantidadeNova })
    .where(eq(schema.produtos.id, produtoId));

  return { quantidadeAnterior, quantidadeNova };
}

app.post('/api/movimentacoes-estoque/manual', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const { produtoId, quantidade, tipoMovimentacao, observacao } = req.body;

    if (!produtoId || !quantidade || !tipoMovimentacao) {
      return res.status(400).json({ error: 'Dados incompletos' });
    }

    const tiposPermitidos = [
      'entrada_manual',
      'inventario_inicial',
      'devolucao_cliente',
      'producao_propria',
      'ajuste_inventario',
      'saida_manual',
      'perda',
      'uso_interno'
    ];

    if (!tiposPermitidos.includes(tipoMovimentacao)) {
      return res.status(400).json({ error: 'Tipo de movimentação inválido' });
    }

    const resultado = await registrarMovimentacaoEstoque(
      produtoId,
      parseInt(quantidade),
      tipoMovimentacao,
      req.user.id,
      observacao
    );

    res.json({
      message: 'Movimentação registrada com sucesso',
      quantidadeAnterior: resultado.quantidadeAnterior,
      quantidadeNova: resultado.quantidadeNova
    });
  } catch (error) {
    console.error('Erro ao registrar movimentação:', error);
    res.status(500).json({ error: error.message || 'Erro ao registrar movimentação' });
  }
});

app.get('/api/movimentacoes-estoque', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const { produtoId, tipoMovimentacao, dataInicio, dataFim } = req.query;
    
    let query = db.select({
      id: schema.movimentacoesEstoque.id,
      produtoId: schema.movimentacoesEstoque.produtoId,
      produtoNome: schema.produtos.nome,
      tipoMovimentacao: schema.movimentacoesEstoque.tipoMovimentacao,
      quantidade: schema.movimentacoesEstoque.quantidade,
      quantidadeAnterior: schema.movimentacoesEstoque.quantidadeAnterior,
      quantidadeNova: schema.movimentacoesEstoque.quantidadeNova,
      usuarioId: schema.movimentacoesEstoque.usuarioId,
      usuarioNome: schema.usuarios.nome,
      observacao: schema.movimentacoesEstoque.observacao,
      notaEntradaId: schema.movimentacoesEstoque.notaEntradaId,
      vendaId: schema.movimentacoesEstoque.vendaId,
      ordemServicoId: schema.movimentacoesEstoque.ordemServicoId,
      criadoEm: schema.movimentacoesEstoque.criadoEm
    })
    .from(schema.movimentacoesEstoque)
    .leftJoin(schema.produtos, eq(schema.movimentacoesEstoque.produtoId, schema.produtos.id))
    .leftJoin(schema.usuarios, eq(schema.movimentacoesEstoque.usuarioId, schema.usuarios.id))
    .orderBy(desc(schema.movimentacoesEstoque.criadoEm));

    const movimentacoes = await query;

    let resultado = movimentacoes;

    if (produtoId) {
      resultado = resultado.filter(m => m.produtoId === parseInt(produtoId));
    }

    if (tipoMovimentacao) {
      resultado = resultado.filter(m => m.tipoMovimentacao === tipoMovimentacao);
    }

    if (dataInicio) {
      const inicio = new Date(dataInicio);
      resultado = resultado.filter(m => new Date(m.criadoEm) >= inicio);
    }

    if (dataFim) {
      const fim = new Date(dataFim);
      fim.setHours(23, 59, 59, 999);
      resultado = resultado.filter(m => new Date(m.criadoEm) <= fim);
    }

    res.json(resultado);
  } catch (error) {
    console.error('Erro ao buscar movimentações:', error);
    res.status(500).json({ error: 'Erro ao buscar movimentações' });
  }
});

app.get('/api/movimentacoes-estoque/produto/:produtoId', verifyToken, checkPermission('estoque'), async (req, res) => {
  try {
    const { produtoId } = req.params;
    
    const movimentacoes = await db.select({
      id: schema.movimentacoesEstoque.id,
      tipoMovimentacao: schema.movimentacoesEstoque.tipoMovimentacao,
      quantidade: schema.movimentacoesEstoque.quantidade,
      quantidadeAnterior: schema.movimentacoesEstoque.quantidadeAnterior,
      quantidadeNova: schema.movimentacoesEstoque.quantidadeNova,
      usuarioNome: schema.usuarios.nome,
      observacao: schema.movimentacoesEstoque.observacao,
      criadoEm: schema.movimentacoesEstoque.criadoEm
    })
    .from(schema.movimentacoesEstoque)
    .leftJoin(schema.usuarios, eq(schema.movimentacoesEstoque.usuarioId, schema.usuarios.id))
    .where(eq(schema.movimentacoesEstoque.produtoId, parseInt(produtoId)))
    .orderBy(desc(schema.movimentacoesEstoque.criadoEm));

    res.json(movimentacoes);
  } catch (error) {
    console.error('Erro ao buscar movimentações do produto:', error);
    res.status(500).json({ error: 'Erro ao buscar movimentações' });
  }
});

// ============ MÓDULO DE COMPRAS ============
app.get('/api/compras', verifyToken, async (req, res) => {
  try {
    const compras = await db.select({
      id: schema.compras.id,
      fornecedorId: schema.compras.fornecedorId,
      fornecedorNome: schema.fornecedores.nome,
      usuarioId: schema.compras.usuarioId,
      usuarioNome: schema.usuarios.nome,
      numeroCompra: schema.compras.numeroCompra,
      dataCompra: schema.compras.dataCompra,
      dataEntrega: schema.compras.dataEntrega,
      status: schema.compras.status,
      valorTotal: schema.compras.valorTotal,
      valorFrete: schema.compras.valorFrete,
      valorDesconto: schema.compras.valorDesconto,
      valorFinal: schema.compras.valorFinal,
      formaPagamento: schema.compras.formaPagamento,
      observacoes: schema.compras.observacoes,
      criadoEm: schema.compras.criadoEm
    })
    .from(schema.compras)
    .leftJoin(schema.fornecedores, eq(schema.compras.fornecedorId, schema.fornecedores.id))
    .leftJoin(schema.usuarios, eq(schema.compras.usuarioId, schema.usuarios.id))
    .orderBy(desc(schema.compras.id));
    
    res.json(compras);
  } catch (error) {
    console.error('Erro ao buscar compras:', error);
    res.status(500).json({ error: 'Erro ao buscar compras' });
  }
});

app.get('/api/compras/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const [compra] = await db.select()
      .from(schema.compras)
      .where(eq(schema.compras.id, parseInt(id)))
      .limit(1);
    
    if (!compra) {
      return res.status(404).json({ error: 'Compra não encontrada' });
    }
    
    const itens = await db.select({
      id: schema.comprasItens.id,
      produtoId: schema.comprasItens.produtoId,
      produtoNome: schema.produtos.nome,
      descricao: schema.comprasItens.descricao,
      quantidade: schema.comprasItens.quantidade,
      quantidadeRecebida: schema.comprasItens.quantidadeRecebida,
      valorUnitario: schema.comprasItens.valorUnitario,
      valorTotal: schema.comprasItens.valorTotal
    })
    .from(schema.comprasItens)
    .leftJoin(schema.produtos, eq(schema.comprasItens.produtoId, schema.produtos.id))
    .where(eq(schema.comprasItens.compraId, parseInt(id)));
    
    res.json({ ...compra, itens });
  } catch (error) {
    console.error('Erro ao buscar compra:', error);
    res.status(500).json({ error: 'Erro ao buscar compra' });
  }
});

app.post('/api/compras', verifyToken, async (req, res) => {
  try {
    const { fornecedorId, dataEntrega, valorFrete, valorDesconto, formaPagamento, observacoes, itens } = req.body;
    
    if (!fornecedorId || !itens || itens.length === 0) {
      return res.status(400).json({ error: 'Dados incompletos' });
    }
    
    const valorTotal = itens.reduce((sum, item) => sum + parseFloat(item.valorTotal || 0), 0);
    const valorFinal = valorTotal + parseFloat(valorFrete || 0) - parseFloat(valorDesconto || 0);
    
    const [compra] = await db.insert(schema.compras).values({
      fornecedorId: parseInt(fornecedorId),
      usuarioId: req.user.id,
      numeroCompra: `COMP-${Date.now()}`,
      dataEntrega: dataEntrega ? new Date(dataEntrega) : null,
      status: 'pendente',
      valorTotal: valorTotal.toString(),
      valorFrete: (parseFloat(valorFrete) || 0).toString(),
      valorDesconto: (parseFloat(valorDesconto) || 0).toString(),
      valorFinal: valorFinal.toString(),
      formaPagamento,
      observacoes
    }).returning();
    
    for (const item of itens) {
      await db.insert(schema.comprasItens).values({
        compraId: compra.id,
        produtoId: item.produtoId ? parseInt(item.produtoId) : null,
        descricao: item.descricao,
        quantidade: item.quantidade.toString(),
        quantidadeRecebida: '0',
        valorUnitario: item.valorUnitario.toString(),
        valorTotal: item.valorTotal.toString()
      });
    }
    
    res.status(201).json(compra);
  } catch (error) {
    console.error('Erro ao criar compra:', error);
    res.status(500).json({ error: 'Erro ao criar compra' });
  }
});

app.put('/api/compras/:id/receber', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { itensRecebidos } = req.body; // Array: [{ itemId, quantidadeRecebida }]
    
    for (const item of itensRecebidos) {
      const [itemCompra] = await db.select()
        .from(schema.comprasItens)
        .where(eq(schema.comprasItens.id, item.itemId))
        .limit(1);
      
      if (!itemCompra) continue;
      
      const novaQuantidadeRecebida = parseFloat(itemCompra.quantidadeRecebida) + parseFloat(item.quantidadeRecebida);
      
      await db.update(schema.comprasItens)
        .set({ quantidadeRecebida: novaQuantidadeRecebida.toString() })
        .where(eq(schema.comprasItens.id, item.itemId));
      
      if (itemCompra.produtoId) {
        await registrarMovimentacaoEstoque(
          itemCompra.produtoId,
          parseInt(item.quantidadeRecebida),
          'entrada_compra',
          req.user.id,
          `Recebimento da compra #${id}`
        );
      }
    }
    
    const allItens = await db.select()
      .from(schema.comprasItens)
      .where(eq(schema.comprasItens.compraId, parseInt(id)));
    
    const todosRecebidos = allItens.every(item => 
      parseFloat(item.quantidadeRecebida) >= parseFloat(item.quantidade)
    );
    const algumaRecebida = allItens.some(item => parseFloat(item.quantidadeRecebida) > 0);
    
    const novoStatus = todosRecebidos ? 'recebido' : (algumaRecebida ? 'parcial' : 'pendente');
    
    await db.update(schema.compras)
      .set({ status: novoStatus })
      .where(eq(schema.compras.id, parseInt(id)));
    
    res.json({ message: 'Recebimento registrado com sucesso', status: novoStatus });
  } catch (error) {
    console.error('Erro ao receber compra:', error);
    res.status(500).json({ error: 'Erro ao receber compra' });
  }
});

// ============ TRANSFERÊNCIAS ENTRE LOJAS ============
app.get('/api/transferencias', verifyToken, async (req, res) => {
  try {
    const transferencias = await db.select({
      id: schema.transferenciasEstoque.id,
      unidadeOrigemId: schema.transferenciasEstoque.unidadeOrigemId,
      unidadeOrigemNome: sql`orig.nome`.as('unidadeOrigemNome'),
      unidadeDestinoId: schema.transferenciasEstoque.unidadeDestinoId,
      unidadeDestinoNome: sql`dest.nome`.as('unidadeDestinoNome'),
      usuarioNome: schema.usuarios.nome,
      numeroTransferencia: schema.transferenciasEstoque.numeroTransferencia,
      status: schema.transferenciasEstoque.status,
      dataSaida: schema.transferenciasEstoque.dataSaida,
      dataRecebimento: schema.transferenciasEstoque.dataRecebimento,
      observacoes: schema.transferenciasEstoque.observacoes,
      criadoEm: schema.transferenciasEstoque.criadoEm
    })
    .from(schema.transferenciasEstoque)
    .leftJoin(sql`unidades as orig`, sql`orig.id = transferencias_estoque.unidade_origem_id`)
    .leftJoin(sql`unidades as dest`, sql`dest.id = transferencias_estoque.unidade_destino_id`)
    .leftJoin(schema.usuarios, eq(schema.transferenciasEstoque.usuarioId, schema.usuarios.id))
    .orderBy(desc(schema.transferenciasEstoque.id));
    
    res.json(transferencias);
  } catch (error) {
    console.error('Erro ao buscar transferências:', error);
    res.status(500).json({ error: 'Erro ao buscar transferências' });
  }
});

app.post('/api/transferencias', verifyToken, async (req, res) => {
  try {
    const { unidadeOrigemId, unidadeDestinoId, itens, observacoes } = req.body;
    
    if (!unidadeOrigemId || !unidadeDestinoId || !itens || itens.length === 0) {
      return res.status(400).json({ error: 'Dados incompletos' });
    }
    
    const [transferencia] = await db.insert(schema.transferenciasEstoque).values({
      unidadeOrigemId: parseInt(unidadeOrigemId),
      unidadeDestinoId: parseInt(unidadeDestinoId),
      usuarioId: req.user.id,
      numeroTransferencia: `TRANS-${Date.now()}`,
      status: 'pendente',
      observacoes
    }).returning();
    
    for (const item of itens) {
      await db.insert(schema.transferenciasEstoqueItens).values({
        transferenciaId: transferencia.id,
        produtoId: parseInt(item.produtoId),
        quantidade: parseInt(item.quantidade),
        quantidadeRecebida: 0
      });
    }
    
    res.status(201).json(transferencia);
  } catch (error) {
    console.error('Erro ao criar transferência:', error);
    res.status(500).json({ error: 'Erro ao criar transferência' });
  }
});

app.put('/api/transferencias/:id/enviar', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    await db.update(schema.transferenciasEstoque)
      .set({ status: 'em_transito', dataSaida: new Date() })
      .where(eq(schema.transferenciasEstoque.id, parseInt(id)));
    
    res.json({ message: 'Transferência enviada com sucesso' });
  } catch (error) {
    console.error('Erro ao enviar transferência:', error);
    res.status(500).json({ error: 'Erro ao enviar transferência' });
  }
});

app.put('/api/transferencias/:id/receber', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { itensRecebidos } = req.body;
    
    for (const item of itensRecebidos) {
      await db.update(schema.transferenciasEstoqueItens)
        .set({ quantidadeRecebida: parseInt(item.quantidadeRecebida) })
        .where(eq(schema.transferenciasEstoqueItens.id, item.itemId));
    }
    
    await db.update(schema.transferenciasEstoque)
      .set({ status: 'recebida', dataRecebimento: new Date() })
      .where(eq(schema.transferenciasEstoque.id, parseInt(id)));
    
    res.json({ message: 'Transferência recebida com sucesso' });
  } catch (error) {
    console.error('Erro ao receber transferência:', error);
    res.status(500).json({ error: 'Erro ao receber transferência' });
  }
});

// ============ PEÇAS PARA ORDENS DE SERVIÇO ============
app.get('/api/pecas', verifyToken, async (req, res) => {
  try {
    const pecas = await db.select().from(schema.pecas).where(eq(schema.pecas.ativo, true));
    res.json(pecas);
  } catch (error) {
    console.error('Erro ao buscar peças:', error);
    res.status(500).json({ error: 'Erro ao buscar peças' });
  }
});

app.post('/api/pecas', verifyToken, async (req, res) => {
  try {
    const { nome, codigo, descricao, precoCusto, precoVenda, quantidade, estoqueMinimo, fornecedorId } = req.body;
    
    const [peca] = await db.insert(schema.pecas).values({
      nome,
      codigo,
      descricao,
      precoCusto: precoCusto ? precoCusto.toString() : '0',
      precoVenda: precoVenda ? precoVenda.toString() : '0',
      quantidade: parseInt(quantidade) || 0,
      estoqueMinimo: parseInt(estoqueMinimo) || 0,
      fornecedorId: fornecedorId ? parseInt(fornecedorId) : null,
      ativo: true
    }).returning();
    
    res.status(201).json(peca);
  } catch (error) {
    console.error('Erro ao criar peça:', error);
    res.status(500).json({ error: 'Erro ao criar peça' });
  }
});

app.post('/api/ordens-servico/:id/orcamento', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { descricao, valorMaoObra, pecas } = req.body;
    
    const valorPecas = pecas ? pecas.reduce((sum, p) => sum + (parseFloat(p.valorTotal) || 0), 0) : 0;
    const valorTotal = parseFloat(valorMaoObra) + valorPecas;
    
    const [orcamento] = await db.insert(schema.ordensServicoOrcamentos).values({
      ordemServicoId: parseInt(id),
      descricao,
      valorMaoObra: valorMaoObra.toString(),
      valorPecas: valorPecas.toString(),
      valorTotal: valorTotal.toString(),
      status: 'pendente'
    }).returning();
    
    if (pecas && pecas.length > 0) {
      for (const peca of pecas) {
        await db.insert(schema.ordensServicoPecas).values({
          ordemServicoId: parseInt(id),
          pecaId: parseInt(peca.pecaId),
          quantidade: parseInt(peca.quantidade),
          valorUnitario: peca.valorUnitario.toString(),
          valorTotal: peca.valorTotal.toString()
        });
      }
    }
    
    res.status(201).json(orcamento);
  } catch (error) {
    console.error('Erro ao criar orçamento:', error);
    res.status(500).json({ error: 'Erro ao criar orçamento' });
  }
});

app.put('/api/ordens-servico/orcamento/:id/aprovar', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    await db.update(schema.ordensServicoOrcamentos)
      .set({ status: 'aprovado', dataAprovacao: new Date() })
      .where(eq(schema.ordensServicoOrcamentos.id, parseInt(id)));
    
    res.json({ message: 'Orçamento aprovado com sucesso' });
  } catch (error) {
    console.error('Erro ao aprovar orçamento:', error);
    res.status(500).json({ error: 'Erro ao aprovar orçamento' });
  }
});

// ============ CRM ============
app.get('/api/crm/atividades', verifyToken, async (req, res) => {
  try {
    const { clienteId } = req.query;
    
    let query = db.select({
      id: schema.crmAtividades.id,
      clienteId: schema.crmAtividades.clienteId,
      clienteNome: schema.clientes.nome,
      usuarioNome: schema.usuarios.nome,
      tipo: schema.crmAtividades.tipo,
      assunto: schema.crmAtividades.assunto,
      descricao: schema.crmAtividades.descricao,
      dataAtividade: schema.crmAtividades.dataAtividade,
      dataLembrete: schema.crmAtividades.dataLembrete,
      status: schema.crmAtividades.status,
      criadoEm: schema.crmAtividades.criadoEm
    })
    .from(schema.crmAtividades)
    .leftJoin(schema.clientes, eq(schema.crmAtividades.clienteId, schema.clientes.id))
    .leftJoin(schema.usuarios, eq(schema.crmAtividades.usuarioId, schema.usuarios.id))
    .orderBy(desc(schema.crmAtividades.criadoEm));
    
    const atividades = await query;
    
    if (clienteId) {
      res.json(atividades.filter(a => a.clienteId === parseInt(clienteId)));
    } else {
      res.json(atividades);
    }
  } catch (error) {
    console.error('Erro ao buscar atividades:', error);
    res.status(500).json({ error: 'Erro ao buscar atividades' });
  }
});

app.post('/api/crm/atividades', verifyToken, async (req, res) => {
  try {
    const { clienteId, tipo, assunto, descricao, dataLembrete } = req.body;
    
    const [atividade] = await db.insert(schema.crmAtividades).values({
      clienteId: parseInt(clienteId),
      usuarioId: req.user.id,
      tipo,
      assunto,
      descricao,
      dataLembrete: dataLembrete ? new Date(dataLembrete) : null,
      status: 'concluida'
    }).returning();
    
    res.status(201).json(atividade);
  } catch (error) {
    console.error('Erro ao criar atividade:', error);
    res.status(500).json({ error: 'Erro ao criar atividade' });
  }
});

app.get('/api/crm/fidelidade/:clienteId', verifyToken, async (req, res) => {
  try {
    const { clienteId } = req.params;
    
    const [fidelidade] = await db.select()
      .from(schema.crmFidelidade)
      .where(eq(schema.crmFidelidade.clienteId, parseInt(clienteId)))
      .limit(1);
    
    if (!fidelidade) {
      return res.json({ pontosAtuais: 0, pontosAcumulados: 0, nivel: 'bronze' });
    }
    
    res.json(fidelidade);
  } catch (error) {
    console.error('Erro ao buscar fidelidade:', error);
    res.status(500).json({ error: 'Erro ao buscar fidelidade' });
  }
});

// ============ COMISSÕES E METAS ============
app.get('/api/comissoes', verifyToken, async (req, res) => {
  try {
    const { usuarioId, status } = req.query;
    
    let query = db.select({
      id: schema.comissoes.id,
      usuarioId: schema.comissoes.usuarioId,
      usuarioNome: schema.usuarios.nome,
      tipo: schema.comissoes.tipo,
      referenciaId: schema.comissoes.referenciaId,
      valorBase: schema.comissoes.valorBase,
      percentualComissao: schema.comissoes.percentualComissao,
      valorComissao: schema.comissoes.valorComissao,
      status: schema.comissoes.status,
      dataPagamento: schema.comissoes.dataPagamento,
      observacoes: schema.comissoes.observacoes,
      criadoEm: schema.comissoes.criadoEm
    })
    .from(schema.comissoes)
    .leftJoin(schema.usuarios, eq(schema.comissoes.usuarioId, schema.usuarios.id))
    .orderBy(desc(schema.comissoes.id));
    
    const comissoes = await query;
    let resultado = comissoes;
    
    if (usuarioId) {
      resultado = resultado.filter(c => c.usuarioId === parseInt(usuarioId));
    }
    
    if (status) {
      resultado = resultado.filter(c => c.status === status);
    }
    
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao buscar comissões:', error);
    res.status(500).json({ error: 'Erro ao buscar comissões' });
  }
});

app.get('/api/metas', verifyToken, async (req, res) => {
  try {
    const metas = await db.select().from(schema.metasVendas).orderBy(desc(schema.metasVendas.id));
    res.json(metas);
  } catch (error) {
    console.error('Erro ao buscar metas:', error);
    res.status(500).json({ error: 'Erro ao buscar metas' });
  }
});

app.post('/api/metas', verifyToken, async (req, res) => {
  try {
    const { usuarioId, tipo, periodo, mesReferencia, anoReferencia, valorMeta, quantidadeMeta, bonusPorcentagem } = req.body;
    
    const [meta] = await db.insert(schema.metasVendas).values({
      usuarioId: usuarioId ? parseInt(usuarioId) : null,
      tipo,
      periodo,
      mesReferencia: mesReferencia ? parseInt(mesReferencia) : null,
      anoReferencia: parseInt(anoReferencia),
      valorMeta: valorMeta.toString(),
      valorAlcancado: '0',
      quantidadeMeta: quantidadeMeta ? parseInt(quantidadeMeta) : null,
      quantidadeAlcancada: 0,
      bonusPorcentagem: bonusPorcentagem ? bonusPorcentagem.toString() : '0',
      bonusValor: '0',
      status: 'ativa'
    }).returning();
    
    res.status(201).json(meta);
  } catch (error) {
    console.error('Erro ao criar meta:', error);
    res.status(500).json({ error: 'Erro ao criar meta' });
  }
});

// ============ DRE (Demonstração de Resultado do Exercício) ============
app.get('/api/relatorios/dre', verifyToken, async (req, res) => {
  try {
    const { dataInicio, dataFim } = req.query;
    
    const inicio = dataInicio ? new Date(dataInicio) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const fim = dataFim ? new Date(dataFim) : new Date();
    fim.setHours(23, 59, 59, 999);
    
    // Receitas de vendas
    const vendas = await db.select()
      .from(schema.vendas)
      .where(and(
        sql`${schema.vendas.dataVenda} >= ${inicio}`,
        sql`${schema.vendas.dataVenda} <= ${fim}`
      ));
    
    const receitaVendas = vendas.reduce((sum, v) => sum + parseFloat(v.valorFinal || 0), 0);
    
    // Receitas de serviços
    const ordensServico = await db.select()
      .from(schema.ordensServico)
      .where(and(
        sql`${schema.ordensServico.dataConclusao} >= ${inicio}`,
        sql`${schema.ordensServico.dataConclusao} <= ${fim}`,
        eq(schema.ordensServico.status, 'concluida')
      ));
    
    const receitaServicos = ordensServico.reduce((sum, os) => sum + parseFloat(os.valorServico || 0), 0);
    
    // Custos (compras)
    const compras = await db.select()
      .from(schema.compras)
      .where(and(
        sql`${schema.compras.dataCompra} >= ${inicio}`,
        sql`${schema.compras.dataCompra} <= ${fim}`
      ));
    
    const custoCompras = compras.reduce((sum, c) => sum + parseFloat(c.valorFinal || 0), 0);
    
    // Despesas operacionais
    const despesas = await db.select()
      .from(schema.contasPagar)
      .where(and(
        sql`${schema.contasPagar.dataPagamento} >= ${inicio}`,
        sql`${schema.contasPagar.dataPagamento} <= ${fim}`,
        eq(schema.contasPagar.status, 'pago')
      ));
    
    const despesasOperacionais = despesas.reduce((sum, d) => sum + parseFloat(d.valor || 0), 0);
    
    // Comissões pagas
    const comissoesPagas = await db.select()
      .from(schema.comissoes)
      .where(and(
        sql`${schema.comissoes.dataPagamento} >= ${inicio}`,
        sql`${schema.comissoes.dataPagamento} <= ${fim}`,
        eq(schema.comissoes.status, 'paga')
      ));
    
    const custoComissoes = comissoesPagas.reduce((sum, c) => sum + parseFloat(c.valorComissao || 0), 0);
    
    // Cálculos DRE
    const receitaBruta = receitaVendas + receitaServicos;
    const receitaLiquida = receitaBruta; // Simplificado - aqui entraria impostos
    const lucrobruto = receitaLiquida - custoCompras;
    const despesasTotal = despesasOperacionais + custoComissoes;
    const lucroOperacional = lucrobruto - despesasTotal;
    const lucroLiquido = lucroOperacional; // Simplificado - aqui entraria IR
    
    const dre = {
      periodo: { inicio: inicio.toISOString(), fim: fim.toISOString() },
      receitaBruta: { vendas: receitaVendas, servicos: receitaServicos, total: receitaBruta },
      deducoes: { impostos: 0, devolucoes: 0, total: 0 },
      receitaLiquida,
      custos: { mercadorias: custoCompras, servicos: 0, total: custoCompras },
      lucroBruto: lucrobruto,
      despesas: { operacionais: despesasOperacionais, comissoes: custoComissoes, total: despesasTotal },
      lucroOperacional,
      resultadoFinanceiro: { receitas: 0, despesas: 0, total: 0 },
      lucroLiquido,
      margemBruta: receitaBruta > 0 ? ((lucrobruto / receitaBruta) * 100).toFixed(2) : 0,
      margemLiquida: receitaBruta > 0 ? ((lucroLiquido / receitaBruta) * 100).toFixed(2) : 0
    };
    
    res.json(dre);
  } catch (error) {
    console.error('Erro ao gerar DRE:', error);
    res.status(500).json({ error: 'Erro ao gerar DRE' });
  }
});

// ============ FLUXO DE CAIXA PROJETADO ============
app.get('/api/relatorios/fluxo-projetado', verifyToken, async (req, res) => {
  try {
    const { diasProjecao } = req.query;
    const dias = parseInt(diasProjecao) || 30;
    
    const hoje = new Date();
    const dataFim = new Date();
    dataFim.setDate(dataFim.getDate() + dias);
    
    // Contas a receber
    const contasReceber = await db.select()
      .from(schema.contasReceber)
      .where(and(
        eq(schema.contasReceber.status, 'pendente'),
        sql`${schema.contasReceber.dataVencimento} <= ${dataFim}`
      ));
    
    // Contas a pagar
    const contasPagar = await db.select()
      .from(schema.contasPagar)
      .where(and(
        eq(schema.contasPagar.status, 'pendente'),
        sql`${schema.contasPagar.dataVencimento} <= ${dataFim}`
      ));
    
    // Parcelas a receber
    const parcelasReceber = await db.select()
      .from(schema.parcelas)
      .where(and(
        eq(schema.parcelas.status, 'pendente'),
        sql`${schema.parcelas.dataVencimento} <= ${dataFim}`
      ));
    
    // Agrupar por data
    const fluxoPorDia = {};
    
    for (let d = new Date(hoje); d <= dataFim; d.setDate(d.getDate() + 1)) {
      const dataStr = d.toISOString().split('T')[0];
      fluxoPorDia[dataStr] = { entradas: 0, saidas: 0, saldo: 0 };
    }
    
    contasReceber.forEach(conta => {
      const dataStr = new Date(conta.dataVencimento).toISOString().split('T')[0];
      if (fluxoPorDia[dataStr]) {
        fluxoPorDia[dataStr].entradas += parseFloat(conta.valor);
      }
    });
    
    contasPagar.forEach(conta => {
      const dataStr = new Date(conta.dataVencimento).toISOString().split('T')[0];
      if (fluxoPorDia[dataStr]) {
        fluxoPorDia[dataStr].saidas += parseFloat(conta.valor);
      }
    });
    
    parcelasReceber.forEach(parcela => {
      const dataStr = new Date(parcela.dataVencimento).toISOString().split('T')[0];
      if (fluxoPorDia[dataStr]) {
        fluxoPorDia[dataStr].entradas += parseFloat(parcela.valorTotal);
      }
    });
    
    // Calcular saldo acumulado
    let saldoAcumulado = 0;
    const resultado = Object.keys(fluxoPorDia).sort().map(data => {
      const dia = fluxoPorDia[data];
      dia.saldo = dia.entradas - dia.saidas;
      saldoAcumulado += dia.saldo;
      return { data, ...dia, saldoAcumulado };
    });
    
    res.json(resultado);
  } catch (error) {
    console.error('Erro ao gerar fluxo projetado:', error);
    res.status(500).json({ error: 'Erro ao gerar fluxo projetado' });
  }
});

// ============ PARCELAMENTOS ============
app.post('/api/parcelamentos', verifyToken, async (req, res) => {
  try {
    const { tipo, referenciaId, clienteId, valorTotal, numeroParcelas, formaPagamento, dataInicio } = req.body;
    
    if (!tipo || !referenciaId || !valorTotal || !numeroParcelas) {
      return res.status(400).json({ error: 'Dados incompletos' });
    }
    
    const [parcelamento] = await db.insert(schema.parcelamentos).values({
      tipo,
      referenciaId: parseInt(referenciaId),
      clienteId: clienteId ? parseInt(clienteId) : null,
      valorTotal: valorTotal.toString(),
      numeroParcelas: parseInt(numeroParcelas),
      formaPagamento
    }).returning();
    
    const valorParcela = parseFloat(valorTotal) / parseInt(numeroParcelas);
    const dataBase = dataInicio ? new Date(dataInicio) : new Date();
    
    for (let i = 1; i <= parseInt(numeroParcelas); i++) {
      const dataVencimento = new Date(dataBase);
      dataVencimento.setMonth(dataVencimento.getMonth() + i);
      
      await db.insert(schema.parcelas).values({
        parcelamentoId: parcelamento.id,
        numeroParcela: i,
        valorParcela: valorParcela.toFixed(2),
        valorJuros: '0',
        valorMulta: '0',
        valorTotal: valorParcela.toFixed(2),
        dataVencimento,
        status: 'pendente'
      });
    }
    
    res.status(201).json(parcelamento);
  } catch (error) {
    console.error('Erro ao criar parcelamento:', error);
    res.status(500).json({ error: 'Erro ao criar parcelamento' });
  }
});

app.get('/api/parcelamentos/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const [parcelamento] = await db.select()
      .from(schema.parcelamentos)
      .where(eq(schema.parcelamentos.id, parseInt(id)))
      .limit(1);
    
    if (!parcelamento) {
      return res.status(404).json({ error: 'Parcelamento não encontrado' });
    }
    
    const parcelas = await db.select()
      .from(schema.parcelas)
      .where(eq(schema.parcelas.parcelamentoId, parseInt(id)))
      .orderBy(schema.parcelas.numeroParcela);
    
    res.json({ ...parcelamento, parcelas });
  } catch (error) {
    console.error('Erro ao buscar parcelamento:', error);
    res.status(500).json({ error: 'Erro ao buscar parcelamento' });
  }
});

app.put('/api/parcelas/:id/pagar', verifyToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { formaPagamento } = req.body;
    
    const [parcela] = await db.select()
      .from(schema.parcelas)
      .where(eq(schema.parcelas.id, parseInt(id)))
      .limit(1);
    
    if (!parcela) {
      return res.status(404).json({ error: 'Parcela não encontrada' });
    }
    
    const [config] = await db.select()
      .from(schema.configFinanceiro)
      .limit(1);
    
    let valorJuros = 0;
    let valorMulta = 0;
    const hoje = new Date();
    const vencimento = new Date(parcela.dataVencimento);
    
    if (hoje > vencimento) {
      const diasAtraso = Math.floor((hoje - vencimento) / (1000 * 60 * 60 * 24));
      
      if (config && config.multaAtraso) {
        valorMulta = (parseFloat(parcela.valorParcela) * parseFloat(config.multaAtraso)) / 100;
      }
      
      if (config && config.jurosMensalAtraso) {
        const mesesAtraso = diasAtraso / 30;
        valorJuros = (parseFloat(parcela.valorParcela) * parseFloat(config.jurosMensalAtraso) * mesesAtraso) / 100;
      }
    }
    
    const valorTotal = parseFloat(parcela.valorParcela) + valorJuros + valorMulta;
    
    await db.update(schema.parcelas)
      .set({
        status: 'pago',
        dataPagamento: new Date(),
        valorJuros: valorJuros.toFixed(2),
        valorMulta: valorMulta.toFixed(2),
        valorTotal: valorTotal.toFixed(2),
        formaPagamento
      })
      .where(eq(schema.parcelas.id, parseInt(id)));
    
    res.json({
      message: 'Parcela paga com sucesso',
      valorJuros: valorJuros.toFixed(2),
      valorMulta: valorMulta.toFixed(2),
      valorTotal: valorTotal.toFixed(2)
    });
  } catch (error) {
    console.error('Erro ao pagar parcela:', error);
    res.status(500).json({ error: 'Erro ao pagar parcela' });
  }
});

app.get('/api/parcelas/vencidas', verifyToken, async (req, res) => {
  try {
    const hoje = new Date();
    
    const parcelasVencidas = await db.select()
      .from(schema.parcelas)
      .where(and(
        eq(schema.parcelas.status, 'pendente'),
        sql`${schema.parcelas.dataVencimento} < ${hoje}`
      ))
      .orderBy(schema.parcelas.dataVencimento);
    
    res.json(parcelasVencidas);
  } catch (error) {
    console.error('Erro ao buscar parcelas vencidas:', error);
    res.status(500).json({ error: 'Erro ao buscar parcelas vencidas' });
  }
});

// ============ CUPONS E PROMOÇÕES ============
app.get('/api/cupons', verifyToken, async (req, res) => {
  try {
    const cupons = await db.select().from(schema.cupons).orderBy(desc(schema.cupons.id));
    res.json(cupons);
  } catch (error) {
    console.error('Erro ao buscar cupons:', error);
    res.status(500).json({ error: 'Erro ao buscar cupons' });
  }
});

app.post('/api/cupons', verifyToken, async (req, res) => {
  try {
    const { codigo, descricao, tipo, valor, valorMinimo, usosPorCliente, usosTotal, dataInicio, dataFim, produtosIds, categoriasIds } = req.body;
    
    if (!codigo || !tipo || !valor || !dataInicio || !dataFim) {
      return res.status(400).json({ error: 'Dados incompletos' });
    }
    
    const [cupom] = await db.insert(schema.cupons).values({
      codigo: codigo.toUpperCase(),
      descricao,
      tipo,
      valor: valor.toString(),
      valorMinimo: (parseFloat(valorMinimo) || 0).toString(),
      usosPorCliente: parseInt(usosPorCliente) || 1,
      usosTotal: usosTotal ? parseInt(usosTotal) : null,
      usosAtuais: 0,
      dataInicio: new Date(dataInicio),
      dataFim: new Date(dataFim),
      ativo: true,
      produtosIds: produtosIds || [],
      categoriasIds: categoriasIds || []
    }).returning();
    
    res.status(201).json(cupom);
  } catch (error) {
    console.error('Erro ao criar cupom:', error);
    res.status(500).json({ error: 'Erro ao criar cupom' });
  }
});

app.post('/api/cupons/validar', verifyToken, async (req, res) => {
  try {
    const { codigo, clienteId, valorCompra, produtosIds } = req.body;
    
    const [cupom] = await db.select()
      .from(schema.cupons)
      .where(eq(schema.cupons.codigo, codigo.toUpperCase()))
      .limit(1);
    
    if (!cupom) {
      return res.status(404).json({ error: 'Cupom não encontrado' });
    }
    
    if (!cupom.ativo) {
      return res.status(400).json({ error: 'Cupom inativo' });
    }
    
    const agora = new Date();
    if (agora < new Date(cupom.dataInicio) || agora > new Date(cupom.dataFim)) {
      return res.status(400).json({ error: 'Cupom fora do período de validade' });
    }
    
    if (parseFloat(valorCompra) < parseFloat(cupom.valorMinimo)) {
      return res.status(400).json({ error: `Valor mínimo da compra: R$ ${cupom.valorMinimo}` });
    }
    
    if (cupom.usosTotal && cupom.usosAtuais >= cupom.usosTotal) {
      return res.status(400).json({ error: 'Cupom esgotado' });
    }
    
    const usosCliente = await db.select()
      .from(schema.cuponsUsos)
      .where(and(
        eq(schema.cuponsUsos.cupomId, cupom.id),
        eq(schema.cuponsUsos.clienteId, parseInt(clienteId))
      ));
    
    if (usosCliente.length >= cupom.usosPorCliente) {
      return res.status(400).json({ error: 'Limite de usos por cliente atingido' });
    }
    
    let valorDesconto = 0;
    if (cupom.tipo === 'percentual') {
      valorDesconto = (parseFloat(valorCompra) * parseFloat(cupom.valor)) / 100;
    } else {
      valorDesconto = parseFloat(cupom.valor);
    }
    
    res.json({
      valido: true,
      cupom,
      valorDesconto: valorDesconto.toFixed(2)
    });
  } catch (error) {
    console.error('Erro ao validar cupom:', error);
    res.status(500).json({ error: 'Erro ao validar cupom' });
  }
});

// ============ CAMPANHAS DE MARKETING ============
app.get('/api/campanhas', verifyToken, checkPermission('relatorios'), async (req, res) => {
  try {
    const campanhas = await db.select().from(schema.campanhas).orderBy(desc(schema.campanhas.criadoEm));
    res.json(campanhas);
  } catch (error) {
    console.error('Erro ao buscar campanhas:', error);
    res.status(500).json({ error: 'Erro ao buscar campanhas' });
  }
});

app.post('/api/campanhas', verifyToken, checkPermission('relatorios'), async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.dataInicio && typeof data.dataInicio === 'string') {
      data.dataInicio = new Date(data.dataInicio);
    }
    if (data.dataFim && typeof data.dataFim === 'string') {
      data.dataFim = new Date(data.dataFim);
    }
    if (data.descontoPercentual === '' || data.descontoPercentual === null) {
      data.descontoPercentual = null;
    }
    if (data.descontoValor === '' || data.descontoValor === null) {
      data.descontoValor = null;
    }
    if (data.diasAntesAniversario === '' || data.diasAntesAniversario === null) {
      data.diasAntesAniversario = 0;
    }
    if (data.diasDepoisAniversario === '' || data.diasDepoisAniversario === null) {
      data.diasDepoisAniversario = 7;
    }
    const [campanha] = await db.insert(schema.campanhas).values(data).returning();
    res.json(campanha);
  } catch (error) {
    console.error('Erro ao criar campanha:', error);
    res.status(500).json({ error: 'Erro ao criar campanha' });
  }
});

app.put('/api/campanhas/:id', verifyToken, checkPermission('relatorios'), async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.dataInicio && typeof data.dataInicio === 'string') {
      data.dataInicio = new Date(data.dataInicio);
    }
    if (data.dataFim && typeof data.dataFim === 'string') {
      data.dataFim = new Date(data.dataFim);
    }
    if (data.descontoPercentual === '' || data.descontoPercentual === null) {
      data.descontoPercentual = null;
    }
    if (data.descontoValor === '' || data.descontoValor === null) {
      data.descontoValor = null;
    }
    if (data.diasAntesAniversario === '' || data.diasAntesAniversario === null) {
      data.diasAntesAniversario = 0;
    }
    if (data.diasDepoisAniversario === '' || data.diasDepoisAniversario === null) {
      data.diasDepoisAniversario = 7;
    }
    const [campanha] = await db
      .update(schema.campanhas)
      .set(data)
      .where(eq(schema.campanhas.id, parseInt(req.params.id)))
      .returning();
    res.json(campanha);
  } catch (error) {
    console.error('Erro ao atualizar campanha:', error);
    res.status(500).json({ error: 'Erro ao atualizar campanha' });
  }
});

app.delete('/api/campanhas/:id', verifyToken, checkPermission('relatorios'), async (req, res) => {
  try {
    await db.delete(schema.campanhas).where(eq(schema.campanhas.id, parseInt(req.params.id)));
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar campanha:', error);
    res.status(500).json({ error: 'Erro ao deletar campanha' });
  }
});

app.get('/api/campanhas/aniversariantes/hoje', verifyToken, checkPermission('relatorios'), async (req, res) => {
  try {
    const hoje = new Date();
    const mesHoje = hoje.getMonth() + 1;
    const diaHoje = hoje.getDate();
    
    const aniversariantes = await db
      .select()
      .from(schema.clientes)
      .where(sql`EXTRACT(MONTH FROM ${schema.clientes.dataNascimento}) = ${mesHoje} AND EXTRACT(DAY FROM ${schema.clientes.dataNascimento}) = ${diaHoje}`);
    
    res.json(aniversariantes);
  } catch (error) {
    console.error('Erro ao buscar aniversariantes:', error);
    res.status(500).json({ error: 'Erro ao buscar aniversariantes' });
  }
});

app.get('/api/campanhas/aniversariantes/mes', verifyToken, checkPermission('relatorios'), async (req, res) => {
  try {
    const hoje = new Date();
    const mesHoje = hoje.getMonth() + 1;
    
    const aniversariantes = await db
      .select()
      .from(schema.clientes)
      .where(sql`EXTRACT(MONTH FROM ${schema.clientes.dataNascimento}) = ${mesHoje}`)
      .orderBy(sql`EXTRACT(DAY FROM ${schema.clientes.dataNascimento})`);
    
    res.json(aniversariantes);
  } catch (error) {
    console.error('Erro ao buscar aniversariantes do mês:', error);
    res.status(500).json({ error: 'Erro ao buscar aniversariantes do mês' });
  }
});

app.get('/api/campanhas/aniversariantes/proximos', verifyToken, checkPermission('relatorios'), async (req, res) => {
  try {
    const dias = parseInt(req.query.dias) || 7;
    const hoje = new Date();
    const dataFinal = new Date();
    dataFinal.setDate(hoje.getDate() + dias);
    
    const mesInicio = hoje.getMonth() + 1;
    const diaInicio = hoje.getDate();
    const mesFim = dataFinal.getMonth() + 1;
    const diaFim = dataFinal.getDate();
    
    let aniversariantes;
    if (mesInicio === mesFim) {
      aniversariantes = await db
        .select()
        .from(schema.clientes)
        .where(sql`EXTRACT(MONTH FROM ${schema.clientes.dataNascimento}) = ${mesInicio} AND EXTRACT(DAY FROM ${schema.clientes.dataNascimento}) BETWEEN ${diaInicio} AND ${diaFim}`)
        .orderBy(sql`EXTRACT(DAY FROM ${schema.clientes.dataNascimento})`);
    } else {
      aniversariantes = await db
        .select()
        .from(schema.clientes)
        .where(
          sql`(EXTRACT(MONTH FROM ${schema.clientes.dataNascimento}) = ${mesInicio} AND EXTRACT(DAY FROM ${schema.clientes.dataNascimento}) >= ${diaInicio}) OR (EXTRACT(MONTH FROM ${schema.clientes.dataNascimento}) = ${mesFim} AND EXTRACT(DAY FROM ${schema.clientes.dataNascimento}) <= ${diaFim})`
        )
        .orderBy(sql`EXTRACT(MONTH FROM ${schema.clientes.dataNascimento}), EXTRACT(DAY FROM ${schema.clientes.dataNascimento})`);
    }
    
    res.json(aniversariantes);
  } catch (error) {
    console.error('Erro ao buscar próximos aniversariantes:', error);
    res.status(500).json({ error: 'Erro ao buscar próximos aniversariantes' });
  }
});

app.post('/api/campanhas/:id/enviar', verifyToken, checkPermission('relatorios'), async (req, res) => {
  try {
    const { clienteId } = req.body;
    const campanhaId = parseInt(req.params.id);
    
    await db.insert(schema.campanhasEnvios).values({
      campanhaId,
      clienteId,
      status: 'enviado'
    });
    
    await db
      .update(schema.campanhas)
      .set({ enviados: sql`${schema.campanhas.enviados} + 1` })
      .where(eq(schema.campanhas.id, campanhaId));
    
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao registrar envio:', error);
    res.status(500).json({ error: 'Erro ao registrar envio' });
  }
});

app.get('/api/campanhas/:id/envios', verifyToken, checkPermission('relatorios'), async (req, res) => {
  try {
    const envios = await db
      .select({
        id: schema.campanhasEnvios.id,
        dataEnvio: schema.campanhasEnvios.dataEnvio,
        dataUtilizacao: schema.campanhasEnvios.dataUtilizacao,
        status: schema.campanhasEnvios.status,
        cliente: {
          id: schema.clientes.id,
          nome: schema.clientes.nome,
          telefone: schema.clientes.telefone,
          email: schema.clientes.email
        }
      })
      .from(schema.campanhasEnvios)
      .leftJoin(schema.clientes, eq(schema.campanhasEnvios.clienteId, schema.clientes.id))
      .where(eq(schema.campanhasEnvios.campanhaId, parseInt(req.params.id)))
      .orderBy(desc(schema.campanhasEnvios.dataEnvio));
    
    res.json(envios);
  } catch (error) {
    console.error('Erro ao buscar envios:', error);
    res.status(500).json({ error: 'Erro ao buscar envios' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

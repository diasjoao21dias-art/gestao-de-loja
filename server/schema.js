import { pgTable, serial, varchar, text, integer, timestamp, boolean, decimal, json, uuid } from 'drizzle-orm/pg-core';

export const usuarios = pgTable('usuarios', {
  id: serial('id').primaryKey(),
  nome: varchar('nome', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  senha: varchar('senha', { length: 255 }).notNull(),
  cargo: varchar('cargo', { length: 100 }),
  permissoes: json('permissoes').default({}),
  ativo: boolean('ativo').default(true),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const categorias = pgTable('categorias', {
  id: serial('id').primaryKey(),
  nome: varchar('nome', { length: 255 }).notNull(),
  descricao: text('descricao')
});

export const marcas = pgTable('marcas', {
  id: serial('id').primaryKey(),
  nome: varchar('nome', { length: 255 }).notNull()
});

export const produtos = pgTable('produtos', {
  id: serial('id').primaryKey(),
  nome: varchar('nome', { length: 255 }).notNull(),
  codigo: varchar('codigo', { length: 100 }),
  categoriaId: integer('categoria_id').references(() => categorias.id),
  marcaId: integer('marca_id').references(() => marcas.id),
  modelo: varchar('modelo', { length: 255 }),
  cor: varchar('cor', { length: 100 }),
  armazenamento: varchar('armazenamento', { length: 100 }),
  imei: varchar('imei', { length: 100 }).unique(),
  preco: decimal('preco', { precision: 10, scale: 2 }),
  quantidade: integer('quantidade').default(0),
  fotos: json('fotos').default([]),
  descricao: text('descricao'),
  garantiaMeses: integer('garantia_meses').default(3),
  garantiaCondicoes: text('garantia_condicoes'),
  ativo: boolean('ativo').default(true),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const clientes = pgTable('clientes', {
  id: serial('id').primaryKey(),
  nome: varchar('nome', { length: 255 }).notNull(),
  tipoPessoa: varchar('tipo_pessoa', { length: 2 }),
  cpf: varchar('cpf', { length: 14 }),
  cnpj: varchar('cnpj', { length: 18 }),
  telefone: varchar('telefone', { length: 20 }),
  email: varchar('email', { length: 255 }),
  dataNascimento: timestamp('data_nascimento'),
  endereco: text('endereco'),
  cep: varchar('cep', { length: 10 }),
  bairro: varchar('bairro', { length: 100 }),
  cidade: varchar('cidade', { length: 100 }),
  estado: varchar('estado', { length: 2 }),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const caixas = pgTable('caixas', {
  id: serial('id').primaryKey(),
  usuarioId: integer('usuario_id').references(() => usuarios.id).notNull(),
  valorInicial: decimal('valor_inicial', { precision: 10, scale: 2 }).notNull(),
  valorFinal: decimal('valor_final', { precision: 10, scale: 2 }),
  status: varchar('status', { length: 20 }).default('aberto'),
  dataAbertura: timestamp('data_abertura').defaultNow(),
  dataFechamento: timestamp('data_fechamento'),
  observacoesAbertura: text('observacoes_abertura'),
  observacoesFechamento: text('observacoes_fechamento')
});

export const movimentacoesCaixa = pgTable('movimentacoes_caixa', {
  id: serial('id').primaryKey(),
  caixaId: integer('caixa_id').references(() => caixas.id).notNull(),
  usuarioId: integer('usuario_id').references(() => usuarios.id).notNull(),
  tipo: varchar('tipo', { length: 20 }).notNull(),
  valor: decimal('valor', { precision: 10, scale: 2 }).notNull(),
  descricao: text('descricao'),
  vendaId: integer('venda_id').references(() => vendas.id),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const vendas = pgTable('vendas', {
  id: serial('id').primaryKey(),
  clienteId: integer('cliente_id').references(() => clientes.id),
  usuarioId: integer('usuario_id').references(() => usuarios.id),
  caixaId: integer('caixa_id').references(() => caixas.id),
  total: decimal('total', { precision: 10, scale: 2 }).notNull(),
  valorTotal: decimal('valor_total', { precision: 10, scale: 2 }),
  desconto: decimal('desconto', { precision: 10, scale: 2 }).default('0'),
  valorDesconto: decimal('valor_desconto', { precision: 10, scale: 2 }).default('0'),
  valorFinal: decimal('valor_final', { precision: 10, scale: 2 }).notNull(),
  status: varchar('status', { length: 50 }).default('concluida'),
  formaPagamento: varchar('forma_pagamento', { length: 100 }),
  observacoes: text('observacoes'),
  dataVenda: timestamp('data_venda').defaultNow(),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const vendasItens = pgTable('vendas_itens', {
  id: serial('id').primaryKey(),
  vendaId: integer('venda_id').references(() => vendas.id),
  produtoId: integer('produto_id').references(() => produtos.id),
  quantidade: integer('quantidade').notNull(),
  precoUnitario: decimal('preco_unitario', { precision: 10, scale: 2 }).notNull(),
  subtotal: decimal('subtotal', { precision: 10, scale: 2 }).notNull()
});

export const vendasPagamentos = pgTable('vendas_pagamentos', {
  id: serial('id').primaryKey(),
  vendaId: integer('venda_id').references(() => vendas.id),
  formaPagamento: varchar('forma_pagamento', { length: 100 }).notNull(),
  valor: decimal('valor', { precision: 10, scale: 2 }).notNull(),
  produtoTrocaId: integer('produto_troca_id').references(() => produtos.id),
  observacoes: text('observacoes')
});

export const ordensServico = pgTable('ordens_servico', {
  id: serial('id').primaryKey(),
  numeroOS: varchar('numero_os', { length: 50 }),
  clienteId: integer('cliente_id').references(() => clientes.id),
  usuarioId: integer('usuario_id').references(() => usuarios.id),
  produtoDescricao: text('produto_descricao').notNull(),
  imei: varchar('imei', { length: 100 }),
  checklistEntrada: json('checklist_entrada').default({}),
  checklistSaida: json('checklist_saida').default({}),
  servicosDescricao: text('servicos_descricao'),
  valorServico: decimal('valor_servico', { precision: 10, scale: 2 }),
  status: varchar('status', { length: 50 }).default('aberta'),
  garantiaMeses: integer('garantia_meses').default(3),
  garantiaCondicoes: text('garantia_condicoes'),
  observacoes: text('observacoes'),
  dataEntrada: timestamp('data_entrada').defaultNow(),
  dataPrevisao: timestamp('data_previsao'),
  dataSaida: timestamp('data_saida'),
  dataConclusao: timestamp('data_conclusao')
});

export const ordensServicoPagamentos = pgTable('ordens_servico_pagamentos', {
  id: serial('id').primaryKey(),
  ordemServicoId: integer('ordem_servico_id').references(() => ordensServico.id),
  formaPagamento: varchar('forma_pagamento', { length: 100 }).notNull(),
  valor: decimal('valor', { precision: 10, scale: 2 }).notNull(),
  dataPagamento: timestamp('data_pagamento').defaultNow()
});

export const catalogos = pgTable('catalogos', {
  id: serial('id').primaryKey(),
  uuid: uuid('uuid').defaultRandom().unique(),
  nome: varchar('nome', { length: 255 }).notNull(),
  descricao: text('descricao'),
  produtosIds: json('produtos_ids').default([]),
  ativo: boolean('ativo').default(true),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const unidades = pgTable('unidades', {
  id: serial('id').primaryKey(),
  nome: varchar('nome', { length: 255 }).notNull(),
  endereco: text('endereco'),
  telefone: varchar('telefone', { length: 20 }),
  responsavel: varchar('responsavel', { length: 255 }),
  ativo: boolean('ativo').default(true),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const categoriasFinanceiras = pgTable('categorias_financeiras', {
  id: serial('id').primaryKey(),
  nome: varchar('nome', { length: 255 }).notNull(),
  tipo: varchar('tipo', { length: 50 }).notNull(),
  descricao: text('descricao')
});

export const contasPagar = pgTable('contas_pagar', {
  id: serial('id').primaryKey(),
  descricao: text('descricao').notNull(),
  categoriaId: integer('categoria_id').references(() => categoriasFinanceiras.id),
  valor: decimal('valor', { precision: 10, scale: 2 }).notNull(),
  dataVencimento: timestamp('data_vencimento').notNull(),
  dataPagamento: timestamp('data_pagamento'),
  status: varchar('status', { length: 50 }).default('pendente'),
  fornecedor: varchar('fornecedor', { length: 255 }),
  observacoes: text('observacoes'),
  unidadeId: integer('unidade_id').references(() => unidades.id),
  usuarioId: integer('usuario_id').references(() => usuarios.id),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const contasReceber = pgTable('contas_receber', {
  id: serial('id').primaryKey(),
  descricao: text('descricao').notNull(),
  categoriaId: integer('categoria_id').references(() => categoriasFinanceiras.id),
  valor: decimal('valor', { precision: 10, scale: 2 }).notNull(),
  dataVencimento: timestamp('data_vencimento').notNull(),
  dataRecebimento: timestamp('data_recebimento'),
  status: varchar('status', { length: 50 }).default('pendente'),
  clienteId: integer('cliente_id').references(() => clientes.id),
  vendaId: integer('venda_id').references(() => vendas.id),
  ordemServicoId: integer('ordem_servico_id').references(() => ordensServico.id),
  observacoes: text('observacoes'),
  unidadeId: integer('unidade_id').references(() => unidades.id),
  usuarioId: integer('usuario_id').references(() => usuarios.id),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const fluxoCaixa = pgTable('fluxo_caixa', {
  id: serial('id').primaryKey(),
  tipo: varchar('tipo', { length: 50 }).notNull(),
  descricao: text('descricao').notNull(),
  valor: decimal('valor', { precision: 10, scale: 2 }).notNull(),
  data: timestamp('data').notNull(),
  categoriaId: integer('categoria_id').references(() => categoriasFinanceiras.id),
  contaPagarId: integer('conta_pagar_id').references(() => contasPagar.id),
  contaReceberId: integer('conta_receber_id').references(() => contasReceber.id),
  formaPagamento: varchar('forma_pagamento', { length: 100 }),
  unidadeId: integer('unidade_id').references(() => unidades.id),
  usuarioId: integer('usuario_id').references(() => usuarios.id),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const configEmpresa = pgTable('config_empresa', {
  id: serial('id').primaryKey(),
  nomeFantasia: varchar('nome_fantasia', { length: 255 }),
  razaoSocial: varchar('razao_social', { length: 255 }),
  cnpj: varchar('cnpj', { length: 18 }),
  inscricaoEstadual: varchar('inscricao_estadual', { length: 50 }),
  inscricaoMunicipal: varchar('inscricao_municipal', { length: 50 }),
  telefone: varchar('telefone', { length: 20 }),
  email: varchar('email', { length: 255 }),
  site: varchar('site', { length: 255 }),
  cep: varchar('cep', { length: 10 }),
  logradouro: varchar('logradouro', { length: 255 }),
  numero: varchar('numero', { length: 20 }),
  complemento: varchar('complemento', { length: 100 }),
  bairro: varchar('bairro', { length: 100 }),
  cidade: varchar('cidade', { length: 100 }),
  estado: varchar('estado', { length: 2 }),
  logoUrl: text('logo_url'),
  nomeExibicaoLogin: varchar('nome_exibicao_login', { length: 255 }),
  atualizadoEm: timestamp('atualizado_em').defaultNow()
});

export const configFiscal = pgTable('config_fiscal', {
  id: serial('id').primaryKey(),
  regimeTributario: varchar('regime_tributario', { length: 50 }),
  aliquotaIcms: decimal('aliquota_icms', { precision: 5, scale: 2 }),
  aliquotaIss: decimal('aliquota_iss', { precision: 5, scale: 2 }),
  aliquotaPis: decimal('aliquota_pis', { precision: 5, scale: 2 }),
  aliquotaCofins: decimal('aliquota_cofins', { precision: 5, scale: 2 }),
  certificadoDigital: text('certificado_digital'),
  senhaCertificado: varchar('senha_certificado', { length: 255 }),
  nfeProducao: boolean('nfe_producao').default(false),
  serieNfe: varchar('serie_nfe', { length: 10 }),
  proximoNumeroNfe: integer('proximo_numero_nfe').default(1),
  focusNfeApiKey: text('focus_nfe_api_key'),
  focusNfeAmbiente: varchar('focus_nfe_ambiente', { length: 20 }).default('homologacao'),
  atualizadoEm: timestamp('atualizado_em').defaultNow()
});

export const configProdutos = pgTable('config_produtos', {
  id: serial('id').primaryKey(),
  unidadeMedidaPadrao: varchar('unidade_medida_padrao', { length: 50 }),
  estoqueMinimoPadrao: integer('estoque_minimo_padrao').default(5),
  margemLucroPadrao: decimal('margem_lucro_padrao', { precision: 5, scale: 2 }),
  garantiaMesesPadrao: integer('garantia_meses_padrao').default(3),
  permitirEstoqueNegativo: boolean('permitir_estoque_negativo').default(false),
  controlarPorImei: boolean('controlar_por_imei').default(true),
  atualizadoEm: timestamp('atualizado_em').defaultNow()
});

export const configOrdemServico = pgTable('config_ordem_servico', {
  id: serial('id').primaryKey(),
  garantiaPadrao: integer('garantia_padrao').default(3),
  statusPadrao: varchar('status_padrao', { length: 50 }).default('aberta'),
  statusPersonalizados: json('status_personalizados').default([]),
  checklistEntradaPadrao: json('checklist_entrada_padrao').default([]),
  checklistSaidaPadrao: json('checklist_saida_padrao').default([]),
  termosCondicoes: text('termos_condicoes'),
  prazoEntregaPadrao: integer('prazo_entrega_padrao').default(7),
  atualizadoEm: timestamp('atualizado_em').defaultNow()
});

export const configClientes = pgTable('config_clientes', {
  id: serial('id').primaryKey(),
  cpfObrigatorio: boolean('cpf_obrigatorio').default(false),
  telefoneObrigatorio: boolean('telefone_obrigatorio').default(true),
  emailObrigatorio: boolean('email_obrigatorio').default(false),
  enderecoObrigatorio: boolean('endereco_obrigatorio').default(false),
  camposPersonalizados: json('campos_personalizados').default([]),
  categoriasCliente: json('categorias_cliente').default([]),
  atualizadoEm: timestamp('atualizado_em').defaultNow()
});

export const configFinanceiro = pgTable('config_financeiro', {
  id: serial('id').primaryKey(),
  formasPagamento: json('formas_pagamento').default(['Dinheiro', 'Cartão Débito', 'Cartão Crédito', 'PIX', 'Boleto']),
  taxaCartaoDebito: decimal('taxa_cartao_debito', { precision: 5, scale: 2 }).default('0'),
  taxaCartaoCredito: decimal('taxa_cartao_credito', { precision: 5, scale: 2 }).default('0'),
  taxaPix: decimal('taxa_pix', { precision: 5, scale: 2 }).default('0'),
  taxaBoleto: decimal('taxa_boleto', { precision: 5, scale: 2 }).default('0'),
  jurosMensalAtraso: decimal('juros_mensal_atraso', { precision: 5, scale: 2 }).default('0'),
  multaAtraso: decimal('multa_atraso', { precision: 5, scale: 2 }).default('0'),
  descontoMaximo: decimal('desconto_maximo', { precision: 5, scale: 2 }).default('0'),
  integracaoBancaria: boolean('integracao_bancaria').default(false),
  chavePixEmpresa: varchar('chave_pix_empresa', { length: 255 }),
  atualizadoEm: timestamp('atualizado_em').defaultNow()
});

export const configUploads = pgTable('config_uploads', {
  id: serial('id').primaryKey(),
  tamanhoMaximoMb: integer('tamanho_maximo_mb').default(5),
  formatosPermitidos: json('formatos_permitidos').default(['jpg', 'jpeg', 'png', 'pdf']),
  localArmazenamento: varchar('local_armazenamento', { length: 50 }).default('local'),
  urlBase: varchar('url_base', { length: 255 }),
  atualizadoEm: timestamp('atualizado_em').defaultNow()
});

export const fornecedores = pgTable('fornecedores', {
  id: serial('id').primaryKey(),
  nome: varchar('nome', { length: 255 }).notNull(),
  razaoSocial: varchar('razao_social', { length: 255 }),
  cnpj: varchar('cnpj', { length: 18 }),
  inscricaoEstadual: varchar('inscricao_estadual', { length: 50 }),
  telefone: varchar('telefone', { length: 20 }),
  email: varchar('email', { length: 255 }),
  endereco: text('endereco'),
  observacoes: text('observacoes'),
  ativo: boolean('ativo').default(true),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const notasFiscaisEmitidas = pgTable('notas_fiscais_emitidas', {
  id: serial('id').primaryKey(),
  tipo: varchar('tipo', { length: 20 }).notNull(),
  numero: varchar('numero', { length: 50 }),
  serie: varchar('serie', { length: 10 }),
  chaveAcesso: varchar('chave_acesso', { length: 44 }),
  vendaId: integer('venda_id').references(() => vendas.id),
  ordemServicoId: integer('ordem_servico_id').references(() => ordensServico.id),
  clienteId: integer('cliente_id').references(() => clientes.id),
  usuarioId: integer('usuario_id').references(() => usuarios.id),
  valor: decimal('valor', { precision: 10, scale: 2 }).notNull(),
  status: varchar('status', { length: 50 }).default('processando'),
  ambiente: varchar('ambiente', { length: 20 }).default('homologacao'),
  protocolo: varchar('protocolo', { length: 50 }),
  xmlEnvio: text('xml_envio'),
  xmlRetorno: text('xml_retorno'),
  linkDanfe: text('link_danfe'),
  linkXml: text('link_xml'),
  mensagemErro: text('mensagem_erro'),
  dataEmissao: timestamp('data_emissao'),
  dataCancelamento: timestamp('data_cancelamento'),
  motivoCancelamento: text('motivo_cancelamento'),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const notasFiscaisEntrada = pgTable('notas_fiscais_entrada', {
  id: serial('id').primaryKey(),
  fornecedorId: integer('fornecedor_id').references(() => fornecedores.id),
  usuarioId: integer('usuario_id').references(() => usuarios.id),
  numero: varchar('numero', { length: 50 }).notNull(),
  serie: varchar('serie', { length: 10 }),
  chaveAcesso: varchar('chave_acesso', { length: 44 }),
  dataEmissao: timestamp('data_emissao').notNull(),
  dataEntrada: timestamp('data_entrada').defaultNow(),
  valorTotal: decimal('valor_total', { precision: 10, scale: 2 }).notNull(),
  valorProdutos: decimal('valor_produtos', { precision: 10, scale: 2 }),
  valorFrete: decimal('valor_frete', { precision: 10, scale: 2 }).default('0'),
  valorSeguro: decimal('valor_seguro', { precision: 10, scale: 2 }).default('0'),
  valorDesconto: decimal('valor_desconto', { precision: 10, scale: 2 }).default('0'),
  valorOutrasDespesas: decimal('valor_outras_despesas', { precision: 10, scale: 2 }).default('0'),
  observacoes: text('observacoes'),
  xmlNota: text('xml_nota'),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const notasFiscaisEntradaItens = pgTable('notas_fiscais_entrada_itens', {
  id: serial('id').primaryKey(),
  notaEntradaId: integer('nota_entrada_id').references(() => notasFiscaisEntrada.id),
  produtoId: integer('produto_id').references(() => produtos.id),
  descricao: varchar('descricao', { length: 255 }).notNull(),
  quantidade: decimal('quantidade', { precision: 10, scale: 3 }).notNull(),
  valorUnitario: decimal('valor_unitario', { precision: 10, scale: 2 }).notNull(),
  valorTotal: decimal('valor_total', { precision: 10, scale: 2 }).notNull(),
  ncm: varchar('ncm', { length: 10 }),
  cfop: varchar('cfop', { length: 4 }),
  unidade: varchar('unidade', { length: 10 })
});

export const modelosEtiquetas = pgTable('modelos_etiquetas', {
  id: serial('id').primaryKey(),
  nome: varchar('nome', { length: 255 }).notNull(),
  descricao: text('descricao'),
  largura: decimal('largura', { precision: 5, scale: 2 }).default('50'),
  altura: decimal('altura', { precision: 5, scale: 2 }).default('30'),
  margens: json('margens').default({ top: 5, right: 5, bottom: 5, left: 5 }),
  campos: json('campos').default([]),
  incluirCodigoBarras: boolean('incluir_codigo_barras').default(true),
  incluirQRCode: boolean('incluir_qr_code').default(false),
  qrCodePosicao: json('qr_code_posicao'),
  qrCodeTamanho: json('qr_code_tamanho'),
  barcodePosicao: json('barcode_posicao'),
  barcodeTamanho: json('barcode_tamanho'),
  padrao: boolean('padrao').default(false),
  ativo: boolean('ativo').default(true),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const movimentacoesEstoque = pgTable('movimentacoes_estoque', {
  id: serial('id').primaryKey(),
  produtoId: integer('produto_id').references(() => produtos.id).notNull(),
  tipoMovimentacao: varchar('tipo_movimentacao', { length: 50 }).notNull(),
  quantidade: integer('quantidade').notNull(),
  quantidadeAnterior: integer('quantidade_anterior').notNull(),
  quantidadeNova: integer('quantidade_nova').notNull(),
  usuarioId: integer('usuario_id').references(() => usuarios.id).notNull(),
  notaEntradaId: integer('nota_entrada_id').references(() => notasFiscaisEntrada.id),
  vendaId: integer('venda_id').references(() => vendas.id),
  ordemServicoId: integer('ordem_servico_id').references(() => ordensServico.id),
  observacao: text('observacao'),
  criadoEm: timestamp('criado_em').defaultNow()
});

// ============ MÓDULO DE COMPRAS ============
export const compras = pgTable('compras', {
  id: serial('id').primaryKey(),
  fornecedorId: integer('fornecedor_id').references(() => fornecedores.id).notNull(),
  usuarioId: integer('usuario_id').references(() => usuarios.id).notNull(),
  numeroCompra: varchar('numero_compra', { length: 50 }),
  dataCompra: timestamp('data_compra').defaultNow(),
  dataEntrega: timestamp('data_entrega'),
  status: varchar('status', { length: 50 }).default('pendente'), // pendente, parcial, recebido, cancelado
  valorTotal: decimal('valor_total', { precision: 10, scale: 2 }).notNull(),
  valorFrete: decimal('valor_frete', { precision: 10, scale: 2 }).default('0'),
  valorDesconto: decimal('valor_desconto', { precision: 10, scale: 2 }).default('0'),
  valorFinal: decimal('valor_final', { precision: 10, scale: 2 }).notNull(),
  formaPagamento: varchar('forma_pagamento', { length: 100 }),
  observacoes: text('observacoes'),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const comprasItens = pgTable('compras_itens', {
  id: serial('id').primaryKey(),
  compraId: integer('compra_id').references(() => compras.id).notNull(),
  produtoId: integer('produto_id').references(() => produtos.id),
  descricao: varchar('descricao', { length: 255 }).notNull(),
  quantidade: decimal('quantidade', { precision: 10, scale: 3 }).notNull(),
  quantidadeRecebida: decimal('quantidade_recebida', { precision: 10, scale: 3 }).default('0'),
  valorUnitario: decimal('valor_unitario', { precision: 10, scale: 2 }).notNull(),
  valorTotal: decimal('valor_total', { precision: 10, scale: 2 }).notNull()
});

// ============ MÓDULO CRM ============
export const crmAtividades = pgTable('crm_atividades', {
  id: serial('id').primaryKey(),
  clienteId: integer('cliente_id').references(() => clientes.id).notNull(),
  usuarioId: integer('usuario_id').references(() => usuarios.id).notNull(),
  tipo: varchar('tipo', { length: 50 }).notNull(), // ligacao, email, reuniao, whatsapp, visita, nota
  assunto: varchar('assunto', { length: 255 }).notNull(),
  descricao: text('descricao'),
  dataAtividade: timestamp('data_atividade').defaultNow(),
  dataLembrete: timestamp('data_lembrete'),
  status: varchar('status', { length: 50 }).default('concluida'), // agendada, concluida, cancelada
  criadoEm: timestamp('criado_em').defaultNow()
});

export const crmSegmentos = pgTable('crm_segmentos', {
  id: serial('id').primaryKey(),
  nome: varchar('nome', { length: 255 }).notNull(),
  descricao: text('descricao'),
  cor: varchar('cor', { length: 20 }),
  regras: json('regras').default([]), // Critérios para segmentação automática
  criadoEm: timestamp('criado_em').defaultNow()
});

export const crmClientesSegmentos = pgTable('crm_clientes_segmentos', {
  id: serial('id').primaryKey(),
  clienteId: integer('cliente_id').references(() => clientes.id).notNull(),
  segmentoId: integer('segmento_id').references(() => crmSegmentos.id).notNull(),
  dataInclusao: timestamp('data_inclusao').defaultNow()
});

export const crmFidelidade = pgTable('crm_fidelidade', {
  id: serial('id').primaryKey(),
  clienteId: integer('cliente_id').references(() => clientes.id).notNull().unique(),
  pontosAtuais: integer('pontos_atuais').default(0),
  pontosAcumulados: integer('pontos_acumulados').default(0),
  pontosResgatados: integer('pontos_resgatados').default(0),
  nivel: varchar('nivel', { length: 50 }).default('bronze'), // bronze, prata, ouro, platina
  dataUltimaCompra: timestamp('data_ultima_compra'),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const crmFidelidadeHistorico = pgTable('crm_fidelidade_historico', {
  id: serial('id').primaryKey(),
  clienteId: integer('cliente_id').references(() => clientes.id).notNull(),
  tipo: varchar('tipo', { length: 50 }).notNull(), // ganho, resgate, expiracao, ajuste
  pontos: integer('pontos').notNull(),
  descricao: text('descricao'),
  vendaId: integer('venda_id').references(() => vendas.id),
  usuarioId: integer('usuario_id').references(() => usuarios.id),
  criadoEm: timestamp('criado_em').defaultNow()
});

// ============ CUPONS E PROMOÇÕES ============
export const cupons = pgTable('cupons', {
  id: serial('id').primaryKey(),
  codigo: varchar('codigo', { length: 50 }).notNull().unique(),
  descricao: text('descricao'),
  tipo: varchar('tipo', { length: 50 }).notNull(), // percentual, valor_fixo
  valor: decimal('valor', { precision: 10, scale: 2 }).notNull(),
  valorMinimo: decimal('valor_minimo', { precision: 10, scale: 2 }).default('0'),
  usosPorCliente: integer('usos_por_cliente').default(1),
  usosTotal: integer('usos_total'),
  usosAtuais: integer('usos_atuais').default(0),
  dataInicio: timestamp('data_inicio').notNull(),
  dataFim: timestamp('data_fim').notNull(),
  ativo: boolean('ativo').default(true),
  produtosIds: json('produtos_ids').default([]), // Vazio = todos os produtos
  categoriasIds: json('categorias_ids').default([]),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const cuponsUsos = pgTable('cupons_usos', {
  id: serial('id').primaryKey(),
  cupomId: integer('cupom_id').references(() => cupons.id).notNull(),
  clienteId: integer('cliente_id').references(() => clientes.id).notNull(),
  vendaId: integer('venda_id').references(() => vendas.id).notNull(),
  valorDesconto: decimal('valor_desconto', { precision: 10, scale: 2 }).notNull(),
  dataUso: timestamp('data_uso').defaultNow()
});

// ============ TRANSFERÊNCIAS ENTRE LOJAS ============
export const transferenciasEstoque = pgTable('transferencias_estoque', {
  id: serial('id').primaryKey(),
  unidadeOrigemId: integer('unidade_origem_id').references(() => unidades.id).notNull(),
  unidadeDestinoId: integer('unidade_destino_id').references(() => unidades.id).notNull(),
  usuarioId: integer('usuario_id').references(() => usuarios.id).notNull(),
  numeroTransferencia: varchar('numero_transferencia', { length: 50 }),
  status: varchar('status', { length: 50 }).default('pendente'), // pendente, em_transito, recebida, cancelada
  dataSaida: timestamp('data_saida'),
  dataRecebimento: timestamp('data_recebimento'),
  observacoes: text('observacoes'),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const transferenciasEstoqueItens = pgTable('transferencias_estoque_itens', {
  id: serial('id').primaryKey(),
  transferenciaId: integer('transferencia_id').references(() => transferenciasEstoque.id).notNull(),
  produtoId: integer('produto_id').references(() => produtos.id).notNull(),
  quantidade: integer('quantidade').notNull(),
  quantidadeRecebida: integer('quantidade_recebida').default(0)
});

// ============ PEÇAS PARA ORDENS DE SERVIÇO ============
export const pecas = pgTable('pecas', {
  id: serial('id').primaryKey(),
  nome: varchar('nome', { length: 255 }).notNull(),
  codigo: varchar('codigo', { length: 100 }),
  descricao: text('descricao'),
  precoCusto: decimal('preco_custo', { precision: 10, scale: 2 }),
  precoVenda: decimal('preco_venda', { precision: 10, scale: 2 }),
  quantidade: integer('quantidade').default(0),
  estoqueMinimo: integer('estoque_minimo').default(0),
  fornecedorId: integer('fornecedor_id').references(() => fornecedores.id),
  ativo: boolean('ativo').default(true),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const ordensServicoPecas = pgTable('ordens_servico_pecas', {
  id: serial('id').primaryKey(),
  ordemServicoId: integer('ordem_servico_id').references(() => ordensServico.id).notNull(),
  pecaId: integer('peca_id').references(() => pecas.id).notNull(),
  quantidade: integer('quantidade').notNull(),
  valorUnitario: decimal('valor_unitario', { precision: 10, scale: 2 }).notNull(),
  valorTotal: decimal('valor_total', { precision: 10, scale: 2 }).notNull()
});

export const ordensServicoFotos = pgTable('ordens_servico_fotos', {
  id: serial('id').primaryKey(),
  ordemServicoId: integer('ordem_servico_id').references(() => ordensServico.id).notNull(),
  tipo: varchar('tipo', { length: 50 }).notNull(), // entrada, durante, saida
  urlFoto: text('url_foto').notNull(),
  descricao: text('descricao'),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const ordensServicoOrcamentos = pgTable('ordens_servico_orcamentos', {
  id: serial('id').primaryKey(),
  ordemServicoId: integer('ordem_servico_id').references(() => ordensServico.id).notNull(),
  descricao: text('descricao').notNull(),
  valorMaoObra: decimal('valor_mao_obra', { precision: 10, scale: 2 }).notNull(),
  valorPecas: decimal('valor_pecas', { precision: 10, scale: 2 }).default('0'),
  valorTotal: decimal('valor_total', { precision: 10, scale: 2 }).notNull(),
  status: varchar('status', { length: 50 }).default('pendente'), // pendente, aprovado, rejeitado
  dataAprovacao: timestamp('data_aprovacao'),
  dataRejeicao: timestamp('data_rejeicao'),
  motivoRejeicao: text('motivo_rejeicao'),
  criadoEm: timestamp('criado_em').defaultNow()
});

// ============ PARCELAMENTOS ============
export const parcelamentos = pgTable('parcelamentos', {
  id: serial('id').primaryKey(),
  tipo: varchar('tipo', { length: 50 }).notNull(), // venda, ordem_servico, conta_receber
  referenciaId: integer('referencia_id').notNull(),
  clienteId: integer('cliente_id').references(() => clientes.id),
  valorTotal: decimal('valor_total', { precision: 10, scale: 2 }).notNull(),
  numeroParcelas: integer('numero_parcelas').notNull(),
  formaPagamento: varchar('forma_pagamento', { length: 100 }),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const parcelas = pgTable('parcelas', {
  id: serial('id').primaryKey(),
  parcelamentoId: integer('parcelamento_id').references(() => parcelamentos.id).notNull(),
  numeroParcela: integer('numero_parcela').notNull(),
  valorParcela: decimal('valor_parcela', { precision: 10, scale: 2 }).notNull(),
  valorJuros: decimal('valor_juros', { precision: 10, scale: 2 }).default('0'),
  valorMulta: decimal('valor_multa', { precision: 10, scale: 2 }).default('0'),
  valorTotal: decimal('valor_total', { precision: 10, scale: 2 }).notNull(),
  dataVencimento: timestamp('data_vencimento').notNull(),
  dataPagamento: timestamp('data_pagamento'),
  status: varchar('status', { length: 50 }).default('pendente'), // pendente, pago, vencido, cancelado
  formaPagamento: varchar('forma_pagamento', { length: 100 }),
  observacoes: text('observacoes')
});

// ============ COMISSÕES ============
export const comissoes = pgTable('comissoes', {
  id: serial('id').primaryKey(),
  usuarioId: integer('usuario_id').references(() => usuarios.id).notNull(),
  tipo: varchar('tipo', { length: 50 }).notNull(), // venda, ordem_servico
  referenciaId: integer('referencia_id').notNull(),
  valorBase: decimal('valor_base', { precision: 10, scale: 2 }).notNull(),
  percentualComissao: decimal('percentual_comissao', { precision: 5, scale: 2 }).notNull(),
  valorComissao: decimal('valor_comissao', { precision: 10, scale: 2 }).notNull(),
  status: varchar('status', { length: 50 }).default('pendente'), // pendente, paga, cancelada
  dataPagamento: timestamp('data_pagamento'),
  observacoes: text('observacoes'),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const metasVendas = pgTable('metas_vendas', {
  id: serial('id').primaryKey(),
  usuarioId: integer('usuario_id').references(() => usuarios.id),
  tipo: varchar('tipo', { length: 50 }).notNull(), // individual, equipe
  periodo: varchar('periodo', { length: 50 }).notNull(), // mensal, trimestral, anual
  mesReferencia: integer('mes_referencia'),
  anoReferencia: integer('ano_referencia').notNull(),
  valorMeta: decimal('valor_meta', { precision: 10, scale: 2 }).notNull(),
  valorAlcancado: decimal('valor_alcancado', { precision: 10, scale: 2 }).default('0'),
  quantidadeMeta: integer('quantidade_meta'),
  quantidadeAlcancada: integer('quantidade_alcancada').default(0),
  bonusPorcentagem: decimal('bonus_porcentagem', { precision: 5, scale: 2 }).default('0'),
  bonusValor: decimal('bonus_valor', { precision: 10, scale: 2 }).default('0'),
  status: varchar('status', { length: 50 }).default('ativa'), // ativa, concluida, cancelada
  criadoEm: timestamp('criado_em').defaultNow()
});

// ============ INVENTÁRIO ============
export const inventarios = pgTable('inventarios', {
  id: serial('id').primaryKey(),
  unidadeId: integer('unidade_id').references(() => unidades.id),
  usuarioId: integer('usuario_id').references(() => usuarios.id).notNull(),
  dataInicio: timestamp('data_inicio').defaultNow(),
  dataFim: timestamp('data_fim'),
  status: varchar('status', { length: 50 }).default('em_andamento'), // em_andamento, finalizado, cancelado
  observacoes: text('observacoes'),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const inventariosItens = pgTable('inventarios_itens', {
  id: serial('id').primaryKey(),
  inventarioId: integer('inventario_id').references(() => inventarios.id).notNull(),
  produtoId: integer('produto_id').references(() => produtos.id).notNull(),
  quantidadeSistema: integer('quantidade_sistema').notNull(),
  quantidadeContada: integer('quantidade_contada').notNull(),
  diferenca: integer('diferenca').notNull(),
  observacoes: text('observacoes')
});

// ============ CAMPANHAS DE MARKETING ============
export const campanhas = pgTable('campanhas', {
  id: serial('id').primaryKey(),
  nome: varchar('nome', { length: 255 }).notNull(),
  tipo: varchar('tipo', { length: 50 }).notNull(), // aniversario, promocional, fidelidade, black_friday, natal, etc
  descricao: text('descricao'),
  descontoPercentual: decimal('desconto_percentual', { precision: 5, scale: 2 }),
  descontoValor: decimal('desconto_valor', { precision: 10, scale: 2 }),
  cupomCodigo: varchar('cupom_codigo', { length: 50 }),
  dataInicio: timestamp('data_inicio').notNull(),
  dataFim: timestamp('data_fim').notNull(),
  diasAntesAniversario: integer('dias_antes_aniversario').default(0), // quantos dias antes do aniversário enviar
  diasDepoisAniversario: integer('dias_depois_aniversario').default(7), // quantos dias depois do aniversário é válido
  ativo: boolean('ativo').default(true),
  mensagem: text('mensagem'), // mensagem personalizada para a campanha
  enviados: integer('enviados').default(0), // contador de quantas vezes foi enviado
  utilizados: integer('utilizados').default(0), // contador de quantas vezes foi utilizado
  criadoEm: timestamp('criado_em').defaultNow()
});

export const campanhasEnvios = pgTable('campanhas_envios', {
  id: serial('id').primaryKey(),
  campanhaId: integer('campanha_id').references(() => campanhas.id).notNull(),
  clienteId: integer('cliente_id').references(() => clientes.id).notNull(),
  dataEnvio: timestamp('data_envio').defaultNow(),
  dataUtilizacao: timestamp('data_utilizacao'),
  vendaId: integer('venda_id').references(() => vendas.id),
  status: varchar('status', { length: 50 }).default('enviado') // enviado, visualizado, utilizado, expirado
});

// ============ CAMPOS PERSONALIZADOS ============
export const camposPersonalizados = pgTable('campos_personalizados', {
  id: serial('id').primaryKey(),
  nome: varchar('nome', { length: 255 }).notNull(),
  tipo: varchar('tipo', { length: 50 }).notNull(), // texto, numero, lista, data, sim_nao
  opcoes: json('opcoes').default([]), // Para tipo 'lista', armazena as opções disponíveis
  obrigatorio: boolean('obrigatorio').default(false),
  ordem: integer('ordem').default(0), // Para definir a ordem de exibição
  ativo: boolean('ativo').default(true),
  criadoEm: timestamp('criado_em').defaultNow()
});

export const valoresCamposPersonalizados = pgTable('valores_campos_personalizados', {
  id: serial('id').primaryKey(),
  produtoId: integer('produto_id').references(() => produtos.id).notNull(),
  campoId: integer('campo_id').references(() => camposPersonalizados.id).notNull(),
  valor: text('valor') // Armazena o valor como texto, conversão feita no frontend conforme o tipo
});

import { useState, useEffect } from 'react';
import { 
  exportarExcelProfissional, 
  exportarCSVProfissional, 
  exportarPDFProfissional 
} from '../services/exportService';
import { formatCurrency } from '../utils/formatters';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

export default function Relatorios({ apiUrl, token }) {
  const [abaAtiva, setAbaAtiva] = useState('vendas');
  const [carregando, setCarregando] = useState(false);
  const [dadosEmpresa, setDadosEmpresa] = useState({});
  
  const [dadosVendas, setDadosVendas] = useState(null);
  const [dadosProdutos, setDadosProdutos] = useState(null);
  const [dadosClientes, setDadosClientes] = useState(null);
  const [dadosOrdens, setDadosOrdens] = useState(null);
  const [dadosFinanceiro, setDadosFinanceiro] = useState(null);
  const [dadosFluxoCaixa, setDadosFluxoCaixa] = useState(null);
  const [dadosDRE, setDadosDRE] = useState(null);
  const [dadosFluxoProjetado, setDadosFluxoProjetado] = useState(null);
  
  const [clientes, setClientes] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  
  const [filtrosVendas, setFiltrosVendas] = useState({
    dataInicio: '',
    dataFim: '',
    clienteId: '',
    usuarioId: '',
    formaPagamento: ''
  });
  
  const [filtrosProdutos, setFiltrosProdutos] = useState({
    categoriaId: '',
    marcaId: '',
    estoqueMinimo: ''
  });
  
  const [filtrosClientes, setFiltrosClientes] = useState({
    tipoPessoa: '',
    cidade: '',
    estado: ''
  });
  
  const [filtrosOrdens, setFiltrosOrdens] = useState({
    dataInicio: '',
    dataFim: '',
    status: '',
    clienteId: ''
  });
  
  const [filtrosFinanceiro, setFiltrosFinanceiro] = useState({
    dataInicio: '',
    dataFim: '',
    tipo: '',
    status: ''
  });
  
  const [filtrosFluxoCaixa, setFiltrosFluxoCaixa] = useState({
    dataInicio: '',
    dataFim: '',
    usuarioId: '',
    status: '',
    tipo: ''
  });

  const [filtrosDRE, setFiltrosDRE] = useState({
    dataInicio: '',
    dataFim: ''
  });

  const [filtrosFluxoProjetado, setFiltrosFluxoProjetado] = useState({
    diasProjecao: '30'
  });

  useEffect(() => {
    fetchClientes();
    fetchUsuarios();
    fetchCategorias();
    fetchMarcas();
    fetchConfigEmpresa();
  }, []);

  const fetchConfigEmpresa = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/config/empresa`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setDadosEmpresa({
          logoUrl: data.logoUrl || null,
          nomeFantasia: data.nomeFantasia || null,
          site: data.site || null
        });
      }
    } catch (error) {
      console.error('Erro ao buscar configuração da empresa:', error);
    }
  };

  const fetchClientes = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/clientes`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setClientes(data);
      }
    } catch (error) {
      console.error('Erro ao buscar clientes:', error);
    }
  };

  const fetchUsuarios = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/usuarios`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setUsuarios(data);
      }
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
    }
  };

  const fetchCategorias = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/categorias`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setCategorias(data);
      }
    } catch (error) {
      console.error('Erro ao buscar categorias:', error);
    }
  };

  const fetchMarcas = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/marcas`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setMarcas(data);
      }
    } catch (error) {
      console.error('Erro ao buscar marcas:', error);
    }
  };

  const gerarRelatorioVendas = async () => {
    setCarregando(true);
    try {
      const params = new URLSearchParams();
      if (filtrosVendas.dataInicio) params.append('dataInicio', filtrosVendas.dataInicio);
      if (filtrosVendas.dataFim) params.append('dataFim', filtrosVendas.dataFim);
      if (filtrosVendas.clienteId) params.append('clienteId', filtrosVendas.clienteId);
      if (filtrosVendas.usuarioId) params.append('usuarioId', filtrosVendas.usuarioId);
      if (filtrosVendas.formaPagamento) params.append('formaPagamento', filtrosVendas.formaPagamento);

      const response = await fetch(`${apiUrl}/api/relatorios/vendas?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setDadosVendas(data);
      }
    } catch (error) {
      console.error('Erro ao gerar relatório de vendas:', error);
    } finally {
      setCarregando(false);
    }
  };

  const gerarRelatorioProdutos = async () => {
    setCarregando(true);
    try {
      const params = new URLSearchParams();
      if (filtrosProdutos.categoriaId) params.append('categoriaId', filtrosProdutos.categoriaId);
      if (filtrosProdutos.marcaId) params.append('marcaId', filtrosProdutos.marcaId);
      if (filtrosProdutos.estoqueMinimo) params.append('estoqueMinimo', filtrosProdutos.estoqueMinimo);

      const response = await fetch(`${apiUrl}/api/relatorios/produtos?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setDadosProdutos(data);
      }
    } catch (error) {
      console.error('Erro ao gerar relatório de produtos:', error);
    } finally {
      setCarregando(false);
    }
  };

  const gerarRelatorioClientes = async () => {
    setCarregando(true);
    try {
      const params = new URLSearchParams();
      if (filtrosClientes.tipoPessoa) params.append('tipoPessoa', filtrosClientes.tipoPessoa);
      if (filtrosClientes.cidade) params.append('cidade', filtrosClientes.cidade);
      if (filtrosClientes.estado) params.append('estado', filtrosClientes.estado);

      const response = await fetch(`${apiUrl}/api/relatorios/clientes?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setDadosClientes(data);
      }
    } catch (error) {
      console.error('Erro ao gerar relatório de clientes:', error);
    } finally {
      setCarregando(false);
    }
  };

  const gerarRelatorioOrdens = async () => {
    setCarregando(true);
    try {
      const params = new URLSearchParams();
      if (filtrosOrdens.dataInicio) params.append('dataInicio', filtrosOrdens.dataInicio);
      if (filtrosOrdens.dataFim) params.append('dataFim', filtrosOrdens.dataFim);
      if (filtrosOrdens.status) params.append('status', filtrosOrdens.status);
      if (filtrosOrdens.clienteId) params.append('clienteId', filtrosOrdens.clienteId);

      const response = await fetch(`${apiUrl}/api/relatorios/ordens-servico?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setDadosOrdens(data);
      }
    } catch (error) {
      console.error('Erro ao gerar relatório de ordens de serviço:', error);
    } finally {
      setCarregando(false);
    }
  };

  const gerarRelatorioFinanceiro = async () => {
    setCarregando(true);
    try {
      const params = new URLSearchParams();
      if (filtrosFinanceiro.dataInicio) params.append('dataInicio', filtrosFinanceiro.dataInicio);
      if (filtrosFinanceiro.dataFim) params.append('dataFim', filtrosFinanceiro.dataFim);
      if (filtrosFinanceiro.tipo) params.append('tipo', filtrosFinanceiro.tipo);
      if (filtrosFinanceiro.status) params.append('status', filtrosFinanceiro.status);

      const response = await fetch(`${apiUrl}/api/relatorios/financeiro?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setDadosFinanceiro(data);
      }
    } catch (error) {
      console.error('Erro ao gerar relatório financeiro:', error);
    } finally {
      setCarregando(false);
    }
  };

  const gerarRelatorioFluxoCaixa = async () => {
    setCarregando(true);
    try {
      const params = new URLSearchParams();
      if (filtrosFluxoCaixa.dataInicio) params.append('dataInicio', filtrosFluxoCaixa.dataInicio);
      if (filtrosFluxoCaixa.dataFim) params.append('dataFim', filtrosFluxoCaixa.dataFim);
      if (filtrosFluxoCaixa.usuarioId) params.append('usuarioId', filtrosFluxoCaixa.usuarioId);
      if (filtrosFluxoCaixa.status) params.append('status', filtrosFluxoCaixa.status);
      if (filtrosFluxoCaixa.tipo && filtrosFluxoCaixa.tipo !== 'todos') params.append('tipo', filtrosFluxoCaixa.tipo);

      const response = await fetch(`${apiUrl}/api/relatorios/fluxo-caixa?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setDadosFluxoCaixa(data);
      }
    } catch (error) {
      console.error('Erro ao gerar relatório de fluxo de caixa:', error);
    } finally {
      setCarregando(false);
    }
  };

  const gerarRelatorioDRE = async () => {
    setCarregando(true);
    try {
      const params = new URLSearchParams();
      if (filtrosDRE.dataInicio) params.append('dataInicio', filtrosDRE.dataInicio);
      if (filtrosDRE.dataFim) params.append('dataFim', filtrosDRE.dataFim);

      const response = await fetch(`${apiUrl}/api/relatorios/dre?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setDadosDRE(data);
      }
    } catch (error) {
      console.error('Erro ao gerar DRE:', error);
    } finally {
      setCarregando(false);
    }
  };

  const gerarRelatorioFluxoProjetado = async () => {
    setCarregando(true);
    try {
      const params = new URLSearchParams();
      if (filtrosFluxoProjetado.diasProjecao) params.append('diasProjecao', filtrosFluxoProjetado.diasProjecao);

      const response = await fetch(`${apiUrl}/api/relatorios/fluxo-projetado?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setDadosFluxoProjetado(data);
      }
    } catch (error) {
      console.error('Erro ao gerar relatório de fluxo projetado:', error);
    } finally {
      setCarregando(false);
    }
  };


  const tabs = [
    { id: 'vendas', label: '💰 Vendas', icon: '📊' },
    { id: 'produtos', label: '📦 Produtos', icon: '📈' },
    { id: 'clientes', label: '👥 Clientes', icon: '📋' },
    { id: 'ordens', label: '🔧 Ordens de Serviço', icon: '📑' },
    { id: 'financeiro', label: '💵 Financeiro', icon: '💳' },
    { id: 'fluxo-caixa', label: '💰 Fluxo de Caixa', icon: '📊' },
    { id: 'dre', label: '📊 DRE', icon: '📈' },
    { id: 'fluxo-projetado', label: '🔮 Fluxo Projetado', icon: '💹' }
  ];

  return (
    <div>
      <div className="page-header">
        <h1>📊 Relatórios do Sistema</h1>
        <p>Análise completa e exportação de dados</p>
      </div>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ 
          display: 'flex', 
          gap: '10px', 
          borderBottom: '2px solid #e0e0e0', 
          marginBottom: '20px',
          flexWrap: 'wrap'
        }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setAbaAtiva(tab.id)}
              style={{
                padding: '12px 20px',
                border: 'none',
                background: abaAtiva === tab.id ? '#007bff' : 'transparent',
                color: abaAtiva === tab.id ? '#fff' : '#666',
                fontWeight: abaAtiva === tab.id ? 'bold' : 'normal',
                cursor: 'pointer',
                borderRadius: '8px 8px 0 0',
                fontSize: '14px',
                transition: 'all 0.3s'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {abaAtiva === 'vendas' && (
          <RelatorioVendas
            filtros={filtrosVendas}
            setFiltros={setFiltrosVendas}
            dados={dadosVendas}
            gerar={gerarRelatorioVendas}
            carregando={carregando}
            clientes={clientes}
            usuarios={usuarios}
            dadosEmpresa={dadosEmpresa}
          />
        )}

        {abaAtiva === 'produtos' && (
          <RelatorioProdutos
            filtros={filtrosProdutos}
            setFiltros={setFiltrosProdutos}
            dados={dadosProdutos}
            gerar={gerarRelatorioProdutos}
            carregando={carregando}
            categorias={categorias}
            marcas={marcas}
            dadosEmpresa={dadosEmpresa}
          />
        )}

        {abaAtiva === 'clientes' && (
          <RelatorioClientes
            filtros={filtrosClientes}
            setFiltros={setFiltrosClientes}
            dados={dadosClientes}
            gerar={gerarRelatorioClientes}
            carregando={carregando}
            dadosEmpresa={dadosEmpresa}
          />
        )}

        {abaAtiva === 'ordens' && (
          <RelatorioOrdens
            filtros={filtrosOrdens}
            setFiltros={setFiltrosOrdens}
            dados={dadosOrdens}
            gerar={gerarRelatorioOrdens}
            carregando={carregando}
            clientes={clientes}
            dadosEmpresa={dadosEmpresa}
          />
        )}

        {abaAtiva === 'financeiro' && (
          <RelatorioFinanceiro
            filtros={filtrosFinanceiro}
            setFiltros={setFiltrosFinanceiro}
            dados={dadosFinanceiro}
            gerar={gerarRelatorioFinanceiro}
            carregando={carregando}
            dadosEmpresa={dadosEmpresa}
          />
        )}

        {abaAtiva === 'fluxo-caixa' && (
          <RelatorioFluxoCaixa
            filtros={filtrosFluxoCaixa}
            setFiltros={setFiltrosFluxoCaixa}
            dados={dadosFluxoCaixa}
            gerar={gerarRelatorioFluxoCaixa}
            carregando={carregando}
            usuarios={usuarios}
            dadosEmpresa={dadosEmpresa}
          />
        )}

        {abaAtiva === 'dre' && (
          <RelatorioDRE
            filtros={filtrosDRE}
            setFiltros={setFiltrosDRE}
            dados={dadosDRE}
            gerar={gerarRelatorioDRE}
            carregando={carregando}
            dadosEmpresa={dadosEmpresa}
          />
        )}

        {abaAtiva === 'fluxo-projetado' && (
          <RelatorioFluxoProjetado
            filtros={filtrosFluxoProjetado}
            setFiltros={setFiltrosFluxoProjetado}
            dados={dadosFluxoProjetado}
            gerar={gerarRelatorioFluxoProjetado}
            carregando={carregando}
            dadosEmpresa={dadosEmpresa}
          />
        )}
      </div>
    </div>
  );
}

function RelatorioVendas({ filtros, setFiltros, dados, gerar, carregando, clientes, usuarios, dadosEmpresa }) {
  
  const colunasExportacao = [
    { header: 'ID', field: 'id', tipo: 'numero' },
    { header: 'Data', field: 'dataVenda', tipo: 'data' },
    { header: 'Cliente', field: 'clienteNome' },
    { header: 'Vendedor', field: 'usuarioNome' },
    { header: 'Forma Pagamento', field: 'formaPagamento' },
    { header: 'Valor Total', field: 'valorTotal', tipo: 'moeda' },
    { header: 'Desconto', field: 'valorDesconto', tipo: 'moeda' },
    { header: 'Valor Final', field: 'valorFinal', tipo: 'moeda' }
  ];
  
  const resumoExportacao = dados ? {
    'Total de Vendas': dados.resumo.totalVendas,
    'Valor Total': formatCurrency(dados.resumo.valorTotal),
    'Ticket Médio': formatCurrency(dados.resumo.ticketMedio)
  } : null;

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '20px' }}>
        <div className="form-group">
          <label>Data Início</label>
          <input
            type="date"
            value={filtros.dataInicio}
            onChange={(e) => setFiltros({ ...filtros, dataInicio: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Data Fim</label>
          <input
            type="date"
            value={filtros.dataFim}
            onChange={(e) => setFiltros({ ...filtros, dataFim: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Cliente</label>
          <select value={filtros.clienteId} onChange={(e) => setFiltros({ ...filtros, clienteId: e.target.value })}>
            <option value="">Todos</option>
            {clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Vendedor</label>
          <select value={filtros.usuarioId} onChange={(e) => setFiltros({ ...filtros, usuarioId: e.target.value })}>
            <option value="">Todos</option>
            {usuarios.map(u => <option key={u.id} value={u.id}>{u.nome}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Forma de Pagamento</label>
          <select value={filtros.formaPagamento} onChange={(e) => setFiltros({ ...filtros, formaPagamento: e.target.value })}>
            <option value="">Todas</option>
            <option value="dinheiro">Dinheiro</option>
            <option value="cartao_credito">Cartão de Crédito</option>
            <option value="cartao_debito">Cartão de Débito</option>
            <option value="pix">PIX</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button className="btn btn-primary" onClick={gerar} disabled={carregando}>
          {carregando ? '⏳ Gerando...' : '🔍 Gerar Relatório'}
        </button>
        {dados && (
          <>
            <button className="btn btn-success" onClick={() => exportarCSVProfissional(dados.vendas, 'relatorio-vendas', colunasExportacao, resumoExportacao)}>
              📄 Exportar CSV
            </button>
            <button className="btn btn-success" onClick={() => exportarExcelProfissional(dados.vendas, 'relatorio-vendas', 'Relatório de Vendas', colunasExportacao, resumoExportacao)}>
              📊 Exportar Excel
            </button>
            <button className="btn btn-info" onClick={() => exportarPDFProfissional(dados.vendas, 'Relatório de Vendas', colunasExportacao, 'relatorio-vendas', resumoExportacao, 'landscape', dadosEmpresa)}>
              📑 Exportar PDF
            </button>
          </>
        )}
      </div>

      {dados && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginBottom: '25px' }}>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Total de Vendas</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{dados.resumo.totalVendas}</div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Valor Total</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{formatCurrency(dados.resumo.valorTotal)}</div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Ticket Médio</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{formatCurrency(dados.resumo.ticketMedio)}</div>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Data</th>
                  <th>Cliente</th>
                  <th>Vendedor</th>
                  <th>Forma Pagamento</th>
                  <th>Valor Total</th>
                  <th>Desconto</th>
                  <th>Valor Final</th>
                </tr>
              </thead>
              <tbody>
                {dados.vendas.map(venda => (
                  <tr key={venda.id}>
                    <td>{venda.id}</td>
                    <td>{new Date(venda.dataVenda).toLocaleDateString('pt-BR')}</td>
                    <td>{venda.clienteNome || 'Venda sem cliente'}</td>
                    <td>{venda.usuarioNome}</td>
                    <td><span className="badge badge-info">{venda.formaPagamento}</span></td>
                    <td>{formatCurrency(parseFloat(venda.valorTotal || 0))}</td>
                    <td>{formatCurrency(parseFloat(venda.valorDesconto || 0))}</td>
                    <td style={{ fontWeight: 'bold', color: '#28a745' }}>{formatCurrency(parseFloat(venda.valorFinal || 0))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function RelatorioProdutos({ filtros, setFiltros, dados, gerar, carregando, categorias, marcas, dadosEmpresa }) {
  
  const colunasBase = [
    { header: 'ID', field: 'id', tipo: 'numero' },
    { header: 'Nome', field: 'nome' },
    { header: 'Categoria', field: 'categoria' },
    { header: 'Marca', field: 'marca' },
    { header: 'Preço', field: 'preco', tipo: 'moeda' },
    { header: 'Quantidade', field: 'quantidade', tipo: 'numero' },
    { header: 'Valor Total', field: 'valorTotal', tipo: 'moeda' }
  ];

  const colunasCamposPersonalizados = dados?.camposPersonalizados?.map(campo => ({
    header: campo.nome,
    field: `camposPersonalizados.${campo.nome}`,
    tipo: 'texto'
  })) || [];

  const colunasExportacao = [...colunasBase, ...colunasCamposPersonalizados];
  
  const resumoExportacao = dados ? {
    'Total de Produtos': dados.resumo.totalProdutos,
    'Valor Total Estoque': formatCurrency(dados.resumo.valorTotalEstoque),
    'Produtos com Estoque Baixo': dados.resumo.produtosEstoqueBaixo
  } : null;

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '20px' }}>
        <div className="form-group">
          <label>Categoria</label>
          <select value={filtros.categoriaId} onChange={(e) => setFiltros({ ...filtros, categoriaId: e.target.value })}>
            <option value="">Todas</option>
            {categorias.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Marca</label>
          <select value={filtros.marcaId} onChange={(e) => setFiltros({ ...filtros, marcaId: e.target.value })}>
            <option value="">Todas</option>
            {marcas.map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Estoque Mínimo</label>
          <input
            type="number"
            value={filtros.estoqueMinimo}
            onChange={(e) => setFiltros({ ...filtros, estoqueMinimo: e.target.value })}
            placeholder="Ex: 5"
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button className="btn btn-primary" onClick={gerar} disabled={carregando}>
          {carregando ? '⏳ Gerando...' : '🔍 Gerar Relatório'}
        </button>
        {dados && (
          <>
            <button className="btn btn-success" onClick={() => exportarCSVProfissional(dados.produtos, 'relatorio-produtos', colunasExportacao, resumoExportacao)}>
              📄 Exportar CSV
            </button>
            <button className="btn btn-success" onClick={() => exportarExcelProfissional(dados.produtos, 'relatorio-produtos', 'Relatório de Produtos', colunasExportacao, resumoExportacao)}>
              📊 Exportar Excel
            </button>
            <button className="btn btn-info" onClick={() => exportarPDFProfissional(dados.produtos, 'Relatório de Produtos', colunasExportacao, 'relatorio-produtos', resumoExportacao, 'landscape', dadosEmpresa)}>
              📑 Exportar PDF
            </button>
          </>
        )}
      </div>

      {dados && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginBottom: '25px' }}>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Total de Produtos</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{dados.resumo.totalProdutos}</div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Valor Total Estoque</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{formatCurrency(dados.resumo.valorTotalEstoque)}</div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Estoque Baixo</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{dados.resumo.produtosEstoqueBaixo}</div>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                  <th>Categoria</th>
                  <th>Marca</th>
                  <th>Preço</th>
                  <th>Quantidade</th>
                  {dados.camposPersonalizados && dados.camposPersonalizados.map(campo => (
                    <th key={campo.id}>{campo.nome}</th>
                  ))}
                  <th>Valor Total</th>
                </tr>
              </thead>
              <tbody>
                {dados.produtos.map(produto => (
                  <tr key={produto.id}>
                    <td>{produto.id}</td>
                    <td>{produto.nome}</td>
                    <td>{produto.categoria || '-'}</td>
                    <td>{produto.marca || '-'}</td>
                    <td>{formatCurrency(parseFloat(produto.preco || 0))}</td>
                    <td>
                      <span className={`badge ${produto.quantidade <= 5 ? 'badge-danger' : 'badge-success'}`}>
                        {produto.quantidade}
                      </span>
                    </td>
                    {dados.camposPersonalizados && dados.camposPersonalizados.map(campo => (
                      <td key={campo.id}>{produto.camposPersonalizados?.[campo.nome] || '-'}</td>
                    ))}
                    <td style={{ fontWeight: 'bold' }}>{formatCurrency(parseFloat(produto.preco || 0) * produto.quantidade)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function RelatorioClientes({ filtros, setFiltros, dados, gerar, carregando, dadosEmpresa }) {
  
  const colunasExportacao = [
    { header: 'ID', field: 'id', tipo: 'numero' },
    { header: 'Nome', field: 'nome' },
    { header: 'Tipo', field: 'tipoPessoa' },
    { header: 'CPF/CNPJ', field: 'cpf' },
    { header: 'Email', field: 'email' },
    { header: 'Telefone', field: 'telefone' },
    { header: 'Cidade', field: 'cidade' },
    { header: 'Estado', field: 'estado' }
  ];
  
  const resumoExportacao = dados ? {
    'Total de Clientes': dados.resumo.totalClientes,
    'Pessoas Físicas': dados.resumo.pessoasFisicas,
    'Pessoas Jurídicas': dados.resumo.pessoasJuridicas
  } : null;

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '20px' }}>
        <div className="form-group">
          <label>Tipo de Pessoa</label>
          <select value={filtros.tipoPessoa} onChange={(e) => setFiltros({ ...filtros, tipoPessoa: e.target.value })}>
            <option value="">Todos</option>
            <option value="pf">Pessoa Física</option>
            <option value="pj">Pessoa Jurídica</option>
          </select>
        </div>
        <div className="form-group">
          <label>Cidade</label>
          <input
            type="text"
            value={filtros.cidade}
            onChange={(e) => setFiltros({ ...filtros, cidade: e.target.value })}
            placeholder="Digite a cidade"
          />
        </div>
        <div className="form-group">
          <label>Estado (UF)</label>
          <input
            type="text"
            value={filtros.estado}
            onChange={(e) => setFiltros({ ...filtros, estado: e.target.value })}
            placeholder="Ex: SP"
            maxLength="2"
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button className="btn btn-primary" onClick={gerar} disabled={carregando}>
          {carregando ? '⏳ Gerando...' : '🔍 Gerar Relatório'}
        </button>
        {dados && (
          <>
            <button className="btn btn-success" onClick={() => exportarCSVProfissional(dados.clientes, 'relatorio-clientes', colunasExportacao, resumoExportacao)}>
              📄 Exportar CSV
            </button>
            <button className="btn btn-success" onClick={() => exportarExcelProfissional(dados.clientes, 'relatorio-clientes', 'Relatório de Clientes', colunasExportacao, resumoExportacao)}>
              📊 Exportar Excel
            </button>
            <button className="btn btn-info" onClick={() => exportarPDFProfissional(dados.clientes, 'Relatório de Clientes', colunasExportacao, 'relatorio-clientes', resumoExportacao, 'landscape', dadosEmpresa)}>
              📑 Exportar PDF
            </button>
          </>
        )}
      </div>

      {dados && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginBottom: '25px' }}>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Total de Clientes</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{dados.resumo.totalClientes}</div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Pessoas Físicas</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{dados.resumo.pessoasFisicas}</div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Pessoas Jurídicas</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{dados.resumo.pessoasJuridicas}</div>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                  <th>Tipo</th>
                  <th>CPF/CNPJ</th>
                  <th>Email</th>
                  <th>Telefone</th>
                  <th>Cidade</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {dados.clientes.map(cliente => (
                  <tr key={cliente.id}>
                    <td>{cliente.id}</td>
                    <td>{cliente.nome}</td>
                    <td><span className="badge badge-info">{cliente.tipoPessoa === 'pf' ? 'PF' : 'PJ'}</span></td>
                    <td>{cliente.cpf || cliente.cnpj || '-'}</td>
                    <td>{cliente.email || '-'}</td>
                    <td>{cliente.telefone || '-'}</td>
                    <td>{cliente.cidade || '-'}</td>
                    <td>{cliente.estado || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function RelatorioOrdens({ filtros, setFiltros, dados, gerar, carregando, clientes, dadosEmpresa }) {
  
  const colunasExportacao = [
    { header: 'ID', field: 'id', tipo: 'numero' },
    { header: 'Nº OS', field: 'numeroOS' },
    { header: 'Cliente', field: 'clienteNome' },
    { header: 'Data Entrada', field: 'dataEntrada', tipo: 'data' },
    { header: 'Data Saída', field: 'dataSaida', tipo: 'data' },
    { header: 'Status', field: 'status' },
    { header: 'Valor', field: 'valorServico', tipo: 'moeda' }
  ];
  
  const resumoExportacao = dados ? {
    'Total de Ordens': dados.resumo.totalOrdens,
    'Valor Total': formatCurrency(dados.resumo.valorTotal),
    'Aguardando Aprovação': dados.resumo.aguardandoAprovacao,
    'Em Andamento': dados.resumo.emAndamento,
    'Concluídas': dados.resumo.concluidas
  } : null;

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '20px' }}>
        <div className="form-group">
          <label>Data Início</label>
          <input
            type="date"
            value={filtros.dataInicio}
            onChange={(e) => setFiltros({ ...filtros, dataInicio: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Data Fim</label>
          <input
            type="date"
            value={filtros.dataFim}
            onChange={(e) => setFiltros({ ...filtros, dataFim: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Status</label>
          <select value={filtros.status} onChange={(e) => setFiltros({ ...filtros, status: e.target.value })}>
            <option value="">Todos</option>
            <option value="aguardando_aprovacao">Aguardando Aprovação</option>
            <option value="aprovada">Aprovada</option>
            <option value="em_andamento">Em Andamento</option>
            <option value="concluida">Concluída</option>
            <option value="entregue">Entregue</option>
            <option value="cancelada">Cancelada</option>
          </select>
        </div>
        <div className="form-group">
          <label>Cliente</label>
          <select value={filtros.clienteId} onChange={(e) => setFiltros({ ...filtros, clienteId: e.target.value })}>
            <option value="">Todos</option>
            {clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button className="btn btn-primary" onClick={gerar} disabled={carregando}>
          {carregando ? '⏳ Gerando...' : '🔍 Gerar Relatório'}
        </button>
        {dados && (
          <>
            <button className="btn btn-success" onClick={() => exportarCSVProfissional(dados.ordens, 'relatorio-ordens-servico', colunasExportacao, resumoExportacao)}>
              📄 Exportar CSV
            </button>
            <button className="btn btn-success" onClick={() => exportarExcelProfissional(dados.ordens, 'relatorio-ordens-servico', 'Relatório de Ordens de Serviço', colunasExportacao, resumoExportacao)}>
              📊 Exportar Excel
            </button>
            <button className="btn btn-info" onClick={() => exportarPDFProfissional(dados.ordens, 'Relatório de Ordens de Serviço', colunasExportacao, 'relatorio-ordens-servico', resumoExportacao, 'landscape', dadosEmpresa)}>
              📑 Exportar PDF
            </button>
          </>
        )}
      </div>

      {dados && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px', marginBottom: '25px' }}>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Total de Ordens</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{dados.resumo.totalOrdens}</div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Valor Total</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{formatCurrency(dados.resumo.valorTotal)}</div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)', borderRadius: '12px', color: '#333', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Aguardando</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{dados.resumo.aguardandoAprovacao}</div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)', borderRadius: '12px', color: '#333', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Em Andamento</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{dados.resumo.emAndamento}</div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)', borderRadius: '12px', color: '#333', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Concluídas</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{dados.resumo.concluidas}</div>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nº OS</th>
                  <th>Data Entrada</th>
                  <th>Data Saída</th>
                  <th>Cliente</th>
                  <th>Status</th>
                  <th>Valor Serviço</th>
                </tr>
              </thead>
              <tbody>
                {dados.ordens.map(ordem => (
                  <tr key={ordem.id}>
                    <td>{ordem.id}</td>
                    <td><strong>#{ordem.numeroOS}</strong></td>
                    <td>{new Date(ordem.dataEntrada).toLocaleDateString('pt-BR')}</td>
                    <td>{ordem.dataSaida ? new Date(ordem.dataSaida).toLocaleDateString('pt-BR') : '-'}</td>
                    <td>{ordem.clienteNome}</td>
                    <td>
                      <span className={`badge ${
                        ordem.status === 'concluida' ? 'badge-success' : 
                        ordem.status === 'em_andamento' ? 'badge-warning' :
                        ordem.status === 'aguardando_aprovacao' ? 'badge-info' : 'badge-secondary'
                      }`}>
                        {ordem.status}
                      </span>
                    </td>
                    <td style={{ fontWeight: 'bold', color: '#28a745' }}>{formatCurrency(parseFloat(ordem.valorServico || 0))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function RelatorioFinanceiro({ filtros, setFiltros, dados, gerar, carregando, dadosEmpresa }) {
  
  const colunasExportacao = [
    { header: 'ID', field: 'id', tipo: 'numero' },
    { header: 'Tipo', field: 'tipo' },
    { header: 'Categoria', field: 'categoriaNome' },
    { header: 'Descrição', field: 'descricao' },
    { header: 'Data Vencimento', field: 'dataVencimento', tipo: 'data' },
    { header: 'Data Pagamento', field: 'dataPagamento', tipo: 'data' },
    { header: 'Status', field: 'status' },
    { header: 'Valor', field: 'valor', tipo: 'moeda' }
  ];
  
  const resumoExportacao = dados ? {
    'Total de Lançamentos': dados.resumo.totalLancamentos,
    'Total Receber': formatCurrency(dados.resumo.totalReceber),
    'Total Pagar': formatCurrency(dados.resumo.totalPagar),
    'Saldo': formatCurrency(dados.resumo.saldoGeral)
  } : null;

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '20px' }}>
        <div className="form-group">
          <label>Data Início</label>
          <input
            type="date"
            value={filtros.dataInicio}
            onChange={(e) => setFiltros({ ...filtros, dataInicio: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Data Fim</label>
          <input
            type="date"
            value={filtros.dataFim}
            onChange={(e) => setFiltros({ ...filtros, dataFim: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Tipo</label>
          <select value={filtros.tipo} onChange={(e) => setFiltros({ ...filtros, tipo: e.target.value })}>
            <option value="">Todos</option>
            <option value="pagar">Contas a Pagar</option>
            <option value="receber">Contas a Receber</option>
          </select>
        </div>
        <div className="form-group">
          <label>Status</label>
          <select value={filtros.status} onChange={(e) => setFiltros({ ...filtros, status: e.target.value })}>
            <option value="">Todos</option>
            <option value="pendente">Pendente</option>
            <option value="pago">Pago</option>
            <option value="vencido">Vencido</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button className="btn btn-primary" onClick={gerar} disabled={carregando}>
          {carregando ? '⏳ Gerando...' : '🔍 Gerar Relatório'}
        </button>
        {dados && (
          <>
            <button className="btn btn-success" onClick={() => exportarCSVProfissional(dados.lancamentos, 'relatorio-financeiro', colunasExportacao, resumoExportacao)}>
              📄 Exportar CSV
            </button>
            <button className="btn btn-success" onClick={() => exportarExcelProfissional(dados.lancamentos, 'relatorio-financeiro', 'Relatório Financeiro', colunasExportacao, resumoExportacao)}>
              📊 Exportar Excel
            </button>
            <button className="btn btn-info" onClick={() => exportarPDFProfissional(dados.lancamentos, 'Relatório Financeiro', colunasExportacao, 'relatorio-financeiro', resumoExportacao, 'landscape', dadosEmpresa)}>
              📑 Exportar PDF
            </button>
          </>
        )}
      </div>

      {dados && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px', marginBottom: '25px' }}>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Total Lançamentos</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{dados.resumo.totalLancamentos}</div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>A Pagar</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{formatCurrency(dados.resumo.totalPagar)}</div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>A Receber</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{formatCurrency(dados.resumo.totalReceber)}</div>
            </div>
            <div style={{ padding: '20px', background: `linear-gradient(135deg, ${dados.resumo.saldoGeral >= 0 ? '#d4fc79 0%, #96e6a1' : '#ff9a9e 0%, #fecfef'} 100%)`, borderRadius: '12px', color: '#333', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Saldo Geral</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: dados.resumo.saldoGeral >= 0 ? '#2d7f2e' : '#c92a2a' }}>
                {formatCurrency(dados.resumo.saldoGeral)}
              </div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)', borderRadius: '12px', color: '#333', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Pagas</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{dados.resumo.pagas}</div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)', borderRadius: '12px', color: '#333', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Pendentes</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{dados.resumo.pendentes}</div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)', borderRadius: '12px', color: '#333', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Vencidas</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold' }}>{dados.resumo.vencidas}</div>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tipo</th>
                  <th>Descrição</th>
                  <th>Categoria</th>
                  <th>Vencimento</th>
                  <th>Pagamento</th>
                  <th>Status</th>
                  <th>Valor</th>
                </tr>
              </thead>
              <tbody>
                {dados.lancamentos.map(lancamento => (
                  <tr key={lancamento.id}>
                    <td>{lancamento.id}</td>
                    <td>
                      <span className={`badge ${lancamento.tipo === 'receber' ? 'badge-success' : 'badge-danger'}`}>
                        {lancamento.tipo === 'receber' ? 'Receber' : 'Pagar'}
                      </span>
                    </td>
                    <td>{lancamento.descricao}</td>
                    <td>{lancamento.categoria || '-'}</td>
                    <td>{new Date(lancamento.dataVencimento).toLocaleDateString('pt-BR')}</td>
                    <td>{lancamento.dataPagamento ? new Date(lancamento.dataPagamento).toLocaleDateString('pt-BR') : '-'}</td>
                    <td>
                      <span className={`badge ${
                        lancamento.status === 'pago' ? 'badge-success' : 
                        lancamento.status === 'vencido' ? 'badge-danger' : 'badge-warning'
                      }`}>
                        {lancamento.status}
                      </span>
                    </td>
                    <td style={{ fontWeight: 'bold', color: lancamento.tipo === 'receber' ? '#28a745' : '#dc3545' }}>
                      {formatCurrency(parseFloat(lancamento.valor || 0))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function RelatorioFluxoCaixa({ filtros, setFiltros, dados, gerar, carregando, usuarios, dadosEmpresa }) {
  
  const colunasExportacaoMovimentacoes = [
    { header: 'ID Movimentação', field: 'id', tipo: 'numero' },
    { header: 'ID Caixa', field: 'caixaId', tipo: 'numero' },
    { header: 'Tipo', field: 'tipo' },
    { header: 'Descrição', field: 'descricao' },
    { header: 'Data', field: 'criadoEm', tipo: 'data' },
    { header: 'Usuário', field: 'usuarioNome' },
    { header: 'Valor', field: 'valor', tipo: 'moeda' }
  ];

  const colunasExportacaoCaixas = [
    { header: 'ID Caixa', field: 'caixaId', tipo: 'numero' },
    { header: 'Usuário', field: 'usuarioNome' },
    { header: 'Status', field: 'status' },
    { header: 'Data Abertura', field: 'dataAbertura', tipo: 'dataHora' },
    { header: 'Data Fechamento', field: 'dataFechamento', tipo: 'dataHora' },
    { header: 'Valor Inicial', field: 'valorInicial', tipo: 'moeda' },
    { header: 'Total Vendas', field: 'totalVendas', tipo: 'moeda' },
    { header: 'Total Suprimentos', field: 'totalSuprimentos', tipo: 'moeda' },
    { header: 'Total Sangrias', field: 'totalSangrias', tipo: 'moeda' },
    { header: 'Saldo Calculado', field: 'saldoCalculado', tipo: 'moeda' },
    { header: 'Valor Final', field: 'valorFinal', tipo: 'moeda' }
  ];
  
  const resumoExportacao = dados && dados.length > 0 ? (() => {
    const todasMovimentacoes = dados.flatMap(c => c.movimentacoes || []);
    const totalEntradas = todasMovimentacoes
      .filter(m => m.tipo === 'venda' || m.tipo === 'suprimento')
      .reduce((sum, m) => sum + parseFloat(m.valor || 0), 0);
    const totalSaidas = todasMovimentacoes
      .filter(m => m.tipo === 'sangria')
      .reduce((sum, m) => sum + parseFloat(m.valor || 0), 0);
    
    return {
      'Total de Caixas': dados.length,
      'Total de Movimentações': todasMovimentacoes.length,
      'Total Entradas': `{formatCurrency(totalEntradas)}`,
      'Total Saídas': `{formatCurrency(totalSaidas)}`,
      'Saldo': `{formatCurrency((totalEntradas - totalSaidas)})}`
    };
  })() : null;

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '20px' }}>
        <div className="form-group">
          <label>Data Início</label>
          <input
            type="date"
            value={filtros.dataInicio}
            onChange={(e) => setFiltros({ ...filtros, dataInicio: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Data Fim</label>
          <input
            type="date"
            value={filtros.dataFim}
            onChange={(e) => setFiltros({ ...filtros, dataFim: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Usuário</label>
          <select value={filtros.usuarioId} onChange={(e) => setFiltros({ ...filtros, usuarioId: e.target.value })}>
            <option value="">Todos</option>
            {usuarios.map(u => <option key={u.id} value={u.id}>{u.nome}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Status</label>
          <select value={filtros.status} onChange={(e) => setFiltros({ ...filtros, status: e.target.value })}>
            <option value="">Todos</option>
            <option value="aberto">Aberto</option>
            <option value="fechado">Fechado</option>
          </select>
        </div>
        <div className="form-group">
          <label>Tipo Movimentação</label>
          <select value={filtros.tipo} onChange={(e) => setFiltros({ ...filtros, tipo: e.target.value })}>
            <option value="">Todas</option>
            <option value="venda">Vendas</option>
            <option value="sangria">Sangrias</option>
            <option value="suprimento">Suprimentos</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button className="btn btn-primary" onClick={gerar} disabled={carregando}>
          {carregando ? '⏳ Gerando...' : '🔍 Gerar Relatório'}
        </button>
        {dados && dados.length > 0 && (
          <>
            <button className="btn btn-success" onClick={() => {
              const movimentacoes = dados.flatMap(c => c.movimentacoes || []);
              if (movimentacoes.length > 0) {
                exportarCSVProfissional(movimentacoes, 'relatorio-fluxo-caixa-movimentacoes', colunasExportacaoMovimentacoes, resumoExportacao);
              } else {
                const dadosCaixas = dados.map(c => ({
                  caixaId: c.caixaId,
                  usuarioNome: c.usuarioNome,
                  status: c.status === 'aberto' ? 'Aberto' : 'Fechado',
                  dataAbertura: c.dataAbertura,
                  dataFechamento: c.dataFechamento || null,
                  valorInicial: c.valorInicial,
                  totalVendas: c.resumo.totalVendas,
                  totalSuprimentos: c.resumo.totalSuprimentos,
                  totalSangrias: c.resumo.totalSangrias,
                  saldoCalculado: c.resumo.saldoCalculado,
                  valorFinal: c.valorFinal
                }));
                exportarCSVProfissional(dadosCaixas, 'relatorio-fluxo-caixa-resumo', colunasExportacaoCaixas, resumoExportacao);
              }
            }}>
              📄 Exportar CSV
            </button>
            <button className="btn btn-success" onClick={() => {
              const movimentacoes = dados.flatMap(c => c.movimentacoes || []);
              if (movimentacoes.length > 0) {
                exportarExcelProfissional(movimentacoes, 'relatorio-fluxo-caixa-movimentacoes', 'Relatório de Fluxo de Caixa - Movimentações', colunasExportacaoMovimentacoes, resumoExportacao);
              } else {
                const dadosCaixas = dados.map(c => ({
                  caixaId: c.caixaId,
                  usuarioNome: c.usuarioNome,
                  status: c.status === 'aberto' ? 'Aberto' : 'Fechado',
                  dataAbertura: c.dataAbertura,
                  dataFechamento: c.dataFechamento || null,
                  valorInicial: c.valorInicial,
                  totalVendas: c.resumo.totalVendas,
                  totalSuprimentos: c.resumo.totalSuprimentos,
                  totalSangrias: c.resumo.totalSangrias,
                  saldoCalculado: c.resumo.saldoCalculado,
                  valorFinal: c.valorFinal
                }));
                exportarExcelProfissional(dadosCaixas, 'relatorio-fluxo-caixa-resumo', 'Relatório de Fluxo de Caixa - Resumo de Caixas', colunasExportacaoCaixas, resumoExportacao);
              }
            }}>
              📊 Exportar Excel
            </button>
            <button className="btn btn-info" onClick={() => {
              const movimentacoes = dados.flatMap(c => c.movimentacoes || []);
              if (movimentacoes.length > 0) {
                exportarPDFProfissional(movimentacoes, 'Relatório de Fluxo de Caixa - Movimentações', colunasExportacaoMovimentacoes, 'relatorio-fluxo-caixa-movimentacoes', resumoExportacao, 'landscape', dadosEmpresa);
              } else {
                const dadosCaixas = dados.map(c => ({
                  caixaId: c.caixaId,
                  usuarioNome: c.usuarioNome,
                  status: c.status === 'aberto' ? 'Aberto' : 'Fechado',
                  dataAbertura: c.dataAbertura,
                  dataFechamento: c.dataFechamento || null,
                  valorInicial: c.valorInicial,
                  totalVendas: c.resumo.totalVendas,
                  totalSuprimentos: c.resumo.totalSuprimentos,
                  totalSangrias: c.resumo.totalSangrias,
                  saldoCalculado: c.resumo.saldoCalculado,
                  valorFinal: c.valorFinal
                }));
                exportarPDFProfissional(dadosCaixas, 'Relatório de Fluxo de Caixa - Resumo de Caixas', colunasExportacaoCaixas, 'relatorio-fluxo-caixa-resumo', resumoExportacao, 'landscape', dadosEmpresa);
              }
            }}>
              📑 Exportar PDF
            </button>
          </>
        )}
      </div>

      {dados && dados.length > 0 && (
        <div>
          <h3 style={{ marginBottom: '20px', color: '#333' }}>Resultados: {dados.length} caixas encontrados</h3>
          {dados.map((caixa) => (
            <div key={caixa.caixaId} style={{ 
              border: '2px solid #ddd', 
              borderRadius: '12px', 
              padding: '20px', 
              marginBottom: '25px',
              backgroundColor: caixa.status === 'aberto' ? '#e8f5e9' : '#fff',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', borderBottom: '2px solid #ddd', paddingBottom: '10px' }}>
                <div>
                  <strong style={{ fontSize: '18px' }}>Caixa #{caixa.caixaId}</strong>
                  <span style={{ marginLeft: '15px', fontSize: '16px', color: '#2c3e50', fontWeight: '600' }}>{caixa.usuarioNome}</span>
                  <span className={`badge ${caixa.status === 'aberto' ? 'badge-success' : 'badge-secondary'}`} style={{ marginLeft: '15px', padding: '6px 12px', fontSize: '14px' }}>
                    {caixa.status === 'aberto' ? 'Aberto' : 'Fechado'}
                  </span>
                </div>
                <div style={{ textAlign: 'right', fontSize: '14px', color: '#2c3e50', fontWeight: '600' }}>
                  <div><strong>Abertura:</strong> {new Date(caixa.dataAbertura).toLocaleString('pt-BR')}</div>
                  {caixa.dataFechamento && (
                    <div><strong>Fechamento:</strong> {new Date(caixa.dataFechamento).toLocaleString('pt-BR')}</div>
                  )}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '15px', marginBottom: '15px' }}>
                <div style={{ padding: '15px', background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)', borderRadius: '8px', textAlign: 'center', border: '2px solid #93C5FD' }}>
                  <div style={{ fontSize: '14px', color: '#1E3A8A', fontWeight: '700', marginBottom: '5px' }}>Valor Inicial</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1E40AF' }}>
                    {formatCurrency(parseFloat(caixa.valorInicial || 0))}
                  </div>
                </div>
                <div style={{ padding: '15px', backgroundColor: '#e8f5e9', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '14px', color: '#2c3e50', fontWeight: '600', marginBottom: '5px' }}>Vendas</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#388e3c' }}>
                    {formatCurrency(caixa.resumo.totalVendas)}
                  </div>
                </div>
                <div style={{ padding: '15px', backgroundColor: '#fff3e0', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '14px', color: '#2c3e50', fontWeight: '600', marginBottom: '5px' }}>Suprimentos</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#f57c00' }}>
                    {formatCurrency(caixa.resumo.totalSuprimentos)}
                  </div>
                </div>
                <div style={{ padding: '15px', backgroundColor: '#ffebee', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '14px', color: '#2c3e50', fontWeight: '600', marginBottom: '5px' }}>Sangrias</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#d32f2f' }}>
                    {formatCurrency(caixa.resumo.totalSangrias)}
                  </div>
                </div>
                <div style={{ padding: '15px', backgroundColor: '#f3e5f5', borderRadius: '8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '14px', color: '#2c3e50', fontWeight: '600', marginBottom: '5px' }}>Saldo Calculado</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#7b1fa2' }}>
                    {formatCurrency(caixa.resumo.saldoCalculado)}
                  </div>
                </div>
              </div>

              {caixa.valorFinal && (
                <div style={{ padding: '15px', backgroundColor: '#f5f5f5', borderRadius: '8px', marginBottom: '15px', textAlign: 'center' }}>
                  <strong>Valor Final Informado:</strong> {formatCurrency(parseFloat(caixa.valorFinal))}
                  {caixa.resumo.diferencaCaixa !== null && caixa.resumo.diferencaCaixa !== 0 && (
                    <span style={{ marginLeft: '15px', fontWeight: 'bold', color: caixa.resumo.diferencaCaixa > 0 ? '#388e3c' : '#d32f2f' }}>
                      (Diferença: {caixa.resumo.diferencaCaixa > 0 ? '+' : ''} {formatCurrency(caixa.resumo.diferencaCaixa)})
                    </span>
                  )}
                </div>
              )}

              {caixa.movimentacoes && caixa.movimentacoes.length > 0 && (
                <div>
                  <h4 style={{ marginTop: '20px', marginBottom: '15px', color: '#333' }}>
                    Movimentações ({caixa.movimentacoes.length})
                  </h4>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="table" style={{ fontSize: '14px' }}>
                      <thead>
                        <tr>
                          <th>Data/Hora</th>
                          <th>Tipo</th>
                          <th>Descrição</th>
                          <th>Usuário</th>
                          <th style={{ textAlign: 'right' }}>Valor</th>
                        </tr>
                      </thead>
                      <tbody>
                        {caixa.movimentacoes.map((mov) => (
                          <tr key={mov.id}>
                            <td>{new Date(mov.criadoEm).toLocaleString('pt-BR')}</td>
                            <td>
                              <span className={`badge ${
                                mov.tipo === 'venda' ? 'badge-success' : 
                                mov.tipo === 'sangria' ? 'badge-danger' : 'badge-warning'
                              }`}>
                                {mov.tipo}
                              </span>
                            </td>
                            <td>{mov.descricao || '-'}</td>
                            <td>{mov.usuarioNome}</td>
                            <td style={{ textAlign: 'right', fontWeight: 'bold', color: mov.tipo === 'sangria' ? '#d32f2f' : '#388e3c' }}>
                              {mov.tipo === 'sangria' ? '-' : '+'} {formatCurrency(parseFloat(mov.valor))}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {dados && dados.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#2c3e50', fontWeight: '600' }}>
          <p style={{ fontSize: '18px' }}>Nenhum caixa encontrado com os filtros aplicados.</p>
        </div>
      )}
    </div>
  );
}

function RelatorioDRE({ filtros, setFiltros, dados, gerar, carregando, dadosEmpresa }) {
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '20px' }}>
        <div className="form-group">
          <label>Data Início</label>
          <input
            type="date"
            value={filtros.dataInicio}
            onChange={(e) => setFiltros({ ...filtros, dataInicio: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label>Data Fim</label>
          <input
            type="date"
            value={filtros.dataFim}
            onChange={(e) => setFiltros({ ...filtros, dataFim: e.target.value })}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button className="btn btn-primary" onClick={gerar} disabled={carregando}>
          {carregando ? '⏳ Gerando...' : '📊 Gerar DRE'}
        </button>
      </div>

      {dados && (
        <>
          <div style={{ marginBottom: '30px', padding: '20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '12px', color: '#fff' }}>
            <h3 style={{ margin: '0 0 10px 0' }}>📊 DRE - Demonstração de Resultado do Exercício</h3>
            <p style={{ margin: 0, opacity: 0.9 }}>
              Período: {new Date(dados.periodo.inicio).toLocaleDateString('pt-BR')} a {new Date(dados.periodo.fim).toLocaleDateString('pt-BR')}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '30px' }}>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Receita Bruta</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{formatCurrency(dados.receitaBruta.total)}</div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Custos</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{formatCurrency(dados.custos.total)}</div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Lucro Bruto</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{formatCurrency(dados.lucroBruto)}</div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)', borderRadius: '12px', color: '#333', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Despesas</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{formatCurrency(dados.despesas.total)}</div>
            </div>
            <div style={{ padding: '20px', background: `linear-gradient(135deg, ${dados.lucroLiquido >= 0 ? '#d4fc79 0%, #96e6a1' : '#ff9a9e 0%, #fecfef'} 100%)`, borderRadius: '12px', color: '#333', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Lucro Líquido</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: dados.lucroLiquido >= 0 ? '#2d7f2e' : '#c92a2a' }}>
                {formatCurrency(dados.lucroLiquido)}
              </div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)', borderRadius: '12px', color: '#333', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Margem Líquida</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{dados.margemLiquida}%</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px', marginBottom: '30px' }}>
            <div style={{ padding: '20px', background: '#fff', borderRadius: '12px', border: '2px solid #e0e0e0' }}>
              <h4 style={{ marginBottom: '15px' }}>📊 Composição da Receita</h4>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Vendas', value: dados.receitaBruta.vendas },
                      { name: 'Serviços', value: dados.receitaBruta.servicos }
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {[0, 1].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(parseFloat(value))} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div style={{ padding: '20px', background: '#fff', borderRadius: '12px', border: '2px solid #e0e0e0' }}>
              <h4 style={{ marginBottom: '15px' }}>💰 Análise Financeira</h4>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={[
                    { name: 'Receita', valor: dados.receitaBruta.total },
                    { name: 'Custos', valor: dados.custos.total },
                    { name: 'Lucro Bruto', valor: dados.lucroBruto },
                    { name: 'Despesas', valor: dados.despesas.total },
                    { name: 'Lucro Líquido', valor: dados.lucroLiquido }
                  ]}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(parseFloat(value))} />
                  <Legend />
                  <Bar dataKey="valor" fill="#8884d8">
                    {[0, 1, 2, 3, 4].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '2px solid #e0e0e0' }}>
            <h4 style={{ marginBottom: '15px' }}>📋 Detalhamento DRE</h4>
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: '60%' }}>Descrição</th>
                  <th style={{ textAlign: 'right' }}>Valor (R$)</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ background: '#f0f9ff' }}>
                  <td><strong>RECEITA BRUTA</strong></td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold' }}>{dados.receitaBruta.total.toFixed(2)}</td>
                </tr>
                <tr>
                  <td style={{ paddingLeft: '30px' }}>Vendas</td>
                  <td style={{ textAlign: 'right' }}>{dados.receitaBruta.vendas.toFixed(2)}</td>
                </tr>
                <tr>
                  <td style={{ paddingLeft: '30px' }}>Serviços</td>
                  <td style={{ textAlign: 'right' }}>{dados.receitaBruta.servicos.toFixed(2)}</td>
                </tr>
                <tr style={{ background: '#fff4e6' }}>
                  <td><strong>(-) CUSTOS</strong></td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold', color: '#d32f2f' }}>({dados.custos.total.toFixed(2)})</td>
                </tr>
                <tr>
                  <td style={{ paddingLeft: '30px' }}>Mercadorias</td>
                  <td style={{ textAlign: 'right' }}>({dados.custos.mercadorias.toFixed(2)})</td>
                </tr>
                <tr style={{ background: '#e8f5e9' }}>
                  <td><strong>= LUCRO BRUTO</strong></td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold', color: '#388e3c' }}>{dados.lucroBruto.toFixed(2)}</td>
                </tr>
                <tr>
                  <td colSpan="2"><em>Margem Bruta: {dados.margemBruta}%</em></td>
                </tr>
                <tr style={{ background: '#fff4e6' }}>
                  <td><strong>(-) DESPESAS OPERACIONAIS</strong></td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold', color: '#d32f2f' }}>({dados.despesas.total.toFixed(2)})</td>
                </tr>
                <tr>
                  <td style={{ paddingLeft: '30px' }}>Despesas Gerais</td>
                  <td style={{ textAlign: 'right' }}>({dados.despesas.operacionais.toFixed(2)})</td>
                </tr>
                <tr>
                  <td style={{ paddingLeft: '30px' }}>Comissões</td>
                  <td style={{ textAlign: 'right' }}>({dados.despesas.comissoes.toFixed(2)})</td>
                </tr>
                <tr style={{ background: '#e3f2fd' }}>
                  <td><strong>= LUCRO OPERACIONAL</strong></td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold' }}>{dados.lucroOperacional.toFixed(2)}</td>
                </tr>
                <tr style={{ background: dados.lucroLiquido >= 0 ? '#e8f5e9' : '#ffebee' }}>
                  <td><strong>= LUCRO LÍQUIDO</strong></td>
                  <td style={{ textAlign: 'right', fontWeight: 'bold', color: dados.lucroLiquido >= 0 ? '#388e3c' : '#d32f2f', fontSize: '18px' }}>
                    {dados.lucroLiquido.toFixed(2)}
                  </td>
                </tr>
                <tr>
                  <td colSpan="2"><em>Margem Líquida: {dados.margemLiquida}%</em></td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function RelatorioFluxoProjetado({ filtros, setFiltros, dados, gerar, carregando, dadosEmpresa }) {
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '20px' }}>
        <div className="form-group">
          <label>Dias de Projeção</label>
          <select value={filtros.diasProjecao} onChange={(e) => setFiltros({ ...filtros, diasProjecao: e.target.value })}>
            <option value="7">7 dias</option>
            <option value="15">15 dias</option>
            <option value="30">30 dias</option>
            <option value="60">60 dias</option>
            <option value="90">90 dias</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button className="btn btn-primary" onClick={gerar} disabled={carregando}>
          {carregando ? '⏳ Gerando...' : '🔮 Gerar Projeção'}
        </button>
      </div>

      {dados && (
        <>
          <div style={{ marginBottom: '30px', padding: '20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '12px', color: '#fff' }}>
            <h3 style={{ margin: '0 0 10px 0' }}>🔮 Fluxo de Caixa Projetado</h3>
            <p style={{ margin: 0, opacity: 0.9 }}>Projeção para os próximos {filtros.diasProjecao} dias</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '30px' }}>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Total a Receber</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{formatCurrency(dados.resumo.totalReceber)}</div>
              <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '5px' }}>({dados.resumo.quantidadeReceber} contas)</div>
            </div>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', borderRadius: '12px', color: '#fff', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Total a Pagar</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{formatCurrency(dados.resumo.totalPagar)}</div>
              <div style={{ fontSize: '12px', opacity: 0.8, marginTop: '5px' }}>({dados.resumo.quantidadePagar} contas)</div>
            </div>
            <div style={{ padding: '20px', background: `linear-gradient(135deg, ${dados.resumo.saldoProjetado >= 0 ? '#d4fc79 0%, #96e6a1' : '#ff9a9e 0%, #fecfef'} 100%)`, borderRadius: '12px', color: '#333', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Saldo Projetado</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: dados.resumo.saldoProjetado >= 0 ? '#2d7f2e' : '#c92a2a' }}>
                {formatCurrency(dados.resumo.saldoProjetado)}
              </div>
            </div>
          </div>

          <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '2px solid #e0e0e0', marginBottom: '30px' }}>
            <h4 style={{ marginBottom: '15px' }}>📈 Evolução do Fluxo de Caixa</h4>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart
                data={dados.projecaoDiaria || []}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="data" />
                <YAxis />
                <Tooltip formatter={(value) => `{formatCurrency(parseFloat(value)})}`} />
                <Legend />
                <Line type="monotone" dataKey="receber" stroke="#00C49F" strokeWidth={2} name="A Receber" />
                <Line type="monotone" dataKey="pagar" stroke="#FF8042" strokeWidth={2} name="A Pagar" />
                <Line type="monotone" dataKey="saldo" stroke="#0088FE" strokeWidth={3} name="Saldo" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
            <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '2px solid #e0e0e0' }}>
              <h4 style={{ marginBottom: '15px', color: '#388e3c' }}>💰 Contas a Receber</h4>
              <div style={{ overflowX: 'auto', maxHeight: '400px' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Vencimento</th>
                      <th>Descrição</th>
                      <th style={{ textAlign: 'right' }}>Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dados.contasReceber && dados.contasReceber.map((conta) => (
                      <tr key={conta.id}>
                        <td>{new Date(conta.dataVencimento).toLocaleDateString('pt-BR')}</td>
                        <td>{conta.descricao}</td>
                        <td style={{ textAlign: 'right', fontWeight: 'bold', color: '#388e3c' }}>
                          {formatCurrency(parseFloat(conta.valor))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', border: '2px solid #e0e0e0' }}>
              <h4 style={{ marginBottom: '15px', color: '#d32f2f' }}>💳 Contas a Pagar</h4>
              <div style={{ overflowX: 'auto', maxHeight: '400px' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Vencimento</th>
                      <th>Descrição</th>
                      <th style={{ textAlign: 'right' }}>Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dados.contasPagar && dados.contasPagar.map((conta) => (
                      <tr key={conta.id}>
                        <td>{new Date(conta.dataVencimento).toLocaleDateString('pt-BR')}</td>
                        <td>{conta.descricao}</td>
                        <td style={{ textAlign: 'right', fontWeight: 'bold', color: '#d32f2f' }}>
                          {formatCurrency(parseFloat(conta.valor))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

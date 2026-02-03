import { useState, useEffect } from 'react';
import GerenciamentoEstoque from './GerenciamentoEstoque';

export default function Configuracoes() {
  const [abaAtiva, setAbaAtiva] = useState('empresa');
  const [configEmpresa, setConfigEmpresa] = useState({});
  const [configFiscal, setConfigFiscal] = useState({});
  const [configProdutos, setConfigProdutos] = useState({});
  const [configOrdemServico, setConfigOrdemServico] = useState({});
  const [configClientes, setConfigClientes] = useState({});
  const [configFinanceiro, setConfigFinanceiro] = useState({});
  const [configUploads, setConfigUploads] = useState({});
  const [mensagem, setMensagem] = useState({ tipo: '', texto: '' });

  useEffect(() => {
    carregarConfiguracoes();
  }, []);

  const carregarConfiguracoes = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      const [empresa, fiscal, produtos, os, clientes, financeiro, uploads] = await Promise.all([
        fetch('/api/config/empresa', { headers }).then(r => r.json()),
        fetch('/api/config/fiscal', { headers }).then(r => r.json()),
        fetch('/api/config/produtos', { headers }).then(r => r.json()),
        fetch('/api/config/ordem-servico', { headers }).then(r => r.json()),
        fetch('/api/config/clientes', { headers }).then(r => r.json()),
        fetch('/api/config/financeiro', { headers }).then(r => r.json()),
        fetch('/api/config/uploads', { headers }).then(r => r.json())
      ]);

      setConfigEmpresa(empresa);
      setConfigFiscal(fiscal);
      setConfigProdutos(produtos);
      setConfigOrdemServico(os);
      setConfigClientes(clientes);
      setConfigFinanceiro(financeiro);
      setConfigUploads(uploads);
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
    }
  };

  const salvarConfiguracao = async (tipo, dados) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/config/${tipo}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dados)
      });

      if (response.ok) {
        setMensagem({ tipo: 'sucesso', texto: 'Configurações salvas com sucesso!' });
        setTimeout(() => setMensagem({ tipo: '', texto: '' }), 3000);
        await carregarConfiguracoes();
      } else {
        setMensagem({ tipo: 'erro', texto: 'Erro ao salvar configurações' });
        setTimeout(() => setMensagem({ tipo: '', texto: '' }), 3000);
      }
    } catch (error) {
      console.error('Erro ao salvar:', error);
      setMensagem({ tipo: 'erro', texto: 'Erro ao salvar configurações' });
      setTimeout(() => setMensagem({ tipo: '', texto: '' }), 3000);
    }
  };

  const abas = [
    { id: 'empresa', nome: '🏢 Empresa' },
    { id: 'estoque', nome: '📦 Estoque' },
    { id: 'financeiro', nome: '💰 Financeiro' },
    { id: 'fiscal', nome: '📋 Fiscal' },
    { id: 'produtos', nome: '📦 Produtos' },
    { id: 'ordem-servico', nome: '🔧 Ordem de Serviço' },
    { id: 'clientes', nome: '👥 Clientes' },
    { id: 'uploads', nome: '📁 Uploads' }
  ];

  return (
    <div style={{ padding: '20px' }}>
      <h2>⚙️ Configurações do Sistema</h2>

      {mensagem.texto && (
        <div style={{
          padding: '10px',
          marginBottom: '20px',
          borderRadius: '5px',
          backgroundColor: mensagem.tipo === 'sucesso' ? '#d4edda' : '#f8d7da',
          color: mensagem.tipo === 'sucesso' ? '#155724' : '#721c24',
          border: `1px solid ${mensagem.tipo === 'sucesso' ? '#c3e6cb' : '#f5c6cb'}`
        }}>
          {mensagem.texto}
        </div>
      )}

      <div style={{ borderBottom: '2px solid #ddd', marginBottom: '20px' }}>
        {abas.map(aba => (
          <button
            key={aba.id}
            onClick={() => setAbaAtiva(aba.id)}
            style={{
              padding: '10px 20px',
              border: 'none',
              background: abaAtiva === aba.id ? 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)' : 'transparent',
              color: abaAtiva === aba.id ? 'white' : '#666',
              cursor: 'pointer',
              borderRadius: '5px 5px 0 0',
              marginRight: '5px',
              fontWeight: abaAtiva === aba.id ? 'bold' : 'normal',
              boxShadow: abaAtiva === aba.id ? '0 2px 8px rgba(37, 99, 235, 0.3)' : 'none',
              transition: 'all 0.3s'
            }}
          >
            {aba.nome}
          </button>
        ))}
      </div>

      {abaAtiva === 'empresa' && (
        <div>
          <h3>Dados da Empresa</h3>
          <div style={{ display: 'grid', gap: '15px' }}>
            <div>
              <label>Nome Fantasia</label>
              <input
                type="text"
                value={configEmpresa.nomeFantasia || ''}
                onChange={e => setConfigEmpresa({...configEmpresa, nomeFantasia: e.target.value})}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
              />
            </div>
            <div>
              <label>Razão Social</label>
              <input
                type="text"
                value={configEmpresa.razaoSocial || ''}
                onChange={e => setConfigEmpresa({...configEmpresa, razaoSocial: e.target.value})}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <label>CNPJ</label>
                <input
                  type="text"
                  value={configEmpresa.cnpj || ''}
                  onChange={e => setConfigEmpresa({...configEmpresa, cnpj: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                  placeholder="00.000.000/0000-00"
                />
              </div>
              <div>
                <label>Inscrição Estadual</label>
                <input
                  type="text"
                  value={configEmpresa.inscricaoEstadual || ''}
                  onChange={e => setConfigEmpresa({...configEmpresa, inscricaoEstadual: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <label>Telefone</label>
                <input
                  type="text"
                  value={configEmpresa.telefone || ''}
                  onChange={e => setConfigEmpresa({...configEmpresa, telefone: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                  placeholder="(00) 00000-0000"
                />
              </div>
              <div>
                <label>Email</label>
                <input
                  type="email"
                  value={configEmpresa.email || ''}
                  onChange={e => setConfigEmpresa({...configEmpresa, email: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
            </div>
            <div>
              <label>Site</label>
              <input
                type="text"
                value={configEmpresa.site || ''}
                onChange={e => setConfigEmpresa({...configEmpresa, site: e.target.value})}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                placeholder="https://www.exemplo.com.br"
              />
            </div>
            <h4>Endereço</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr 150px', gap: '15px' }}>
              <div>
                <label>CEP</label>
                <input
                  type="text"
                  value={configEmpresa.cep || ''}
                  onChange={e => setConfigEmpresa({...configEmpresa, cep: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                  placeholder="00000-000"
                />
              </div>
              <div>
                <label>Logradouro</label>
                <input
                  type="text"
                  value={configEmpresa.logradouro || ''}
                  onChange={e => setConfigEmpresa({...configEmpresa, logradouro: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
              <div>
                <label>Número</label>
                <input
                  type="text"
                  value={configEmpresa.numero || ''}
                  onChange={e => setConfigEmpresa({...configEmpresa, numero: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 200px', gap: '15px' }}>
              <div>
                <label>Bairro</label>
                <input
                  type="text"
                  value={configEmpresa.bairro || ''}
                  onChange={e => setConfigEmpresa({...configEmpresa, bairro: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
              <div>
                <label>Cidade</label>
                <input
                  type="text"
                  value={configEmpresa.cidade || ''}
                  onChange={e => setConfigEmpresa({...configEmpresa, cidade: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
              <div>
                <label>Estado</label>
                <input
                  type="text"
                  value={configEmpresa.estado || ''}
                  onChange={e => setConfigEmpresa({...configEmpresa, estado: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                  placeholder="SP"
                  maxLength="2"
                />
              </div>
            </div>
            <div>
              <label>URL da Logo</label>
              <input
                type="text"
                value={configEmpresa.logoUrl || ''}
                onChange={e => setConfigEmpresa({...configEmpresa, logoUrl: e.target.value})}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                placeholder="https://exemplo.com/logo.png"
              />
            </div>
            <div>
              <label>Nome de Exibição no Login (opcional)</label>
              <input
                type="text"
                value={configEmpresa.nomeExibicaoLogin || ''}
                onChange={e => setConfigEmpresa({...configEmpresa, nomeExibicaoLogin: e.target.value})}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                placeholder="Deixe em branco para não exibir nada no login"
              />
              <small style={{ color: '#666', display: 'block', marginTop: '5px' }}>
                Este nome aparece ao lado da logo na tela de login. Útil quando sua logo já contém o nome da empresa.
              </small>
            </div>
            <button
              onClick={() => salvarConfiguracao('empresa', configEmpresa)}
              style={{
                padding: '10px 20px',
                background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '16px',
                boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)',
                transition: 'all 0.3s'
              }}
            >
              Salvar Configurações
            </button>
          </div>
        </div>
      )}

      {abaAtiva === 'estoque' && <GerenciamentoEstoque />}

      {abaAtiva === 'financeiro' && (
        <div>
          <h3>Configurações Financeiras</h3>
          <div style={{ display: 'grid', gap: '15px' }}>
            <div>
              <label>Formas de Pagamento (separadas por vírgula)</label>
              <input
                type="text"
                value={Array.isArray(configFinanceiro.formasPagamento) ? configFinanceiro.formasPagamento.join(', ') : ''}
                onChange={e => setConfigFinanceiro({...configFinanceiro, formasPagamento: e.target.value.split(',').map(v => v.trim())})}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                placeholder="Dinheiro, Cartão Débito, Cartão Crédito, PIX, Boleto"
              />
            </div>
            <h4>Taxas de Pagamento (%)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '15px' }}>
              <div>
                <label>Taxa Cartão Débito</label>
                <input
                  type="number"
                  step="0.01"
                  value={configFinanceiro.taxaCartaoDebito || ''}
                  onChange={e => setConfigFinanceiro({...configFinanceiro, taxaCartaoDebito: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
              <div>
                <label>Taxa Cartão Crédito</label>
                <input
                  type="number"
                  step="0.01"
                  value={configFinanceiro.taxaCartaoCredito || ''}
                  onChange={e => setConfigFinanceiro({...configFinanceiro, taxaCartaoCredito: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
              <div>
                <label>Taxa PIX</label>
                <input
                  type="number"
                  step="0.01"
                  value={configFinanceiro.taxaPix || ''}
                  onChange={e => setConfigFinanceiro({...configFinanceiro, taxaPix: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
              <div>
                <label>Taxa Boleto</label>
                <input
                  type="number"
                  step="0.01"
                  value={configFinanceiro.taxaBoleto || ''}
                  onChange={e => setConfigFinanceiro({...configFinanceiro, taxaBoleto: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
            </div>
            <h4>Configurações de Atraso</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
              <div>
                <label>Juros Mensal Atraso (%)</label>
                <input
                  type="number"
                  step="0.01"
                  value={configFinanceiro.jurosMensalAtraso || ''}
                  onChange={e => setConfigFinanceiro({...configFinanceiro, jurosMensalAtraso: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
              <div>
                <label>Multa Atraso (%)</label>
                <input
                  type="number"
                  step="0.01"
                  value={configFinanceiro.multaAtraso || ''}
                  onChange={e => setConfigFinanceiro({...configFinanceiro, multaAtraso: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
              <div>
                <label>Desconto Máximo (%)</label>
                <input
                  type="number"
                  step="0.01"
                  value={configFinanceiro.descontoMaximo || ''}
                  onChange={e => setConfigFinanceiro({...configFinanceiro, descontoMaximo: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
            </div>
            <h4>Integração Bancária</h4>
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={configFinanceiro.integracaoBancaria || false}
                  onChange={e => setConfigFinanceiro({...configFinanceiro, integracaoBancaria: e.target.checked})}
                />
                {' '}Habilitar Integração Bancária
              </label>
            </div>
            <div>
              <label>Chave PIX da Empresa</label>
              <input
                type="text"
                value={configFinanceiro.chavePixEmpresa || ''}
                onChange={e => setConfigFinanceiro({...configFinanceiro, chavePixEmpresa: e.target.value})}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                placeholder="chave@pix.com.br ou CNPJ ou telefone"
              />
            </div>
            <button
              onClick={() => salvarConfiguracao('financeiro', configFinanceiro)}
              style={{
                padding: '10px 20px',
                background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '16px',
                boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)',
                transition: 'all 0.3s'
              }}
            >
              Salvar Configurações
            </button>
          </div>
        </div>
      )}

      {abaAtiva === 'fiscal' && (
        <div>
          <h3>Configurações Fiscais</h3>
          <div style={{ display: 'grid', gap: '15px' }}>
            <div>
              <label>Regime Tributário</label>
              <select
                value={configFiscal.regimeTributario || ''}
                onChange={e => setConfigFiscal({...configFiscal, regimeTributario: e.target.value})}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
              >
                <option value="">Selecione</option>
                <option value="simples">Simples Nacional</option>
                <option value="presumido">Lucro Presumido</option>
                <option value="real">Lucro Real</option>
                <option value="mei">MEI</option>
              </select>
            </div>
            <h4>Alíquotas (%)</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '15px' }}>
              <div>
                <label>ICMS</label>
                <input
                  type="number"
                  step="0.01"
                  value={configFiscal.aliquotaIcms || ''}
                  onChange={e => setConfigFiscal({...configFiscal, aliquotaIcms: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
              <div>
                <label>ISS</label>
                <input
                  type="number"
                  step="0.01"
                  value={configFiscal.aliquotaIss || ''}
                  onChange={e => setConfigFiscal({...configFiscal, aliquotaIss: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
              <div>
                <label>PIS</label>
                <input
                  type="number"
                  step="0.01"
                  value={configFiscal.aliquotaPis || ''}
                  onChange={e => setConfigFiscal({...configFiscal, aliquotaPis: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
              <div>
                <label>COFINS</label>
                <input
                  type="number"
                  step="0.01"
                  value={configFiscal.aliquotaCofins || ''}
                  onChange={e => setConfigFiscal({...configFiscal, aliquotaCofins: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
            </div>
            <h4>Nota Fiscal Eletrônica</h4>
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={configFiscal.nfeProducao || false}
                  onChange={e => setConfigFiscal({...configFiscal, nfeProducao: e.target.checked})}
                />
                {' '}Ambiente de Produção (desmarque para homologação)
              </label>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '15px' }}>
              <div>
                <label>Série NF-e</label>
                <input
                  type="text"
                  value={configFiscal.serieNfe || ''}
                  onChange={e => setConfigFiscal({...configFiscal, serieNfe: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                  placeholder="1"
                />
              </div>
              <div>
                <label>Próximo Número NF-e</label>
                <input
                  type="number"
                  value={configFiscal.proximoNumeroNfe || ''}
                  onChange={e => setConfigFiscal({...configFiscal, proximoNumeroNfe: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
            </div>
            <div>
              <label>Senha do Certificado Digital</label>
              <input
                type="password"
                value={configFiscal.senhaCertificado || ''}
                onChange={e => setConfigFiscal({...configFiscal, senhaCertificado: e.target.value})}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                placeholder="••••••••"
              />
            </div>
            <h4>🔗 Integração Focus NFe</h4>
            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)', borderRadius: '8px', marginBottom: '15px', border: '2px solid #3B82F6' }}>
              <h4 style={{ margin: '0 0 15px 0', color: '#1E3A8A', fontWeight: '700' }}>📚 Como Obter API Key de Teste (Homologação)</h4>
              <div style={{ background: 'white', padding: '15px', borderRadius: '6px', marginBottom: '15px' }}>
                <ol style={{ margin: 0, paddingLeft: '20px', lineHeight: '1.8' }}>
                  <li><strong>Cadastro Gratuito (30 dias):</strong>
                    <br/>Acesse: <a href="https://focusnfe.com.br/cadastro/cadastro-api/" target="_blank" rel="noopener noreferrer" style={{ color: '#3b82f6' }}>focusnfe.com.br/cadastro/cadastro-api</a>
                    <br/>Preencha seus dados e confirme o e-mail
                  </li>
                  <li><strong>Adicionar Empresa no Painel:</strong>
                    <br/>Login: <a href="https://app-v2.focusnfe.com.br" target="_blank" rel="noopener noreferrer" style={{ color: '#3b82f6' }}>app-v2.focusnfe.com.br</a>
                    <br/>Menu Empresas → Adicionar Empresa
                    <br/>⚠️ <em>Necessário: CNPJ real + Certificado Digital A1 (.pfx)</em>
                  </li>
                  <li><strong>Gerar Token de Homologação:</strong>
                    <br/>Painel API → Tokens
                    <br/>Copie o <strong>Token de Homologação</strong> (para testes sem valor fiscal)
                  </li>
                </ol>
              </div>
              <div style={{ background: '#fef3c7', padding: '12px', borderRadius: '6px', borderLeft: '4px solid #f59e0b' }}>
                <strong>💡 Dica:</strong> Para testes, use o ambiente "Homologação (Testes)" abaixo. As notas emitidas não terão valor fiscal.
              </div>
            </div>
            <div>
              <label>API Key do Focus NFe</label>
              <input
                type="text"
                value={configFiscal.focusNfeApiKey || ''}
                onChange={e => setConfigFiscal({...configFiscal, focusNfeApiKey: e.target.value})}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                placeholder="Cole sua API Key aqui"
              />
            </div>
            <div>
              <label>Ambiente Focus NFe</label>
              <select
                value={configFiscal.focusNfeAmbiente || 'homologacao'}
                onChange={e => setConfigFiscal({...configFiscal, focusNfeAmbiente: e.target.value})}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
              >
                <option value="homologacao">Homologação (Testes)</option>
                <option value="producao">Produção (Real)</option>
              </select>
            </div>
            <button
              onClick={() => salvarConfiguracao('fiscal', configFiscal)}
              style={{
                padding: '10px 20px',
                background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '16px',
                boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)',
                transition: 'all 0.3s'
              }}
            >
              Salvar Configurações
            </button>
          </div>
        </div>
      )}

      {abaAtiva === 'produtos' && (
        <div>
          <h3>Configurações de Produtos</h3>
          <div style={{ display: 'grid', gap: '15px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <label>Unidade de Medida Padrão</label>
                <select
                  value={configProdutos.unidadeMedidaPadrao || ''}
                  onChange={e => setConfigProdutos({...configProdutos, unidadeMedidaPadrao: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                >
                  <option value="">Selecione</option>
                  <option value="UN">UN - Unidade</option>
                  <option value="PC">PC - Peça</option>
                  <option value="KG">KG - Quilograma</option>
                  <option value="MT">MT - Metro</option>
                  <option value="LT">LT - Litro</option>
                  <option value="CX">CX - Caixa</option>
                </select>
              </div>
              <div>
                <label>Estoque Mínimo Padrão</label>
                <input
                  type="number"
                  value={configProdutos.estoqueMinimoPadrao || ''}
                  onChange={e => setConfigProdutos({...configProdutos, estoqueMinimoPadrao: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <label>Margem de Lucro Padrão (%)</label>
                <input
                  type="number"
                  step="0.01"
                  value={configProdutos.margemLucroPadrao || ''}
                  onChange={e => setConfigProdutos({...configProdutos, margemLucroPadrao: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
              <div>
                <label>Garantia Padrão (meses)</label>
                <input
                  type="number"
                  value={configProdutos.garantiaMesesPadrao || ''}
                  onChange={e => setConfigProdutos({...configProdutos, garantiaMesesPadrao: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
            </div>
            <h4>Políticas de Estoque</h4>
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={configProdutos.permitirEstoqueNegativo || false}
                  onChange={e => setConfigProdutos({...configProdutos, permitirEstoqueNegativo: e.target.checked})}
                />
                {' '}Permitir Estoque Negativo
              </label>
            </div>
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={configProdutos.controlarPorImei || false}
                  onChange={e => setConfigProdutos({...configProdutos, controlarPorImei: e.target.checked})}
                />
                {' '}Controlar por IMEI/Número de Série
              </label>
            </div>
            <button
              onClick={() => salvarConfiguracao('produtos', configProdutos)}
              style={{
                padding: '10px 20px',
                background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '16px',
                boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)',
                transition: 'all 0.3s'
              }}
            >
              Salvar Configurações
            </button>
          </div>
        </div>
      )}

      {abaAtiva === 'ordem-servico' && (
        <div>
          <h3>Configurações de Ordem de Serviço</h3>
          <div style={{ display: 'grid', gap: '15px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div>
                <label>Garantia Padrão (meses)</label>
                <input
                  type="number"
                  value={configOrdemServico.garantiaPadrao || ''}
                  onChange={e => setConfigOrdemServico({...configOrdemServico, garantiaPadrao: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
              <div>
                <label>Prazo de Entrega Padrão (dias)</label>
                <input
                  type="number"
                  value={configOrdemServico.prazoEntregaPadrao || ''}
                  onChange={e => setConfigOrdemServico({...configOrdemServico, prazoEntregaPadrao: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>
            </div>
            <h4>Status Personalizados</h4>
            <div>
              <label>Status (separados por vírgula)</label>
              <input
                type="text"
                value={Array.isArray(configOrdemServico.statusPersonalizados) ? configOrdemServico.statusPersonalizados.join(', ') : ''}
                onChange={e => setConfigOrdemServico({...configOrdemServico, statusPersonalizados: e.target.value.split(',').map(v => v.trim())})}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                placeholder="Aguardando peças, Em reparo, Concluído"
              />
            </div>
            <h4>Checklist de Entrada Padrão</h4>
            <div>
              <label>Itens do Checklist (separados por vírgula)</label>
              <textarea
                value={Array.isArray(configOrdemServico.checklistEntradaPadrao) ? configOrdemServico.checklistEntradaPadrao.join(', ') : ''}
                onChange={e => setConfigOrdemServico({...configOrdemServico, checklistEntradaPadrao: e.target.value.split(',').map(v => v.trim())})}
                style={{ width: '100%', padding: '8px', marginTop: '5px', minHeight: '80px' }}
                placeholder="Bateria, Tela, Botões, Câmera, Alto-falante"
              />
            </div>
            <h4>Checklist de Saída Padrão</h4>
            <div>
              <label>Itens do Checklist (separados por vírgula)</label>
              <textarea
                value={Array.isArray(configOrdemServico.checklistSaidaPadrao) ? configOrdemServico.checklistSaidaPadrao.join(', ') : ''}
                onChange={e => setConfigOrdemServico({...configOrdemServico, checklistSaidaPadrao: e.target.value.split(',').map(v => v.trim())})}
                style={{ width: '100%', padding: '8px', marginTop: '5px', minHeight: '80px' }}
                placeholder="Teste completo, Limpeza, Embalagem"
              />
            </div>
            <h4>Termos e Condições</h4>
            <div>
              <textarea
                value={configOrdemServico.termosCondicoes || ''}
                onChange={e => setConfigOrdemServico({...configOrdemServico, termosCondicoes: e.target.value})}
                style={{ width: '100%', padding: '8px', marginTop: '5px', minHeight: '120px' }}
                placeholder="Digite aqui os termos e condições padrão para as ordens de serviço..."
              />
            </div>
            <button
              onClick={() => salvarConfiguracao('ordem-servico', configOrdemServico)}
              style={{
                padding: '10px 20px',
                background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '16px',
                boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)',
                transition: 'all 0.3s'
              }}
            >
              Salvar Configurações
            </button>
          </div>
        </div>
      )}

      {abaAtiva === 'clientes' && (
        <div>
          <h3>Configurações de Clientes</h3>
          <div style={{ display: 'grid', gap: '15px' }}>
            <h4>Campos Obrigatórios</h4>
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={configClientes.cpfObrigatorio || false}
                  onChange={e => setConfigClientes({...configClientes, cpfObrigatorio: e.target.checked})}
                />
                {' '}CPF Obrigatório
              </label>
            </div>
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={configClientes.telefoneObrigatorio || false}
                  onChange={e => setConfigClientes({...configClientes, telefoneObrigatorio: e.target.checked})}
                />
                {' '}Telefone Obrigatório
              </label>
            </div>
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={configClientes.emailObrigatorio || false}
                  onChange={e => setConfigClientes({...configClientes, emailObrigatorio: e.target.checked})}
                />
                {' '}Email Obrigatório
              </label>
            </div>
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={configClientes.enderecoObrigatorio || false}
                  onChange={e => setConfigClientes({...configClientes, enderecoObrigatorio: e.target.checked})}
                />
                {' '}Endereço Obrigatório
              </label>
            </div>
            <h4>Categorias de Clientes</h4>
            <div>
              <label>Categorias (separadas por vírgula)</label>
              <input
                type="text"
                value={Array.isArray(configClientes.categoriasCliente) ? configClientes.categoriasCliente.join(', ') : ''}
                onChange={e => setConfigClientes({...configClientes, categoriasCliente: e.target.value.split(',').map(v => v.trim())})}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                placeholder="VIP, Varejo, Atacado, Revendedor"
              />
            </div>
            <h4>Campos Personalizados</h4>
            <div>
              <label>Campos adicionais (separados por vírgula)</label>
              <textarea
                value={Array.isArray(configClientes.camposPersonalizados) ? configClientes.camposPersonalizados.join(', ') : ''}
                onChange={e => setConfigClientes({...configClientes, camposPersonalizados: e.target.value.split(',').map(v => v.trim())})}
                style={{ width: '100%', padding: '8px', marginTop: '5px', minHeight: '80px' }}
                placeholder="Data de nascimento, Profissão, Como nos conheceu"
              />
            </div>
            <button
              onClick={() => salvarConfiguracao('clientes', configClientes)}
              style={{
                padding: '10px 20px',
                background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '16px',
                boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)',
                transition: 'all 0.3s'
              }}
            >
              Salvar Configurações
            </button>
          </div>
        </div>
      )}

      {abaAtiva === 'uploads' && (
        <div>
          <h3>Configurações de Upload</h3>
          <div style={{ display: 'grid', gap: '15px' }}>
            <div>
              <label>Tamanho Máximo de Arquivo (MB)</label>
              <input
                type="number"
                value={configUploads.tamanhoMaximoMb || ''}
                onChange={e => setConfigUploads({...configUploads, tamanhoMaximoMb: e.target.value})}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
              />
            </div>
            <div>
              <label>Formatos Permitidos (separados por vírgula)</label>
              <input
                type="text"
                value={Array.isArray(configUploads.formatosPermitidos) ? configUploads.formatosPermitidos.join(', ') : ''}
                onChange={e => setConfigUploads({...configUploads, formatosPermitidos: e.target.value.split(',').map(v => v.trim())})}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                placeholder="jpg, jpeg, png, pdf, gif"
              />
            </div>
            <div>
              <label>Local de Armazenamento</label>
              <select
                value={configUploads.localArmazenamento || 'local'}
                onChange={e => setConfigUploads({...configUploads, localArmazenamento: e.target.value})}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
              >
                <option value="local">Local (servidor)</option>
                <option value="s3">AWS S3</option>
                <option value="cloudinary">Cloudinary</option>
                <option value="google">Google Cloud Storage</option>
              </select>
            </div>
            <div>
              <label>URL Base (se usar armazenamento externo)</label>
              <input
                type="text"
                value={configUploads.urlBase || ''}
                onChange={e => setConfigUploads({...configUploads, urlBase: e.target.value})}
                style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                placeholder="https://seu-bucket.s3.amazonaws.com"
              />
            </div>
            <button
              onClick={() => salvarConfiguracao('uploads', configUploads)}
              style={{
                padding: '10px 20px',
                background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '16px',
                boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)',
                transition: 'all 0.3s'
              }}
            >
              Salvar Configurações
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

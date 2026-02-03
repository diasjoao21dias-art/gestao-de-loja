import { useState, useEffect, lazy, Suspense, useMemo, useCallback } from 'react';
import Login from './components/Login';
import './App.css';

const Dashboard = lazy(() => import('./components/Dashboard'));
const Vendas = lazy(() => import('./components/Vendas'));
const Clientes = lazy(() => import('./components/Clientes'));
const PDV = lazy(() => import('./components/PDV'));
const PDVRapido = lazy(() => import('./components/PDVRapido'));
const OrdensServico = lazy(() => import('./components/OrdensServico'));
const Estoque = lazy(() => import('./components/Estoque'));
const Financeiro = lazy(() => import('./components/Financeiro'));
const Relatorios = lazy(() => import('./components/Relatorios'));
const Equipe = lazy(() => import('./components/Equipe'));
const Catalogos = lazy(() => import('./components/Catalogos'));
const NotasFiscais = lazy(() => import('./components/NotasFiscais'));
const Etiquetas = lazy(() => import('./components/Etiquetas'));
const Configuracoes = lazy(() => import('./components/Configuracoes'));
const Campanhas = lazy(() => import('./components/Campanhas'));

const API_URL = '';

const LoadingFallback = () => (
  <div style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    fontSize: '18px',
    color: '#666'
  }}>
    <div className="spinner"></div>
    <span style={{ marginLeft: '15px' }}>Carregando...</span>
  </div>
);

function App() {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [telaAtiva, setTelaAtiva] = useState('dashboard');
  const [menuAberto, setMenuAberto] = useState(true);
  const [filtroAtivo, setFiltroAtivo] = useState(null);
  const [submenusExpandidos, setSubmenusExpandidos] = useState({});
  const [logoUrl, setLogoUrl] = useState('');
  const [nomeEmpresa, setNomeEmpresa] = useState('');

  useEffect(() => {
    if (token) {
      const usuarioSalvo = localStorage.getItem('usuario');
      if (usuarioSalvo) {
        const user = JSON.parse(usuarioSalvo);
        setUsuario(user);
        
        if (!temPermissao(user, 'dashboard') && user.permissoes) {
          const primeiraPermissao = Object.keys(user.permissoes).find(p => user.permissoes[p]);
          if (primeiraPermissao) {
            setTelaAtiva(mapearPermissaoParaTela(primeiraPermissao));
          }
        }
      }
    }
  }, [token]);

  useEffect(() => {
    gruposMenu.forEach(grupo => {
      if (grupo.tipo === 'grupo' && grupo.submenus) {
        const telaAtivaNoGrupo = grupo.submenus.some(sub => sub.id === telaAtiva);
        if (telaAtivaNoGrupo && !submenusExpandidos[grupo.id]) {
          setSubmenusExpandidos(prev => ({
            ...prev,
            [grupo.id]: true
          }));
        }
      }
    });
  }, [telaAtiva, submenusExpandidos]);

  useEffect(() => {
    const buscarConfigEmpresa = async () => {
      try {
        const response = await fetch(`${API_URL}/api/config/empresa/public`);
        if (response.ok) {
          const data = await response.json();
          if (data.logoUrl) setLogoUrl(data.logoUrl);
          if (data.nomeExibicaoLogin) {
            setNomeEmpresa(data.nomeExibicaoLogin);
          } else if (data.nomeFantasia) {
            setNomeEmpresa(data.nomeFantasia);
          }
        }
      } catch (error) {
        console.error('Erro ao buscar configuração:', error);
      }
    };
    
    if (token) {
      buscarConfigEmpresa();
    }
  }, [token]);

  const temPermissao = useCallback((user, modulo) => {
    if (!user || !user.permissoes) return false;
    return user.permissoes[modulo] === true;
  }, []);

  const mapearPermissaoParaTela = useCallback((permissao) => {
    const mapa = {
      'dashboard': 'dashboard',
      'vendas': 'vendas',
      'clientes': 'clientes',
      'pdv': 'pdv',
      'pdv_rapido': 'pdvrapido',
      'ordens_servico': 'ordens',
      'estoque': 'estoque',
      'notas_fiscais': 'notasfiscais',
      'financeiro': 'financeiro',
      'relatorios': 'relatorios',
      'equipe': 'equipe',
      'catalogos': 'catalogos',
      'etiquetas': 'etiquetas',
      'configuracoes': 'configuracoes',
      'campanhas': 'campanhas'
    };
    return mapa[permissao] || 'dashboard';
  }, []);

  const mapearTelaParaPermissao = useCallback((tela) => {
    const mapa = {
      'dashboard': 'dashboard',
      'vendas': 'vendas',
      'clientes': 'clientes',
      'pdv': 'pdv',
      'pdvrapido': 'pdv',
      'ordens': 'ordens_servico',
      'estoque': 'estoque',
      'notasfiscais': 'notas_fiscais',
      'financeiro': 'financeiro',
      'relatorios': 'relatorios',
      'equipe': 'equipe',
      'catalogos': 'catalogos',
      'etiquetas': 'etiquetas',
      'configuracoes': 'configuracoes',
      'campanhas': 'campanhas'
    };
    return mapa[tela] || 'dashboard';
  }, []);

  const handleLogin = useCallback((token, usuario) => {
    setToken(token);
    setUsuario(usuario);
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(usuario));
    
    if (usuario.permissoes && !usuario.permissoes.dashboard) {
      const primeiraPermissao = Object.keys(usuario.permissoes).find(p => usuario.permissoes[p]);
      if (primeiraPermissao) {
        setTelaAtiva(mapearPermissaoParaTela(primeiraPermissao));
      }
    }
  }, [mapearPermissaoParaTela]);

  const handleLogout = useCallback(() => {
    setToken(null);
    setUsuario(null);
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setTelaAtiva('dashboard');
  }, []);

  const navegarPara = useCallback((tela, opcoes = {}) => {
    const permissaoNecessaria = mapearTelaParaPermissao(tela);
    if (temPermissao(usuario, permissaoNecessaria)) {
      setTelaAtiva(tela);
      setFiltroAtivo(opcoes.filtro || null);
    }
  }, [usuario, mapearTelaParaPermissao, temPermissao]);

  const toggleSubmenu = useCallback((grupoId) => {
    setSubmenusExpandidos(prev => ({
      ...prev,
      [grupoId]: !prev[grupoId]
    }));
  }, []);

  const gruposMenu = useMemo(() => [
    {
      id: 'dashboard',
      label: '📈 Dashboard',
      permissao: 'dashboard',
      tipo: 'item'
    },
    {
      id: 'operacoes',
      label: '💼 Operações',
      tipo: 'grupo',
      submenus: [
        { id: 'pdvrapido', label: '⚡ PDV Rápido', permissao: 'pdv' },
        { id: 'vendas', label: '💰 Vendas', permissao: 'vendas' },
        { id: 'pdv', label: '🏪 PDV / Caixa', permissao: 'pdv' },
        { id: 'ordens', label: '🔧 Ordens de Serviço', permissao: 'ordens_servico' }
      ]
    },
    {
      id: 'gestao',
      label: '📋 Gestão',
      tipo: 'grupo',
      submenus: [
        { id: 'clientes', label: '👤 Clientes', permissao: 'clientes' },
        { id: 'estoque', label: '📦 Estoque', permissao: 'estoque' },
        { id: 'equipe', label: '👥 Equipe', permissao: 'equipe' }
      ]
    },
    {
      id: 'financeiro_fiscal',
      label: '💰 Financeiro & Fiscal',
      tipo: 'grupo',
      submenus: [
        { id: 'notasfiscais', label: '📋 Notas Fiscais', permissao: 'notas_fiscais' },
        { id: 'financeiro', label: '💵 Financeiro', permissao: 'financeiro' },
        { id: 'etiquetas', label: '🏷️ Etiquetas', permissao: 'etiquetas' }
      ]
    },
    {
      id: 'marketing',
      label: '🎯 Marketing',
      tipo: 'grupo',
      submenus: [
        { id: 'campanhas', label: '🎯 Campanhas', permissao: 'campanhas' }
      ]
    },
    {
      id: 'utilidades',
      label: '📊 Relatórios & Utilidades',
      tipo: 'grupo',
      submenus: [
        { id: 'relatorios', label: '📊 Relatórios', permissao: 'relatorios' },
        { id: 'catalogos', label: '📚 Catálogos', permissao: 'catalogos' },
        { id: 'configuracoes', label: '⚙️ Configurações', permissao: 'configuracoes' }
      ]
    }
  ], []);

  const AcessoNegado = useCallback(({ modulo }) => (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      padding: '40px',
      textAlign: 'center'
    }}>
      <div style={{
        fontSize: '64px',
        marginBottom: '20px'
      }}>
        🔒
      </div>
      <h2 style={{ color: '#666', marginBottom: '10px' }}>
        Acesso Negado
      </h2>
      <p style={{ color: '#999', fontSize: '16px', maxWidth: '500px' }}>
        Você não tem permissão para acessar o módulo <strong>{modulo}</strong>.
        <br />
        Entre em contato com o administrador do sistema para solicitar acesso.
      </p>
      <div style={{
        marginTop: '30px',
        padding: '20px',
        backgroundColor: '#fff3cd',
        borderRadius: '8px',
        border: '1px solid #ffc107'
      }}>
        <p style={{ color: '#856404', margin: 0, fontSize: '14px' }}>
          👤 <strong>Usuário:</strong> {usuario?.nome}<br />
          📧 <strong>Email:</strong> {usuario?.email}<br />
          💼 <strong>Cargo:</strong> {usuario?.cargo || 'Não definido'}
        </p>
      </div>
    </div>
  ), [usuario]);

  if (!token) {
    return <Login onLogin={handleLogin} apiUrl={API_URL} />;
  }

  const permissaoTelaAtual = mapearTelaParaPermissao(telaAtiva);
  const temAcessoTelaAtual = temPermissao(usuario, permissaoTelaAtual);

  return (
    <div className="app">
      <button className={`menu-toggle ${menuAberto ? 'menu-open' : 'menu-closed'}`} onClick={() => setMenuAberto(!menuAberto)}>
        <span></span>
        <span></span>
        <span></span>
      </button>
      
      <nav className={`sidebar ${menuAberto ? 'open' : 'closed'}`}>
        <div className="logo">
          <div style={{ 
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '20px',
            paddingBottom: '20px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            {logoUrl && (
              <img 
                src={logoUrl} 
                alt="Logo" 
                style={{ 
                  maxWidth: '160px', 
                  maxHeight: '60px', 
                  objectFit: 'contain'
                }}
                onError={(e) => {
                  e.target.style.display = 'none';
                  setLogoUrl('');
                }}
              />
            )}
            {nomeEmpresa && (
              <h2 style={{ 
                fontSize: '18px', 
                margin: '0',
                fontWeight: '600',
                lineHeight: '1.2'
              }}>
                {nomeEmpresa}
              </h2>
            )}
          </div>
          <p className="user-info">{usuario?.nome}</p>
          <p className="user-role" style={{ 
            fontSize: '12px', 
            color: '#888', 
            marginTop: '-5px' 
          }}>
            {usuario?.cargo || 'Usuário'}
          </p>
        </div>
        <ul className="menu">
          {gruposMenu.map(grupo => {
            if (grupo.tipo === 'item') {
              const temAcesso = temPermissao(usuario, grupo.permissao);
              if (!temAcesso) return null;
              
              return (
                <li 
                  key={grupo.id}
                  className={telaAtiva === grupo.id ? 'active' : ''} 
                  onClick={() => navegarPara(grupo.id)}
                >
                  {grupo.label}
                </li>
              );
            }
            
            if (grupo.tipo === 'grupo') {
              const submenusAcessiveis = grupo.submenus.filter(sub => 
                temPermissao(usuario, sub.permissao)
              );
              
              if (submenusAcessiveis.length === 0) return null;
              
              const isExpanded = submenusExpandidos[grupo.id];
              
              return (
                <div key={grupo.id}>
                  <li 
                    className="menu-item-expandable"
                    onClick={() => toggleSubmenu(grupo.id)}
                  >
                    <span>{grupo.label}</span>
                    <span className={`arrow ${isExpanded ? 'expanded' : ''}`}>▼</span>
                  </li>
                  {isExpanded && (
                    <ul className="submenu">
                      {submenusAcessiveis.map(submenu => (
                        <li
                          key={submenu.id}
                          className={telaAtiva === submenu.id ? 'active' : ''}
                          onClick={(e) => {
                            e.stopPropagation();
                            navegarPara(submenu.id);
                          }}
                        >
                          {submenu.label}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            }
            
            return null;
          })}
          
          <li onClick={handleLogout} style={{ marginTop: 'auto', color: '#ff6b6b' }}>
            🚪 Sair
          </li>
        </ul>
      </nav>
      
      <main className={`main-content ${menuAberto ? '' : 'expanded'}`}>
        <Suspense fallback={<LoadingFallback />}>
          {telaAtiva === 'dashboard' && (
            temPermissao(usuario, 'dashboard') 
              ? <Dashboard apiUrl={API_URL} token={token} onNavigate={navegarPara} />
              : <AcessoNegado modulo="Dashboard" />
          )}
          {telaAtiva === 'vendas' && (
            temPermissao(usuario, 'vendas')
              ? <Vendas apiUrl={API_URL} token={token} usuario={usuario} onNavigate={navegarPara} filtroInicial={filtroAtivo} />
              : <AcessoNegado modulo="Vendas" />
          )}
          {telaAtiva === 'clientes' && (
            temPermissao(usuario, 'clientes')
              ? <Clientes apiUrl={API_URL} token={token} onNavigate={navegarPara} />
              : <AcessoNegado modulo="Clientes" />
          )}
          {telaAtiva === 'pdv' && (
            temPermissao(usuario, 'pdv')
              ? <PDV apiUrl={API_URL} token={token} usuario={usuario} onNavigate={navegarPara} />
              : <AcessoNegado modulo="PDV / Caixa" />
          )}
          {telaAtiva === 'pdvrapido' && (
            temPermissao(usuario, 'pdv')
              ? <PDVRapido apiUrl={API_URL} token={token} usuario={usuario} />
              : <AcessoNegado modulo="PDV Rápido" />
          )}
          {telaAtiva === 'ordens' && (
            temPermissao(usuario, 'ordens_servico')
              ? <OrdensServico apiUrl={API_URL} token={token} usuario={usuario} onNavigate={navegarPara} filtroInicial={filtroAtivo} />
              : <AcessoNegado modulo="Ordens de Serviço" />
          )}
          {telaAtiva === 'estoque' && (
            temPermissao(usuario, 'estoque')
              ? <Estoque apiUrl={API_URL} token={token} filtroInicial={filtroAtivo} onNavigate={navegarPara} />
              : <AcessoNegado modulo="Estoque" />
          )}
          {telaAtiva === 'notasfiscais' && (
            temPermissao(usuario, 'notas_fiscais')
              ? <NotasFiscais apiUrl={API_URL} token={token} usuario={usuario} />
              : <AcessoNegado modulo="Notas Fiscais" />
          )}
          {telaAtiva === 'financeiro' && (
            temPermissao(usuario, 'financeiro')
              ? <Financeiro apiUrl={API_URL} token={token} />
              : <AcessoNegado modulo="Financeiro" />
          )}
          {telaAtiva === 'relatorios' && (
            temPermissao(usuario, 'relatorios')
              ? <Relatorios apiUrl={API_URL} token={token} />
              : <AcessoNegado modulo="Relatórios" />
          )}
          {telaAtiva === 'equipe' && (
            temPermissao(usuario, 'equipe')
              ? <Equipe apiUrl={API_URL} token={token} />
              : <AcessoNegado modulo="Gestão de Equipe" />
          )}
          {telaAtiva === 'catalogos' && (
            temPermissao(usuario, 'catalogos')
              ? <Catalogos apiUrl={API_URL} token={token} />
              : <AcessoNegado modulo="Catálogos" />
          )}
          {telaAtiva === 'etiquetas' && (
            temPermissao(usuario, 'etiquetas')
              ? <Etiquetas apiUrl={API_URL} token={token} />
              : <AcessoNegado modulo="Etiquetas" />
          )}
          {telaAtiva === 'configuracoes' && (
            temPermissao(usuario, 'configuracoes')
              ? <Configuracoes apiUrl={API_URL} token={token} />
              : <AcessoNegado modulo="Configurações" />
          )}
          {telaAtiva === 'campanhas' && (
            temPermissao(usuario, 'campanhas')
              ? <Campanhas apiUrl={API_URL} token={token} />
              : <AcessoNegado modulo="Campanhas" />
          )}
        </Suspense>
      </main>
    </div>
  );
}

export default App;

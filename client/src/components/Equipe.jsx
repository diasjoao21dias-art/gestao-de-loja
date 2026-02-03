import { useState, useEffect } from 'react';

export default function Equipe({ apiUrl, token }) {
  const [usuarios, setUsuarios] = useState([]);
  const [usuariosFiltrados, setUsuariosFiltrados] = useState([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [mostrarModalPermissoes, setMostrarModalPermissoes] = useState(false);
  const [mostrarModalExcluir, setMostrarModalExcluir] = useState(false);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [usuarioSelecionado, setUsuarioSelecionado] = useState(null);
  const [busca, setBusca] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('todos');
  const [filtroCargo, setFiltroCargo] = useState('todos');
  
  const [formulario, setFormulario] = useState({
    nome: '',
    email: '',
    senha: '',
    cargo: '',
    permissoes: {
      dashboard: true,
      vendas: true,
      pdv: true,
      clientes: true,
      ordens_servico: true,
      estoque: true,
      notas_fiscais: true,
      financeiro: false,
      relatorios: true,
      equipe: false,
      catalogos: true,
      configuracoes: false
    },
    ativo: true
  });

  const cargosDisponiveis = [
    'Administrador',
    'Gerente',
    'Vendedor',
    'Técnico',
    'Atendente',
    'Financeiro',
    'Estoquista',
    'Outro'
  ];

  const modulosPermissoes = [
    { key: 'dashboard', label: 'Dashboard', desc: 'Visualizar painel principal com métricas' },
    { key: 'vendas', label: 'Vendas', desc: 'Criar e gerenciar vendas' },
    { key: 'pdv', label: 'PDV / Caixa', desc: 'Acessar PDV e gerenciar caixa' },
    { key: 'clientes', label: 'Clientes', desc: 'Cadastrar e gerenciar clientes' },
    { key: 'ordens_servico', label: 'Ordens de Serviço', desc: 'Criar e gerenciar ordens de serviço' },
    { key: 'estoque', label: 'Estoque', desc: 'Gerenciar produtos, categorias e marcas' },
    { key: 'notas_fiscais', label: 'Notas Fiscais', desc: 'Emitir e gerenciar notas fiscais' },
    { key: 'financeiro', label: 'Financeiro', desc: 'Gerenciar contas a pagar e receber' },
    { key: 'relatorios', label: 'Relatórios', desc: 'Visualizar relatórios e estatísticas' },
    { key: 'etiquetas', label: 'Etiquetas', desc: 'Criar modelos e gerar etiquetas personalizadas' },
    { key: 'equipe', label: 'Gestão de Equipe', desc: 'Gerenciar usuários e permissões' },
    { key: 'catalogos', label: 'Catálogos', desc: 'Criar e gerenciar catálogos públicos' },
    { key: 'campanhas', label: 'Campanhas', desc: 'Criar e gerenciar campanhas de marketing' },
    { key: 'configuracoes', label: 'Configurações', desc: 'Acessar configurações do sistema' }
  ];

  useEffect(() => {
    fetchUsuarios();
  }, []);

  useEffect(() => {
    filtrarUsuarios();
  }, [usuarios, busca, filtroStatus, filtroCargo]);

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

  const filtrarUsuarios = () => {
    let resultado = [...usuarios];

    if (busca) {
      resultado = resultado.filter(u => 
        u.nome.toLowerCase().includes(busca.toLowerCase()) ||
        u.email.toLowerCase().includes(busca.toLowerCase()) ||
        (u.cargo && u.cargo.toLowerCase().includes(busca.toLowerCase()))
      );
    }

    if (filtroStatus !== 'todos') {
      resultado = resultado.filter(u => 
        filtroStatus === 'ativos' ? u.ativo : !u.ativo
      );
    }

    if (filtroCargo !== 'todos') {
      resultado = resultado.filter(u => u.cargo === filtroCargo);
    }

    setUsuariosFiltrados(resultado);
  };

  const abrirModalNovo = () => {
    setModoEdicao(false);
    setFormulario({
      nome: '',
      email: '',
      senha: '',
      cargo: '',
      permissoes: {
        dashboard: true,
        vendas: true,
        pdv: true,
        clientes: true,
        ordens_servico: true,
        estoque: true,
        notas_fiscais: true,
        financeiro: false,
        relatorios: true,
        equipe: false,
        catalogos: true,
        configuracoes: false
      },
      ativo: true
    });
    setMostrarModal(true);
  };

  const abrirModalEditar = (usuario) => {
    setModoEdicao(true);
    setUsuarioSelecionado(usuario);
    setFormulario({
      nome: usuario.nome,
      email: usuario.email,
      senha: '',
      cargo: usuario.cargo || '',
      permissoes: usuario.permissoes || {},
      ativo: usuario.ativo
    });
    setMostrarModal(true);
  };

  const abrirModalPermissoes = (usuario) => {
    setUsuarioSelecionado(usuario);
    setFormulario({
      ...formulario,
      permissoes: usuario.permissoes || {}
    });
    setMostrarModalPermissoes(true);
  };

  const abrirModalExcluir = (usuario) => {
    setUsuarioSelecionado(usuario);
    setMostrarModalExcluir(true);
  };

  const salvarUsuario = async () => {
    if (!formulario.nome || !formulario.email) {
      alert('Preencha nome e email');
      return;
    }

    if (!modoEdicao && !formulario.senha) {
      alert('Senha é obrigatória para novo usuário');
      return;
    }

    try {
      const dados = { ...formulario };
      if (modoEdicao && !dados.senha) {
        delete dados.senha;
      }

      const url = modoEdicao 
        ? `${apiUrl}/api/usuarios/${usuarioSelecionado.id}`
        : `${apiUrl}/api/usuarios`;
      
      const response = await fetch(url, {
        method: modoEdicao ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(dados),
      });

      if (response.ok) {
        alert(modoEdicao ? 'Usuário atualizado!' : 'Usuário criado!');
        setMostrarModal(false);
        fetchUsuarios();
      } else {
        const erro = await response.json();
        alert(erro.error || 'Erro ao salvar usuário');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao salvar usuário');
    }
  };

  const salvarPermissoes = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/usuarios/${usuarioSelecionado.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nome: usuarioSelecionado.nome,
          email: usuarioSelecionado.email,
          cargo: usuarioSelecionado.cargo,
          permissoes: formulario.permissoes,
          ativo: usuarioSelecionado.ativo
        }),
      });

      if (response.ok) {
        alert('Permissões atualizadas!');
        setMostrarModalPermissoes(false);
        fetchUsuarios();
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao atualizar permissões');
    }
  };

  const desativarUsuario = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/usuarios/${usuarioSelecionado.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nome: usuarioSelecionado.nome,
          email: usuarioSelecionado.email,
          cargo: usuarioSelecionado.cargo,
          permissoes: usuarioSelecionado.permissoes,
          ativo: false
        }),
      });

      if (response.ok) {
        alert('Usuário desativado!');
        setMostrarModalExcluir(false);
        fetchUsuarios();
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao desativar usuário');
    }
  };

  const contarPermissoes = (permissoes) => {
    if (!permissoes) return 0;
    return Object.values(permissoes).filter(v => v === true).length;
  };

  const cargosUnicos = [...new Set(usuarios.map(u => u.cargo).filter(Boolean))];

  return (
    <div>
      <div className="page-header">
        <h1>Gestão de Equipe</h1>
        <button className="btn btn-primary" onClick={abrirModalNovo}>
          + Novo Usuário
        </button>
      </div>

      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '15px' }}>
          <div>
            <input
              type="text"
              placeholder="🔍 Buscar por nome, email ou cargo..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ddd' }}
            />
          </div>
          <div>
            <select
              value={filtroStatus}
              onChange={(e) => setFiltroStatus(e.target.value)}
              style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ddd' }}
            >
              <option value="todos">Todos os status</option>
              <option value="ativos">Apenas ativos</option>
              <option value="inativos">Apenas inativos</option>
            </select>
          </div>
          <div>
            <select
              value={filtroCargo}
              onChange={(e) => setFiltroCargo(e.target.value)}
              style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ddd' }}
            >
              <option value="todos">Todos os cargos</option>
              {cargosUnicos.map(cargo => (
                <option key={cargo} value={cargo}>{cargo}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div style={{ marginBottom: '15px', color: '#2c3e50', fontWeight: '600' }}>
          <strong>{usuariosFiltrados.length}</strong> usuário(s) encontrado(s)
        </div>
        
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>Email</th>
                <th>Cargo</th>
                <th>Permissões</th>
                <th>Status</th>
                <th>Data Criação</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {usuariosFiltrados.map((usuario) => (
                <tr key={usuario.id}>
                  <td>#{usuario.id}</td>
                  <td>
                    <strong>{usuario.nome}</strong>
                  </td>
                  <td>{usuario.email}</td>
                  <td>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)',
                      color: '#1E3A8A',
                      fontSize: '14px',
                      fontWeight: '600',
                      border: '1px solid #93C5FD'
                    }}>
                      {usuario.cargo || 'Não definido'}
                    </span>
                  </td>
                  <td>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      backgroundColor: '#f3e5f5',
                      color: '#7b1fa2',
                      fontSize: '14px'
                    }}>
                      {contarPermissoes(usuario.permissoes)} de {modulosPermissoes.length}
                    </span>
                  </td>
                  <td>
                    {usuario.ativo ? (
                      <span className="badge badge-success">Ativo</span>
                    ) : (
                      <span className="badge badge-danger">Inativo</span>
                    )}
                  </td>
                  <td>
                    {new Date(usuario.criadoEm).toLocaleDateString('pt-BR')}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <button
                        className="btn btn-sm btn-info"
                        onClick={() => abrirModalPermissoes(usuario)}
                        title="Ver/Editar Permissões"
                      >
                        🔑
                      </button>
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => abrirModalEditar(usuario)}
                        title="Editar Usuário"
                      >
                        ✏️
                      </button>
                      {usuario.ativo && (
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => abrirModalExcluir(usuario)}
                          title="Desativar Usuário"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {usuariosFiltrados.length === 0 && (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#34495e', fontWeight: '600' }}>
                    Nenhum usuário encontrado
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {mostrarModal && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h2>{modoEdicao ? '✏️ Editar Usuário' : '➕ Novo Usuário'}</h2>
            </div>

            <div className="form-group">
              <label>Nome Completo *</label>
              <input
                type="text"
                value={formulario.nome}
                onChange={(e) => setFormulario({ ...formulario, nome: e.target.value })}
                placeholder="Ex: João Silva"
              />
            </div>

            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                value={formulario.email}
                onChange={(e) => setFormulario({ ...formulario, email: e.target.value })}
                placeholder="exemplo@empresa.com"
              />
            </div>

            <div className="form-group">
              <label>
                Senha {modoEdicao && '(deixe em branco para não alterar)'}
                {!modoEdicao && ' *'}
              </label>
              <input
                type="password"
                value={formulario.senha}
                onChange={(e) => setFormulario({ ...formulario, senha: e.target.value })}
                placeholder={modoEdicao ? 'Nova senha (opcional)' : 'Digite a senha'}
              />
            </div>

            <div className="form-group">
              <label>Cargo</label>
              <select
                value={formulario.cargo}
                onChange={(e) => setFormulario({ ...formulario, cargo: e.target.value })}
              >
                <option value="">Selecione um cargo</option>
                {cargosDisponiveis.map(cargo => (
                  <option key={cargo} value={cargo}>{cargo}</option>
                ))}
              </select>
            </div>

            {modoEdicao && (
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formulario.ativo}
                    onChange={(e) => setFormulario({ ...formulario, ativo: e.target.checked })}
                    style={{ marginRight: '10px' }}
                  />
                  Usuário ativo
                </label>
              </div>
            )}

            <div style={{ 
              backgroundColor: '#f5f5f5', 
              padding: '15px', 
              borderRadius: '8px',
              marginBottom: '20px'
            }}>
              <h3 style={{ marginTop: 0, marginBottom: '15px', fontSize: '16px' }}>
                🔑 Permissões Rápidas
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {modulosPermissoes.slice(0, 6).map((modulo) => (
                  <label key={modulo.key} style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}>
                    <input
                      type="checkbox"
                      checked={formulario.permissoes[modulo.key] || false}
                      onChange={(e) =>
                        setFormulario({
                          ...formulario,
                          permissoes: {
                            ...formulario.permissoes,
                            [modulo.key]: e.target.checked,
                          },
                        })
                      }
                      style={{ marginRight: '8px' }}
                    />
                    {modulo.label}
                  </label>
                ))}
              </div>
              <p style={{ 
                marginTop: '10px', 
                marginBottom: 0, 
                fontSize: '14px', 
                color: '#2c3e50', fontWeight: '600' 
              }}>
                💡 Configure todas as permissões detalhadas após criar o usuário
              </p>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setMostrarModal(false)}>
                Cancelar
              </button>
              <button className="btn btn-success" onClick={salvarUsuario}>
                {modoEdicao ? '💾 Atualizar' : '➕ Criar Usuário'}
              </button>
            </div>
          </div>
        </div>
      )}

      {mostrarModalPermissoes && usuarioSelecionado && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2>🔑 Permissões: {usuarioSelecionado.nome}</h2>
              <p style={{ color: '#2c3e50', fontWeight: '600', fontSize: '14px', marginTop: '5px' }}>
                {usuarioSelecionado.email} • {usuarioSelecionado.cargo || 'Sem cargo'}
              </p>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <div style={{ 
                display: 'flex', 
                gap: '10px', 
                marginBottom: '15px',
                flexWrap: 'wrap'
              }}>
                <button
                  className="btn btn-sm btn-success"
                  onClick={() => {
                    const todasPermissoes = {};
                    modulosPermissoes.forEach(m => todasPermissoes[m.key] = true);
                    setFormulario({ ...formulario, permissoes: todasPermissoes });
                  }}
                >
                  ✓ Marcar Todas
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => {
                    const nenhumaPermissao = {};
                    modulosPermissoes.forEach(m => nenhumaPermissao[m.key] = false);
                    setFormulario({ ...formulario, permissoes: nenhumaPermissao });
                  }}
                >
                  ✗ Desmarcar Todas
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {modulosPermissoes.map((modulo) => (
                  <div
                    key={modulo.key}
                    style={{
                      padding: '15px',
                      border: '2px solid',
                      borderColor: formulario.permissoes[modulo.key] ? '#4caf50' : '#e0e0e0',
                      borderRadius: '8px',
                      backgroundColor: formulario.permissoes[modulo.key] ? '#f1f8f4' : '#fafafa',
                      transition: 'all 0.2s'
                    }}
                  >
                    <label style={{ 
                      display: 'flex', 
                      alignItems: 'flex-start', 
                      cursor: 'pointer',
                      margin: 0
                    }}>
                      <input
                        type="checkbox"
                        checked={formulario.permissoes[modulo.key] || false}
                        onChange={(e) =>
                          setFormulario({
                            ...formulario,
                            permissoes: {
                              ...formulario.permissoes,
                              [modulo.key]: e.target.checked,
                            },
                          })
                        }
                        style={{ 
                          marginRight: '12px', 
                          marginTop: '4px',
                          width: '18px',
                          height: '18px'
                        }}
                      />
                      <div>
                        <div style={{ 
                          fontWeight: 'bold', 
                          marginBottom: '4px',
                          fontSize: '15px'
                        }}>
                          {modulo.label}
                        </div>
                        <div style={{ 
                          fontSize: '13px', 
                          color: '#2c3e50', fontWeight: '600'
                        }}>
                          {modulo.desc}
                        </div>
                      </div>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div style={{
              padding: '15px',
              background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)',
              borderRadius: '8px',
              marginBottom: '20px',
              border: '2px solid #3B82F6',
              color: '#1E3A8A',
              fontWeight: '600'
            }}>
              <strong>📊 Resumo:</strong> {contarPermissoes(formulario.permissoes)} de {modulosPermissoes.length} permissões ativas
            </div>

            <div className="modal-footer">
              <button 
                className="btn btn-secondary" 
                onClick={() => setMostrarModalPermissoes(false)}
              >
                Cancelar
              </button>
              <button className="btn btn-success" onClick={salvarPermissoes}>
                💾 Salvar Permissões
              </button>
            </div>
          </div>
        </div>
      )}

      {mostrarModalExcluir && usuarioSelecionado && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>⚠️ Confirmar Desativação</h2>
            </div>

            <div style={{ padding: '20px 0' }}>
              <p style={{ fontSize: '16px', marginBottom: '15px' }}>
                Tem certeza que deseja desativar o usuário:
              </p>
              <div style={{
                padding: '15px',
                backgroundColor: '#fff3cd',
                borderLeft: '4px solid #ff9800',
                borderRadius: '4px',
                marginBottom: '15px'
              }}>
                <strong>{usuarioSelecionado.nome}</strong><br />
                {usuarioSelecionado.email}<br />
                <span style={{ fontSize: '14px', color: '#2c3e50', fontWeight: '600' }}>
                  {usuarioSelecionado.cargo || 'Sem cargo'}
                </span>
              </div>
              <p style={{ fontSize: '14px', color: '#2c3e50', fontWeight: '600' }}>
                O usuário não será excluído permanentemente, apenas desativado.
                Você pode reativá-lo depois editando suas informações.
              </p>
            </div>

            <div className="modal-footer">
              <button 
                className="btn btn-secondary" 
                onClick={() => setMostrarModalExcluir(false)}
              >
                Cancelar
              </button>
              <button className="btn btn-danger" onClick={desativarUsuario}>
                🗑️ Desativar Usuário
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

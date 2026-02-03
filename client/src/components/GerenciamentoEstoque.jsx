import { useState, useEffect } from 'react';

export default function GerenciamentoEstoque() {
  const [abaAtiva, setAbaAtiva] = useState('categorias');
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [camposPersonalizados, setCamposPersonalizados] = useState([]);
  const [mensagem, setMensagem] = useState({ tipo: '', texto: '' });
  
  const [modalCategoria, setModalCategoria] = useState(false);
  const [categoriaEditando, setCategoriaEditando] = useState(null);
  const [novaCategoria, setNovaCategoria] = useState({ nome: '', descricao: '' });
  
  const [modalMarca, setModalMarca] = useState(false);
  const [marcaEditando, setMarcaEditando] = useState(null);
  const [novaMarca, setNovaMarca] = useState({ nome: '' });
  
  const [modalCampo, setModalCampo] = useState(false);
  const [campoEditando, setCampoEditando] = useState(null);
  const [novoCampo, setNovoCampo] = useState({
    nome: '',
    tipo: 'texto',
    opcoes: [],
    obrigatorio: false,
    ordem: 0
  });
  const [novaOpcao, setNovaOpcao] = useState('');

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [categoriasRes, marcasRes, camposRes] = await Promise.all([
        fetch('/api/categorias', { headers }),
        fetch('/api/marcas', { headers }),
        fetch('/api/campos-personalizados', { headers })
      ]);

      if (categoriasRes.ok) setCategorias(await categoriasRes.json());
      if (marcasRes.ok) setMarcas(await marcasRes.json());
      if (camposRes.ok) setCamposPersonalizados(await camposRes.json());
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  };

  const mostrarMensagem = (tipo, texto) => {
    setMensagem({ tipo, texto });
    setTimeout(() => setMensagem({ tipo: '', texto: '' }), 3000);
  };

  const salvarCategoria = async () => {
    try {
      const token = localStorage.getItem('token');
      const method = categoriaEditando ? 'PUT' : 'POST';
      const url = categoriaEditando 
        ? `/api/categorias/${categoriaEditando.id}`
        : '/api/categorias';

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(novaCategoria)
      });

      if (response.ok) {
        mostrarMensagem('sucesso', categoriaEditando ? 'Categoria atualizada!' : 'Categoria criada!');
        setModalCategoria(false);
        setCategoriaEditando(null);
        setNovaCategoria({ nome: '', descricao: '' });
        carregarDados();
      }
    } catch (error) {
      mostrarMensagem('erro', 'Erro ao salvar categoria');
    }
  };

  const excluirCategoria = async (id) => {
    if (!confirm('Deseja realmente excluir esta categoria?')) return;
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/categorias/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        mostrarMensagem('sucesso', 'Categoria excluída!');
        carregarDados();
      }
    } catch (error) {
      mostrarMensagem('erro', 'Erro ao excluir categoria');
    }
  };

  const salvarMarca = async () => {
    try {
      const token = localStorage.getItem('token');
      const method = marcaEditando ? 'PUT' : 'POST';
      const url = marcaEditando 
        ? `/api/marcas/${marcaEditando.id}`
        : '/api/marcas';

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(novaMarca)
      });

      if (response.ok) {
        mostrarMensagem('sucesso', marcaEditando ? 'Marca atualizada!' : 'Marca criada!');
        setModalMarca(false);
        setMarcaEditando(null);
        setNovaMarca({ nome: '' });
        carregarDados();
      }
    } catch (error) {
      mostrarMensagem('erro', 'Erro ao salvar marca');
    }
  };

  const excluirMarca = async (id) => {
    if (!confirm('Deseja realmente excluir esta marca?')) return;
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/marcas/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        mostrarMensagem('sucesso', 'Marca excluída!');
        carregarDados();
      }
    } catch (error) {
      mostrarMensagem('erro', 'Erro ao excluir marca');
    }
  };

  const salvarCampoPersonalizado = async () => {
    try {
      const token = localStorage.getItem('token');
      const method = campoEditando ? 'PUT' : 'POST';
      const url = campoEditando 
        ? `/api/campos-personalizados/${campoEditando.id}`
        : '/api/campos-personalizados';

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(novoCampo)
      });

      if (response.ok) {
        mostrarMensagem('sucesso', campoEditando ? 'Campo atualizado!' : 'Campo criado!');
        setModalCampo(false);
        setCampoEditando(null);
        setNovoCampo({ nome: '', tipo: 'texto', opcoes: [], obrigatorio: false, ordem: 0 });
        carregarDados();
      }
    } catch (error) {
      mostrarMensagem('erro', 'Erro ao salvar campo');
    }
  };

  const excluirCampoPersonalizado = async (id) => {
    if (!confirm('Deseja realmente excluir este campo?')) return;
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/campos-personalizados/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.ok) {
        mostrarMensagem('sucesso', 'Campo excluído!');
        carregarDados();
      }
    } catch (error) {
      mostrarMensagem('erro', 'Erro ao excluir campo');
    }
  };

  const adicionarOpcao = () => {
    if (novaOpcao.trim()) {
      setNovoCampo({
        ...novoCampo,
        opcoes: [...novoCampo.opcoes, novaOpcao.trim()]
      });
      setNovaOpcao('');
    }
  };

  const removerOpcao = (index) => {
    setNovoCampo({
      ...novoCampo,
      opcoes: novoCampo.opcoes.filter((_, i) => i !== index)
    });
  };

  const abrirModalCategoria = (categoria = null) => {
    if (categoria) {
      setCategoriaEditando(categoria);
      setNovaCategoria({ nome: categoria.nome, descricao: categoria.descricao || '' });
    } else {
      setCategoriaEditando(null);
      setNovaCategoria({ nome: '', descricao: '' });
    }
    setModalCategoria(true);
  };

  const abrirModalMarca = (marca = null) => {
    if (marca) {
      setMarcaEditando(marca);
      setNovaMarca({ nome: marca.nome });
    } else {
      setMarcaEditando(null);
      setNovaMarca({ nome: '' });
    }
    setModalMarca(true);
  };

  const abrirModalCampo = (campo = null) => {
    if (campo) {
      setCampoEditando(campo);
      setNovoCampo({
        nome: campo.nome,
        tipo: campo.tipo,
        opcoes: campo.opcoes || [],
        obrigatorio: campo.obrigatorio,
        ordem: campo.ordem
      });
    } else {
      setCampoEditando(null);
      setNovoCampo({ nome: '', tipo: 'texto', opcoes: [], obrigatorio: false, ordem: 0 });
    }
    setModalCampo(true);
  };

  const estilos = {
    container: {
      padding: '20px',
      backgroundColor: '#f8f9fa',
      borderRadius: '8px'
    },
    abas: {
      display: 'flex',
      gap: '10px',
      marginBottom: '20px',
      borderBottom: '2px solid #dee2e6'
    },
    abaBtn: (ativo) => ({
      padding: '10px 20px',
      border: 'none',
      background: ativo ? 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)' : 'transparent',
      color: ativo ? 'white' : '#666',
      cursor: 'pointer',
      borderRadius: '5px 5px 0 0',
      fontWeight: ativo ? 'bold' : 'normal',
      boxShadow: ativo ? '0 2px 8px rgba(37, 99, 235, 0.3)' : 'none',
      transition: 'all 0.3s'
    }),
    btnPrimario: {
      padding: '10px 20px',
      background: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      fontWeight: 'bold',
      boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)'
    },
    tabela: {
      width: '100%',
      backgroundColor: 'white',
      borderRadius: '8px',
      overflow: 'hidden',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
    },
    th: {
      padding: '12px',
      textAlign: 'left',
      backgroundColor: '#f8f9fa',
      fontWeight: 'bold',
      borderBottom: '2px solid #dee2e6'
    },
    td: {
      padding: '12px',
      borderBottom: '1px solid #dee2e6'
    },
    modal: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    },
    modalConteudo: {
      backgroundColor: 'white',
      padding: '30px',
      borderRadius: '8px',
      maxWidth: '600px',
      width: '90%',
      maxHeight: '90vh',
      overflow: 'auto'
    },
    input: {
      width: '100%',
      padding: '8px',
      marginTop: '5px',
      marginBottom: '15px',
      border: '1px solid #dee2e6',
      borderRadius: '4px'
    },
    btnSecundario: {
      padding: '10px 20px',
      background: '#6c757d',
      color: 'white',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      marginLeft: '10px'
    },
    btnPerigo: {
      padding: '5px 10px',
      background: '#dc3545',
      color: 'white',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '12px'
    },
    btnEditar: {
      padding: '5px 10px',
      background: '#ffc107',
      color: '#000',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      marginRight: '5px',
      fontSize: '12px'
    }
  };

  return (
    <div style={estilos.container}>
      <h3>📦 Gerenciamento de Estoque</h3>
      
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

      <div style={estilos.abas}>
        <button onClick={() => setAbaAtiva('categorias')} style={estilos.abaBtn(abaAtiva === 'categorias')}>
          📂 Categorias
        </button>
        <button onClick={() => setAbaAtiva('marcas')} style={estilos.abaBtn(abaAtiva === 'marcas')}>
          🏷️ Marcas
        </button>
        <button onClick={() => setAbaAtiva('campos')} style={estilos.abaBtn(abaAtiva === 'campos')}>
          ⚙️ Campos Personalizados
        </button>
      </div>

      {abaAtiva === 'categorias' && (
        <div>
          <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4>Categorias de Produtos</h4>
            <button onClick={() => abrirModalCategoria()} style={estilos.btnPrimario}>
              + Nova Categoria
            </button>
          </div>

          <table style={estilos.tabela}>
            <thead>
              <tr>
                <th style={estilos.th}>Nome</th>
                <th style={estilos.th}>Descrição</th>
                <th style={estilos.th}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {categorias.map(cat => (
                <tr key={cat.id}>
                  <td style={estilos.td}>{cat.nome}</td>
                  <td style={estilos.td}>{cat.descricao || '-'}</td>
                  <td style={estilos.td}>
                    <button onClick={() => abrirModalCategoria(cat)} style={estilos.btnEditar}>Editar</button>
                    <button onClick={() => excluirCategoria(cat.id)} style={estilos.btnPerigo}>Excluir</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {abaAtiva === 'marcas' && (
        <div>
          <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4>Marcas de Produtos</h4>
            <button onClick={() => abrirModalMarca()} style={estilos.btnPrimario}>
              + Nova Marca
            </button>
          </div>

          <table style={estilos.tabela}>
            <thead>
              <tr>
                <th style={estilos.th}>Nome</th>
                <th style={estilos.th}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {marcas.map(marca => (
                <tr key={marca.id}>
                  <td style={estilos.td}>{marca.nome}</td>
                  <td style={estilos.td}>
                    <button onClick={() => abrirModalMarca(marca)} style={estilos.btnEditar}>Editar</button>
                    <button onClick={() => excluirMarca(marca.id)} style={estilos.btnPerigo}>Excluir</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {abaAtiva === 'campos' && (
        <div>
          <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4>Campos Personalizados</h4>
            <button onClick={() => abrirModalCampo()} style={estilos.btnPrimario}>
              + Novo Campo
            </button>
          </div>

          <table style={estilos.tabela}>
            <thead>
              <tr>
                <th style={estilos.th}>Nome</th>
                <th style={estilos.th}>Tipo</th>
                <th style={estilos.th}>Obrigatório</th>
                <th style={estilos.th}>Ordem</th>
                <th style={estilos.th}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {camposPersonalizados.sort((a, b) => a.ordem - b.ordem).map(campo => (
                <tr key={campo.id}>
                  <td style={estilos.td}>{campo.nome}</td>
                  <td style={estilos.td}>{campo.tipo}</td>
                  <td style={estilos.td}>{campo.obrigatorio ? 'Sim' : 'Não'}</td>
                  <td style={estilos.td}>{campo.ordem}</td>
                  <td style={estilos.td}>
                    <button onClick={() => abrirModalCampo(campo)} style={estilos.btnEditar}>Editar</button>
                    <button onClick={() => excluirCampoPersonalizado(campo.id)} style={estilos.btnPerigo}>Excluir</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalCategoria && (
        <div style={estilos.modal} onClick={() => setModalCategoria(false)}>
          <div style={estilos.modalConteudo} onClick={(e) => e.stopPropagation()}>
            <h3>{categoriaEditando ? 'Editar Categoria' : 'Nova Categoria'}</h3>
            
            <label>Nome *</label>
            <input
              type="text"
              value={novaCategoria.nome}
              onChange={(e) => setNovaCategoria({ ...novaCategoria, nome: e.target.value })}
              style={estilos.input}
              placeholder="Ex: Smartphones"
            />

            <label>Descrição</label>
            <textarea
              value={novaCategoria.descricao}
              onChange={(e) => setNovaCategoria({ ...novaCategoria, descricao: e.target.value })}
              style={{ ...estilos.input, minHeight: '80px' }}
              placeholder="Descrição opcional"
            />

            <div style={{ marginTop: '20px' }}>
              <button onClick={salvarCategoria} style={estilos.btnPrimario}>Salvar</button>
              <button onClick={() => setModalCategoria(false)} style={estilos.btnSecundario}>Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {modalMarca && (
        <div style={estilos.modal} onClick={() => setModalMarca(false)}>
          <div style={estilos.modalConteudo} onClick={(e) => e.stopPropagation()}>
            <h3>{marcaEditando ? 'Editar Marca' : 'Nova Marca'}</h3>
            
            <label>Nome *</label>
            <input
              type="text"
              value={novaMarca.nome}
              onChange={(e) => setNovaMarca({ ...novaMarca, nome: e.target.value })}
              style={estilos.input}
              placeholder="Ex: Samsung"
            />

            <div style={{ marginTop: '20px' }}>
              <button onClick={salvarMarca} style={estilos.btnPrimario}>Salvar</button>
              <button onClick={() => setModalMarca(false)} style={estilos.btnSecundario}>Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {modalCampo && (
        <div style={estilos.modal} onClick={() => setModalCampo(false)}>
          <div style={estilos.modalConteudo} onClick={(e) => e.stopPropagation()}>
            <h3>{campoEditando ? 'Editar Campo' : 'Novo Campo Personalizado'}</h3>
            
            <label>Nome do Campo *</label>
            <input
              type="text"
              value={novoCampo.nome}
              onChange={(e) => setNovoCampo({ ...novoCampo, nome: e.target.value })}
              style={estilos.input}
              placeholder="Ex: Processador"
            />

            <label>Tipo de Campo *</label>
            <select
              value={novoCampo.tipo}
              onChange={(e) => setNovoCampo({ ...novoCampo, tipo: e.target.value })}
              style={estilos.input}
            >
              <option value="texto">Texto</option>
              <option value="numero">Número</option>
              <option value="lista">Lista de Opções</option>
              <option value="data">Data</option>
              <option value="sim_nao">Sim/Não</option>
            </select>

            {novoCampo.tipo === 'lista' && (
              <div>
                <label>Opções da Lista</label>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                  <input
                    type="text"
                    value={novaOpcao}
                    onChange={(e) => setNovaOpcao(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), adicionarOpcao())}
                    style={{ ...estilos.input, marginBottom: 0 }}
                    placeholder="Digite uma opção e pressione Enter"
                  />
                  <button onClick={adicionarOpcao} style={estilos.btnPrimario}>Adicionar</button>
                </div>
                <div>
                  {novoCampo.opcoes.map((opcao, index) => (
                    <div key={index} style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      padding: '5px 10px',
                      backgroundColor: '#f8f9fa',
                      marginBottom: '5px',
                      borderRadius: '4px'
                    }}>
                      <span>{opcao}</span>
                      <button onClick={() => removerOpcao(index)} style={{ ...estilos.btnPerigo, padding: '2px 8px' }}>
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
              <input
                type="checkbox"
                checked={novoCampo.obrigatorio}
                onChange={(e) => setNovoCampo({ ...novoCampo, obrigatorio: e.target.checked })}
              />
              <label style={{ margin: 0 }}>Campo obrigatório</label>
            </div>

            <label>Ordem de Exibição</label>
            <input
              type="number"
              value={novoCampo.ordem}
              onChange={(e) => setNovoCampo({ ...novoCampo, ordem: parseInt(e.target.value) })}
              style={estilos.input}
              min="0"
            />

            <div style={{ marginTop: '20px' }}>
              <button onClick={salvarCampoPersonalizado} style={estilos.btnPrimario}>Salvar</button>
              <button onClick={() => setModalCampo(false)} style={estilos.btnSecundario}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

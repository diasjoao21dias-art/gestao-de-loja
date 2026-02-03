import { useState, useEffect } from 'react';
import { formatCurrency } from '../utils/formatters';

function Modal({ aberto, titulo, onFechar, children }) {
  if (!aberto) return null;
  
  return (
    <div style={{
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
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        padding: '24px',
        minWidth: '400px',
        maxWidth: '90vw',
        maxHeight: '90vh',
        overflow: 'auto'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ margin: 0 }}>{titulo}</h3>
          <button onClick={onFechar} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function AlertModal({ aberto, titulo, mensagem, onFechar }) {
  return (
    <Modal aberto={aberto} titulo={titulo} onFechar={onFechar}>
      <p>{mensagem}</p>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
        <button onClick={onFechar} style={{ padding: '8px 16px', backgroundColor: '#1976D2', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          OK
        </button>
      </div>
    </Modal>
  );
}

function ConfirmModal({ aberto, titulo, mensagem, onConfirmar, onCancelar }) {
  return (
    <Modal aberto={aberto} titulo={titulo} onFechar={onCancelar}>
      <p>{mensagem}</p>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
        <button onClick={onCancelar} style={{ padding: '8px 16px', backgroundColor: '#ccc', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Cancelar
        </button>
        <button onClick={onConfirmar} style={{ padding: '8px 16px', backgroundColor: '#d32f2f', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Confirmar
        </button>
      </div>
    </Modal>
  );
}

export default function Etiquetas({ apiUrl, token }) {
  const [abaAtiva, setAbaAtiva] = useState('gerar');
  const [modelos, setModelos] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [camposPersonalizados, setCamposPersonalizados] = useState([]);
  
  const [produtosSelecionados, setProdutosSelecionados] = useState([]);
  const [modeloSelecionado, setModeloSelecionado] = useState(null);
  const [configuracao, setConfiguracao] = useState({
    colunas: 3,
    linhas: 8
  });
  
  const [modeloEmEdicao, setModeloEmEdicao] = useState(null);
  const [carregando, setCarregando] = useState(false);
  
  const [filtros, setFiltros] = useState({
    categoria: '',
    marca: '',
    busca: ''
  });
  
  const [alert, setAlert] = useState({ aberto: false, titulo: '', mensagem: '' });
  const [confirm, setConfirm] = useState({ aberto: false, titulo: '', mensagem: '', callback: null });

  useEffect(() => {
    fetchModelos();
    fetchProdutos();
    fetchCategorias();
    fetchMarcas();
    fetchCamposPersonalizados();
  }, []);

  const fetchModelos = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/modelos-etiquetas`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setModelos(data);
        const padrao = data.find(m => m.padrao);
        if (padrao) setModeloSelecionado(padrao.id);
      }
    } catch (error) {
      console.error('Erro ao buscar modelos:', error);
    }
  };

  const fetchProdutos = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/produtos`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setProdutos(data.filter(p => p.ativo));
      }
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
    }
  };

  const fetchCategorias = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/categorias`, {
        headers: { Authorization: `Bearer ${token}` }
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
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setMarcas(data);
      }
    } catch (error) {
      console.error('Erro ao buscar marcas:', error);
    }
  };

  const fetchCamposPersonalizados = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/campos-personalizados`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCamposPersonalizados(data);
      }
    } catch (error) {
      console.error('Erro ao buscar campos personalizados:', error);
    }
  };

  const salvarModelo = async (modelo) => {
    try {
      setCarregando(true);
      const metodo = modelo.id ? 'PUT' : 'POST';
      const url = modelo.id 
        ? `${apiUrl}/api/modelos-etiquetas/${modelo.id}`
        : `${apiUrl}/api/modelos-etiquetas`;
      
      const response = await fetch(url, {
        method: metodo,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(modelo)
      });
      
      if (response.ok) {
        setAlert({ 
          aberto: true, 
          titulo: 'Sucesso', 
          mensagem: modelo.id ? 'Modelo atualizado com sucesso!' : 'Modelo criado com sucesso!' 
        });
        setModeloEmEdicao(null);
        fetchModelos();
      } else {
        setAlert({ aberto: true, titulo: 'Erro', mensagem: 'Erro ao salvar modelo' });
      }
    } catch (error) {
      console.error('Erro ao salvar modelo:', error);
      setAlert({ aberto: true, titulo: 'Erro', mensagem: 'Erro ao salvar modelo' });
    } finally {
      setCarregando(false);
    }
  };

  const excluirModelo = async (id) => {
    setConfirm({
      aberto: true,
      titulo: 'Confirmar Exclusão',
      mensagem: 'Deseja realmente excluir este modelo?',
      callback: () => confirmarExclusaoModelo(id)
    });
  };
  
  const confirmarExclusaoModelo = async (id) => {
    setConfirm({ aberto: false, titulo: '', mensagem: '', callback: null });
    
    try {
      const response = await fetch(`${apiUrl}/api/modelos-etiquetas/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.ok) {
        setAlert({ aberto: true, titulo: 'Sucesso', mensagem: 'Modelo excluído com sucesso!' });
        fetchModelos();
      }
    } catch (error) {
      console.error('Erro ao excluir modelo:', error);
      setAlert({ aberto: true, titulo: 'Erro', mensagem: 'Erro ao excluir modelo' });
    }
  };

  const gerarEtiquetas = async () => {
    if (produtosSelecionados.length === 0) {
      setAlert({ aberto: true, titulo: 'Aviso', mensagem: 'Selecione pelo menos um produto' });
      return;
    }
    
    if (!modeloSelecionado) {
      setAlert({ aberto: true, titulo: 'Aviso', mensagem: 'Selecione um modelo de etiqueta' });
      return;
    }
    
    try {
      setCarregando(true);
      const response = await fetch(`${apiUrl}/api/etiquetas/gerar-html`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          produtosIds: produtosSelecionados,
          modeloId: modeloSelecionado,
          colunas: configuracao.colunas,
          linhas: configuracao.linhas
        })
      });
      
      if (response.ok) {
        const html = await response.text();
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(html);
          printWindow.document.close();
        } else {
          setAlert({ aberto: true, titulo: 'Aviso', mensagem: 'Por favor, permita pop-ups para visualizar as etiquetas' });
        }
      } else {
        setAlert({ aberto: true, titulo: 'Erro', mensagem: 'Erro ao gerar etiquetas' });
      }
    } catch (error) {
      console.error('Erro ao gerar etiquetas:', error);
      setAlert({ aberto: true, titulo: 'Erro', mensagem: 'Erro ao gerar etiquetas' });
    } finally {
      setCarregando(false);
    }
  };

  const toggleProduto = (id) => {
    setProdutosSelecionados(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    );
  };

  const selecionarTodos = () => {
    const filtrados = produtosFiltrados();
    const todosSelecionados = filtrados.every(p => produtosSelecionados.includes(p.id));
    
    if (todosSelecionados) {
      setProdutosSelecionados(prev => prev.filter(id => !filtrados.find(p => p.id === id)));
    } else {
      const novosIds = filtrados.map(p => p.id).filter(id => !produtosSelecionados.includes(id));
      setProdutosSelecionados(prev => [...prev, ...novosIds]);
    }
  };

  const produtosFiltrados = () => {
    return produtos.filter(p => {
      if (filtros.categoria && p.categoriaId !== parseInt(filtros.categoria)) return false;
      if (filtros.marca && p.marcaId !== parseInt(filtros.marca)) return false;
      if (filtros.busca) {
        const busca = filtros.busca.toLowerCase();
        return (
          p.nome?.toLowerCase().includes(busca) ||
          p.modelo?.toLowerCase().includes(busca) ||
          p.imei?.toLowerCase().includes(busca)
        );
      }
      return true;
    });
  };

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '30px', gap: '15px' }}>
        <div style={{ fontSize: '32px' }}>🏷️</div>
        <div>
          <h2 style={{ margin: 0, color: '#333' }}>Geração de Etiquetas Personalizadas</h2>
          <p style={{ margin: '5px 0 0 0', color: '#2c3e50', fontWeight: '600' }}>Crie e imprima etiquetas profissionais para seus produtos</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', borderBottom: '2px solid #e0e0e0' }}>
        <button
          onClick={() => setAbaAtiva('gerar')}
          style={{
            padding: '12px 24px',
            border: 'none',
            background: abaAtiva === 'gerar' ? '#007bff' : 'transparent',
            color: abaAtiva === 'gerar' ? 'white' : '#666',
            cursor: 'pointer',
            fontWeight: 'bold',
            borderRadius: '8px 8px 0 0',
            transition: 'all 0.3s'
          }}
        >
          🖨️ Gerar Etiquetas
        </button>
        <button
          onClick={() => setAbaAtiva('modelos')}
          style={{
            padding: '12px 24px',
            border: 'none',
            background: abaAtiva === 'modelos' ? '#007bff' : 'transparent',
            color: abaAtiva === 'modelos' ? 'white' : '#666',
            cursor: 'pointer',
            fontWeight: 'bold',
            borderRadius: '8px 8px 0 0',
            transition: 'all 0.3s'
          }}
        >
          📐 Modelos de Etiquetas
        </button>
      </div>

      {abaAtiva === 'gerar' && (
        <AbaGerarEtiquetas
          produtos={produtosFiltrados()}
          modelos={modelos}
          categorias={categorias}
          marcas={marcas}
          produtosSelecionados={produtosSelecionados}
          modeloSelecionado={modeloSelecionado}
          configuracao={configuracao}
          filtros={filtros}
          setFiltros={setFiltros}
          toggleProduto={toggleProduto}
          selecionarTodos={selecionarTodos}
          setModeloSelecionado={setModeloSelecionado}
          setConfiguracao={setConfiguracao}
          gerarEtiquetas={gerarEtiquetas}
          carregando={carregando}
        />
      )}

      {abaAtiva === 'modelos' && (
        <AbaModelos
          modelos={modelos}
          modeloEmEdicao={modeloEmEdicao}
          setModeloEmEdicao={setModeloEmEdicao}
          salvarModelo={salvarModelo}
          excluirModelo={excluirModelo}
          carregando={carregando}
          camposPersonalizados={camposPersonalizados}
        />
      )}
      
      <AlertModal
        aberto={alert.aberto}
        titulo={alert.titulo}
        mensagem={alert.mensagem}
        onFechar={() => setAlert({ aberto: false, titulo: '', mensagem: '' })}
      />
      
      <ConfirmModal
        aberto={confirm.aberto}
        titulo={confirm.titulo}
        mensagem={confirm.mensagem}
        onConfirmar={() => {
          confirm.callback?.();
          setConfirm({ aberto: false, titulo: '', mensagem: '', callback: null });
        }}
        onCancelar={() => setConfirm({ aberto: false, titulo: '', mensagem: '', callback: null })}
      />
    </div>
  );
}

function AbaGerarEtiquetas({
  produtos,
  modelos,
  categorias,
  marcas,
  produtosSelecionados,
  modeloSelecionado,
  configuracao,
  filtros,
  setFiltros,
  toggleProduto,
  selecionarTodos,
  setModeloSelecionado,
  setConfiguracao,
  gerarEtiquetas,
  carregando
}) {
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px', marginBottom: '25px' }}>
        <div className="card" style={{ padding: '20px' }}>
          <label style={{ fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>
            📐 Modelo de Etiqueta
          </label>
          <select
            value={modeloSelecionado || ''}
            onChange={(e) => setModeloSelecionado(parseInt(e.target.value))}
            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }}
          >
            <option value="">Selecione um modelo</option>
            {modelos.map(m => (
              <option key={m.id} value={m.id}>
                {m.nome} {m.padrao && '⭐ (Padrão)'}
              </option>
            ))}
          </select>
        </div>

        <div className="card" style={{ padding: '20px' }}>
          <label style={{ fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>
            📏 Colunas por Página
          </label>
          <input
            type="number"
            min="1"
            max="10"
            value={configuracao.colunas}
            onChange={(e) => setConfiguracao({ ...configuracao, colunas: parseInt(e.target.value) })}
            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }}
          />
        </div>

        <div className="card" style={{ padding: '20px' }}>
          <label style={{ fontWeight: 'bold', marginBottom: '8px', display: 'block' }}>
            📏 Linhas por Página
          </label>
          <input
            type="number"
            min="1"
            max="20"
            value={configuracao.linhas}
            onChange={(e) => setConfiguracao({ ...configuracao, linhas: parseInt(e.target.value) })}
            style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd' }}
          />
        </div>

        <div className="card" style={{ padding: '20px', backgroundColor: '#e8f5e9' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#2e7d32' }}>
            {produtosSelecionados.length}
          </div>
          <div style={{ color: '#2c3e50', fontWeight: '600', marginTop: '5px' }}>Produtos Selecionados</div>
        </div>
      </div>

      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="🔍 Buscar por nome, modelo ou IMEI..."
          value={filtros.busca}
          onChange={(e) => setFiltros({ ...filtros, busca: e.target.value })}
          style={{
            flex: 1,
            minWidth: '250px',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid #ddd',
            fontSize: '14px'
          }}
        />
        
        <select
          value={filtros.categoria}
          onChange={(e) => setFiltros({ ...filtros, categoria: e.target.value })}
          style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }}
        >
          <option value="">Todas as Categorias</option>
          {categorias.map(c => (
            <option key={c.id} value={c.id}>{c.nome}</option>
          ))}
        </select>

        <select
          value={filtros.marca}
          onChange={(e) => setFiltros({ ...filtros, marca: e.target.value })}
          style={{ padding: '12px', borderRadius: '8px', border: '1px solid #ddd' }}
        >
          <option value="">Todas as Marcas</option>
          {marcas.map(m => (
            <option key={m.id} value={m.id}>{m.nome}</option>
          ))}
        </select>

        <button
          onClick={selecionarTodos}
          className="btn btn-secondary"
        >
          {produtos.every(p => produtosSelecionados.includes(p.id)) ? '☑️ Desmarcar Todos' : '☐ Selecionar Todos'}
        </button>
      </div>

      <div style={{ marginBottom: '25px' }}>
        {produtos.length === 0 ? (
          <div className="card" style={{ padding: '40px', textAlign: 'center', color: '#34495e', fontWeight: '600' }}>
            <div style={{ fontSize: '48px', marginBottom: '15px' }}>📦</div>
            <p>Nenhum produto encontrado</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '15px' }}>
            {produtos.map(produto => (
              <div
                key={produto.id}
                onClick={() => toggleProduto(produto.id)}
                className="card"
                style={{
                  padding: '15px',
                  cursor: 'pointer',
                  border: produtosSelecionados.includes(produto.id) ? '2px solid #2563EB' : '1px solid #ddd',
                  background: produtosSelecionados.includes(produto.id) ? 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)' : 'white',
                  transition: 'all 0.2s',
                  boxShadow: produtosSelecionados.includes(produto.id) ? '0 2px 8px rgba(37, 99, 235, 0.2)' : 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'start', gap: '10px' }}>
                  <input
                    type="checkbox"
                    checked={produtosSelecionados.includes(produto.id)}
                    onChange={() => {}}
                    style={{ marginTop: '3px', width: '18px', height: '18px' }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 'bold', marginBottom: '5px', color: '#333' }}>
                      {produto.nome}
                    </div>
                    {produto.modelo && (
                      <div style={{ fontSize: '13px', color: '#2c3e50', fontWeight: '600', marginBottom: '3px' }}>
                        Modelo: {produto.modelo}
                      </div>
                    )}
                    {produto.imei && (
                      <div style={{ fontSize: '14px', color: '#34495e', fontWeight: '600' }}>
                        IMEI: {produto.imei}
                      </div>
                    )}
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#2e7d32', marginTop: '8px' }}>
                      {formatCurrency(parseFloat(produto.preco || 0))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '15px' }}>
        <button
          onClick={gerarEtiquetas}
          disabled={carregando || produtosSelecionados.length === 0}
          className="btn btn-primary"
          style={{
            padding: '15px 40px',
            fontSize: '16px',
            fontWeight: 'bold',
            opacity: carregando || produtosSelecionados.length === 0 ? 0.6 : 1
          }}
        >
          {carregando ? '⏳ Gerando...' : '🖨️ Gerar Etiquetas PDF'}
        </button>
      </div>
    </div>
  );
}

function AbaModelos({
  modelos,
  modeloEmEdicao,
  setModeloEmEdicao,
  salvarModelo,
  excluirModelo,
  carregando,
  camposPersonalizados
}) {
  const novoModelo = () => {
    setModeloEmEdicao({
      nome: '',
      descricao: '',
      largura: 80,
      altura: 40,
      margens: { top: 3, right: 3, bottom: 3, left: 3 },
      campos: [
        { campo: 'nome', label: 'Nome do Produto', tamanhoFonte: 12, alinhamento: 'center', negrito: true, tipo: 'texto' },
        { campo: 'preco', label: 'Preço', tamanhoFonte: 14, alinhamento: 'center', negrito: true, tipo: 'preco' }
      ],
      incluirCodigoBarras: true,
      incluirQRCode: false,
      padrao: false
    });
  };
  
  const editarModelo = (modeloOriginal) => {
    const modeloParaEditar = {
      ...modeloOriginal,
      margens: modeloOriginal.margens || { top: 3, right: 3, bottom: 3, left: 3 },
      campos: (modeloOriginal.campos || []).map((campo) => {
        const campoEditavel = {
          campo: campo.campo || 'nome',
          label: campo.label || 'Nome',
          tamanhoFonte: campo.tamanhoFonte || 10,
          alinhamento: campo.alinhamento || 'center',
          negrito: campo.negrito !== undefined ? campo.negrito : false,
          tipo: campo.tipo || 'texto'
        };
        
        if (campo.x !== undefined && campo.y !== undefined) {
          campoEditavel.x = campo.x;
          campoEditavel.y = campo.y;
        }
        
        return campoEditavel;
      }),
      incluirCodigoBarras: modeloOriginal.incluirCodigoBarras !== undefined ? modeloOriginal.incluirCodigoBarras : true,
      incluirQRCode: modeloOriginal.incluirQRCode !== undefined ? modeloOriginal.incluirQRCode : false,
      padrao: modeloOriginal.padrao !== undefined ? modeloOriginal.padrao : false
    };
    setModeloEmEdicao(modeloParaEditar);
  };

  if (modeloEmEdicao) {
    return <FormularioModelo modelo={modeloEmEdicao} setModelo={setModeloEmEdicao} salvar={salvarModelo} cancelar={() => setModeloEmEdicao(null)} carregando={carregando} camposPersonalizados={camposPersonalizados} />;
  }

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <button onClick={novoModelo} className="btn btn-primary">
          ➕ Novo Modelo de Etiqueta
        </button>
      </div>

      {modelos.length === 0 ? (
        <div className="card" style={{ padding: '40px', textAlign: 'center', color: '#34495e', fontWeight: '600' }}>
          <div style={{ fontSize: '48px', marginBottom: '15px' }}>📐</div>
          <p>Nenhum modelo criado ainda</p>
          <button onClick={novoModelo} className="btn btn-primary" style={{ marginTop: '15px' }}>
            Criar Primeiro Modelo
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
          {modelos.map(modelo => (
            <div key={modelo.id} className="card" style={{ padding: '20px', position: 'relative' }}>
              {modelo.padrao && (
                <div style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  background: '#ffc107',
                  color: 'white',
                  padding: '4px 12px',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: 'bold'
                }}>
                  ⭐ PADRÃO
                </div>
              )}
              
              <h3 style={{ marginTop: 0, color: '#333' }}>{modelo.nome}</h3>
              {modelo.descricao && (
                <p style={{ color: '#2c3e50', fontWeight: '600', fontSize: '14px', marginBottom: '15px' }}>{modelo.descricao}</p>
              )}
              
              <div style={{ marginBottom: '15px', fontSize: '14px', color: '#2c3e50', fontWeight: '600' }}>
                <div>📏 Dimensões: {modelo.largura}mm x {modelo.altura}mm</div>
                <div style={{ marginTop: '5px' }}>
                  {modelo.incluirCodigoBarras && '✓ Código de Barras  '}
                  {modelo.incluirQRCode && '✓ QR Code'}
                </div>
                <div style={{ marginTop: '5px' }}>
                  📋 {modelo.campos?.length || 0} campos personalizados
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => editarModelo(modelo)}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  ✏️ Editar
                </button>
                <button
                  onClick={() => excluirModelo(modelo.id)}
                  className="btn btn-danger"
                  style={{ flex: 1 }}
                >
                  🗑️ Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function FormularioModelo({ modelo, setModelo, salvar, cancelar, carregando, camposPersonalizados = [] }) {
  const [campoSelecionado, setCampoSelecionado] = useState(null);
  const [arrastando, setArrastando] = useState(null);
  const [elementoSelecionado, setElementoSelecionado] = useState(null);
  
  const camposPadrao = [
    { value: 'nome', label: 'Nome do Produto', tipo: 'texto' },
    { value: 'preco', label: 'Preço', tipo: 'preco' },
    { value: 'modelo', label: 'Modelo', tipo: 'texto' },
    { value: 'marca', label: 'Marca', tipo: 'texto' },
    { value: 'cor', label: 'Cor', tipo: 'texto' },
    { value: 'armazenamento', label: 'Armazenamento', tipo: 'texto' },
    { value: 'imei', label: 'IMEI', tipo: 'texto' },
    { value: 'id', label: 'Código/ID', tipo: 'numero' }
  ];
  
  const camposCustomizados = camposPersonalizados.map(campo => ({
    value: campo.nome,
    label: `${campo.nome} (Customizado)`,
    tipo: campo.tipo === 'numero' ? 'numero' : 'texto'
  }));
  
  const camposDisponiveis = [...camposPadrao, ...camposCustomizados];

  const adicionarCampo = () => {
    const novosCampos = [...(modelo.campos || []), {
      campo: 'nome',
      label: 'Nome do Produto',
      tamanhoFonte: 10,
      alinhamento: 'center',
      negrito: false,
      tipo: 'texto',
      x: 5,
      y: 5
    }];
    setModelo({ ...modelo, campos: novosCampos });
  };

  const removerCampo = (index) => {
    const novosCampos = modelo.campos.filter((_, i) => i !== index);
    setModelo({ ...modelo, campos: novosCampos });
    if (campoSelecionado === index) {
      setCampoSelecionado(null);
    }
  };

  const atualizarCampo = (index, campo, valor) => {
    const novosCampos = [...modelo.campos];
    novosCampos[index] = { ...novosCampos[index], [campo]: valor };
    setModelo({ ...modelo, campos: novosCampos });
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (arrastando) {
        const deltaX = (e.clientX - arrastando.startX) / 3;
        const deltaY = (e.clientY - arrastando.startY) / 3;
        
        if (arrastando.tipo === 'campo') {
          const novoX = Math.max(0, Math.min(modelo.largura - 10, arrastando.inicialX + deltaX));
          const novoY = Math.max(0, Math.min(modelo.altura - 5, arrastando.inicialY + deltaY));
          
          // Atualizar diretamente o modelo para evitar problemas de referência
          setModelo(modeloAtual => {
            const novosCampos = [...modeloAtual.campos];
            novosCampos[arrastando.index] = {
              ...novosCampos[arrastando.index],
              x: parseFloat(novoX.toFixed(1)),
              y: parseFloat(novoY.toFixed(1))
            };
            return { ...modeloAtual, campos: novosCampos };
          });
        } else if (arrastando.tipo === 'qrcode') {
          const novoX = Math.max(0, Math.min(modelo.largura - 15, arrastando.inicialX + deltaX));
          const novoY = Math.max(0, Math.min(modelo.altura - 15, arrastando.inicialY + deltaY));
          
          setModelo(modeloAtual => ({ 
            ...modeloAtual, 
            qrCodePosicao: { 
              x: parseFloat(novoX.toFixed(1)), 
              y: parseFloat(novoY.toFixed(1)) 
            } 
          }));
        } else if (arrastando.tipo === 'barcode') {
          const novoX = Math.max(0, Math.min(modelo.largura - 20, arrastando.inicialX + deltaX));
          const novoY = Math.max(0, Math.min(modelo.altura - 10, arrastando.inicialY + deltaY));
          
          setModelo(modeloAtual => ({ 
            ...modeloAtual, 
            barcodePosicao: { 
              x: parseFloat(novoX.toFixed(1)), 
              y: parseFloat(novoY.toFixed(1)) 
            } 
          }));
        }
      }
    };

    const handleMouseUp = () => {
      if (arrastando) {
        setArrastando(null);
      }
    };

    if (arrastando) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [arrastando, modelo.largura, modelo.altura]);

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <button onClick={cancelar} className="btn btn-secondary">
          ← Voltar para Modelos
        </button>
      </div>

      <div className="card" style={{ padding: '25px', maxWidth: '800px', margin: '0 auto' }}>
        <h3 style={{ marginTop: 0 }}>
          {modelo.id ? 'Editar Modelo de Etiqueta' : 'Novo Modelo de Etiqueta'}
        </h3>

        <div className="form-group">
          <label>Nome do Modelo *</label>
          <input
            type="text"
            value={modelo.nome}
            onChange={(e) => setModelo({ ...modelo, nome: e.target.value })}
            placeholder="Ex: Etiqueta Padrão de Produtos"
          />
        </div>

        <div className="form-group">
          <label>Descrição</label>
          <textarea
            value={modelo.descricao || ''}
            onChange={(e) => setModelo({ ...modelo, descricao: e.target.value })}
            placeholder="Descrição opcional do modelo"
            rows={3}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          <div className="form-group">
            <label>Largura (mm) *</label>
            <input
              type="number"
              step="0.1"
              value={modelo.largura}
              onChange={(e) => setModelo({ ...modelo, largura: parseFloat(e.target.value) })}
            />
          </div>

          <div className="form-group">
            <label>Altura (mm) *</label>
            <input
              type="number"
              step="0.1"
              value={modelo.altura}
              onChange={(e) => setModelo({ ...modelo, altura: parseFloat(e.target.value) })}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '15px' }}>
          <div className="form-group">
            <label>Margem Superior</label>
            <input
              type="number"
              step="0.1"
              value={modelo.margens.top}
              onChange={(e) => setModelo({ ...modelo, margens: { ...modelo.margens, top: parseFloat(e.target.value) } })}
            />
          </div>

          <div className="form-group">
            <label>Margem Direita</label>
            <input
              type="number"
              step="0.1"
              value={modelo.margens.right}
              onChange={(e) => setModelo({ ...modelo, margens: { ...modelo.margens, right: parseFloat(e.target.value) } })}
            />
          </div>

          <div className="form-group">
            <label>Margem Inferior</label>
            <input
              type="number"
              step="0.1"
              value={modelo.margens.bottom}
              onChange={(e) => setModelo({ ...modelo, margens: { ...modelo.margens, bottom: parseFloat(e.target.value) } })}
            />
          </div>

          <div className="form-group">
            <label>Margem Esquerda</label>
            <input
              type="number"
              step="0.1"
              value={modelo.margens.left}
              onChange={(e) => setModelo({ ...modelo, margens: { ...modelo.margens, left: parseFloat(e.target.value) } })}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px', marginTop: '15px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={modelo.incluirCodigoBarras}
              onChange={(e) => setModelo({ ...modelo, incluirCodigoBarras: e.target.checked })}
            />
            Incluir Código de Barras
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={modelo.incluirQRCode}
              onChange={(e) => setModelo({ ...modelo, incluirQRCode: e.target.checked })}
            />
            Incluir QR Code
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={modelo.padrao}
              onChange={(e) => setModelo({ ...modelo, padrao: e.target.checked })}
            />
            Definir como Padrão
          </label>
        </div>

        <hr style={{ margin: '25px 0', border: 'none', borderTop: '2px solid #e0e0e0' }} />

        <div style={{ marginBottom: '20px' }}>
          <h4 style={{ margin: '0 0 15px 0' }}>🎨 Editor Visual de Posicionamento</h4>
          <p style={{ fontSize: '14px', color: '#666', marginBottom: '15px' }}>
            Arraste os elementos para posicioná-los na etiqueta ou use os controles numéricos para ajuste fino.
          </p>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: '400px 1fr', 
            gap: '20px',
            minHeight: '300px'
          }}>
            <div style={{ 
              position: 'relative',
              border: '2px solid #ddd',
              borderRadius: '8px',
              background: '#f9f9f9',
              padding: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <div style={{ 
                width: `${modelo.largura * 3}px`,
                height: `${modelo.altura * 3}px`,
                border: '2px solid #333',
                background: 'white',
                position: 'relative',
                boxShadow: '0 4px 8px rgba(0,0,0,0.1)',
                overflow: 'hidden'
              }}>
                {modelo.incluirQRCode && (
                  <div 
                    onClick={() => {
                      setCampoSelecionado(null);
                      setElementoSelecionado('qrcode');
                    }}
                    onMouseDown={(e) => {
                      const posX = modelo.qrCodePosicao?.x !== undefined ? modelo.qrCodePosicao.x : modelo.largura - 18;
                      const posY = modelo.qrCodePosicao?.y !== undefined ? modelo.qrCodePosicao.y : 5;
                      if (modelo.qrCodePosicao?.x === undefined) {
                        setModelo({ ...modelo, qrCodePosicao: { x: posX, y: posY } });
                      }
                      setArrastando({ tipo: 'qrcode', startX: e.clientX, startY: e.clientY, inicialX: posX, inicialY: posY });
                    }}
                    style={{
                      position: 'absolute',
                      top: `${(modelo.qrCodePosicao?.y !== undefined ? modelo.qrCodePosicao.y : 5) * 3}px`,
                      left: `${(modelo.qrCodePosicao?.x !== undefined ? modelo.qrCodePosicao.x : modelo.largura - 18) * 3}px`,
                      width: `${(modelo.qrCodeTamanho?.largura !== undefined ? modelo.qrCodeTamanho.largura : 13) * 3}px`,
                      height: `${(modelo.qrCodeTamanho?.altura !== undefined ? modelo.qrCodeTamanho.altura : 13) * 3}px`,
                      border: elementoSelecionado === 'qrcode' ? '2px solid #007bff' : '2px dashed #007bff',
                      background: elementoSelecionado === 'qrcode' ? 'rgba(0,123,255,0.3)' : 'rgba(0,123,255,0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '10px',
                      color: '#007bff',
                      fontWeight: 'bold',
                      cursor: 'move',
                      userSelect: 'none',
                      boxShadow: elementoSelecionado === 'qrcode' ? '0 0 8px rgba(0,123,255,0.6)' : 'none',
                      transition: 'all 0.2s'
                    }}
                    title="Arraste para posicionar o QR Code"
                  >
                    QR
                  </div>
                )}
                
                {modelo.incluirCodigoBarras && (
                  <div 
                    onClick={() => {
                      setCampoSelecionado(null);
                      setElementoSelecionado('barcode');
                    }}
                    onMouseDown={(e) => {
                      const posX = modelo.barcodePosicao?.x !== undefined ? modelo.barcodePosicao.x : 10;
                      const posY = modelo.barcodePosicao?.y !== undefined ? modelo.barcodePosicao.y : modelo.altura - 12;
                      if (modelo.barcodePosicao?.x === undefined) {
                        setModelo({ ...modelo, barcodePosicao: { x: posX, y: posY } });
                      }
                      setArrastando({ tipo: 'barcode', startX: e.clientX, startY: e.clientY, inicialX: posX, inicialY: posY });
                    }}
                    style={{
                      position: 'absolute',
                      top: `${(modelo.barcodePosicao?.y !== undefined ? modelo.barcodePosicao.y : modelo.altura - 12) * 3}px`,
                      left: `${(modelo.barcodePosicao?.x !== undefined ? modelo.barcodePosicao.x : 10) * 3}px`,
                      width: `${(modelo.barcodeTamanho?.largura !== undefined ? modelo.barcodeTamanho.largura : (modelo.largura - 20)) * 3}px`,
                      height: `${(modelo.barcodeTamanho?.altura !== undefined ? modelo.barcodeTamanho.altura : 8) * 3}px`,
                      border: elementoSelecionado === 'barcode' ? '2px solid #28a745' : '2px dashed #28a745',
                      background: elementoSelecionado === 'barcode' ? 'rgba(40,167,69,0.3)' : 'rgba(40,167,69,0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '10px',
                      color: '#28a745',
                      fontWeight: 'bold',
                      cursor: 'move',
                      userSelect: 'none',
                      boxShadow: elementoSelecionado === 'barcode' ? '0 0 8px rgba(40,167,69,0.6)' : 'none',
                      transition: 'all 0.2s'
                    }}
                    title="Arraste para posicionar o código de barras"
                  >
                    BARCODE
                  </div>
                )}
                
                {(modelo.campos || []).map((campo, idx) => {
                  const temPosicao = campo.x !== undefined && campo.y !== undefined;
                  const posX = temPosicao ? campo.x : 5;
                  const posY = temPosicao ? campo.y : 5 + (idx * 8);
                  
                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        setCampoSelecionado(idx);
                        setElementoSelecionado(null);
                      }}
                      onMouseDown={(e) => {
                        if (!temPosicao) {
                          atualizarCampo(idx, 'x', posX);
                          atualizarCampo(idx, 'y', posY);
                        }
                        setArrastando({ tipo: 'campo', index: idx, startX: e.clientX, startY: e.clientY, inicialX: posX, inicialY: posY });
                      }}
                      style={{
                        position: 'absolute',
                        left: `${posX * 3}px`,
                        top: `${posY * 3}px`,
                        padding: '3px 6px',
                        background: campoSelecionado === idx ? 'rgba(37, 99, 235, 0.2)' : temPosicao ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 200, 0.9)',
                        border: campoSelecionado === idx ? '2px solid #2563EB' : temPosicao ? '1px solid #ccc' : '1px dashed #FFA500',
                        borderRadius: '3px',
                        cursor: 'move',
                        fontSize: '8px',
                        fontWeight: campo.negrito ? 'bold' : 'normal',
                        textAlign: campo.alinhamento || 'left',
                        whiteSpace: 'nowrap',
                        userSelect: 'none',
                        boxShadow: campoSelecionado === idx ? '0 0 8px rgba(37, 99, 235, 0.4)' : 'none',
                        transition: 'all 0.2s'
                      }}
                      title={temPosicao ? '' : 'Clique e arraste para definir posição fixa'}
                    >
                      {campo.label}
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div>
              {campoSelecionado !== null && modelo.campos[campoSelecionado] && (
                <div style={{ 
                  padding: '15px', 
                  background: '#f8f9fa', 
                  borderRadius: '8px',
                  border: '2px solid #2563EB'
                }}>
                  <h5 style={{ margin: '0 0 15px 0', color: '#2563EB' }}>
                    📍 Posição: {modelo.campos[campoSelecionado].label}
                  </h5>
                  
                  {modelo.campos[campoSelecionado].x === undefined || modelo.campos[campoSelecionado].y === undefined ? (
                    <div style={{ 
                      padding: '15px', 
                      background: '#fff3cd', 
                      borderRadius: '6px', 
                      border: '1px solid #ffc107',
                      marginBottom: '10px'
                    }}>
                      <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#856404', marginBottom: '8px' }}>
                        ⚠️ Layout Automático Ativo
                      </div>
                      <div style={{ fontSize: '13px', color: '#856404' }}>
                        Este campo usa layout automático. Arraste-o no preview ou defina as coordenadas abaixo para usar posição fixa.
                      </div>
                    </div>
                  ) : (
                    <div style={{ fontSize: '12px', color: '#28a745', marginBottom: '10px', fontWeight: 'bold' }}>
                      ✓ Posição fixa ativa
                    </div>
                  )}
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div className="form-group">
                      <label>Posição X (mm)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={modelo.campos[campoSelecionado].x !== undefined ? modelo.campos[campoSelecionado].x : ''}
                        placeholder="Auto"
                        onChange={(e) => atualizarCampo(campoSelecionado, 'x', parseFloat(e.target.value) || 5)}
                        style={{ width: '100%' }}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Posição Y (mm)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={modelo.campos[campoSelecionado].y !== undefined ? modelo.campos[campoSelecionado].y : ''}
                        placeholder="Auto"
                        onChange={(e) => atualizarCampo(campoSelecionado, 'y', parseFloat(e.target.value) || 5)}
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>
                  
                  <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
                    💡 Dica: Arraste o elemento no preview ou use os controles acima para ajuste fino
                  </div>
                </div>
              )}
              
              {elementoSelecionado === 'qrcode' && (
                <div style={{ 
                  padding: '15px', 
                  background: '#f0f8ff', 
                  borderRadius: '8px',
                  border: '2px solid #007bff'
                }}>
                  <h5 style={{ margin: '0 0 15px 0', color: '#007bff' }}>
                    📍 Posição e Tamanho: QR Code
                  </h5>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div className="form-group">
                      <label>Posição X (mm)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={modelo.qrCodePosicao?.x !== undefined ? modelo.qrCodePosicao.x : ''}
                        placeholder="Auto"
                        onChange={(e) => setModelo({ 
                          ...modelo, 
                          qrCodePosicao: { 
                            ...modelo.qrCodePosicao, 
                            x: parseFloat(e.target.value) || 5 
                          } 
                        })}
                        style={{ width: '100%' }}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Posição Y (mm)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={modelo.qrCodePosicao?.y !== undefined ? modelo.qrCodePosicao.y : ''}
                        placeholder="Auto"
                        onChange={(e) => setModelo({ 
                          ...modelo, 
                          qrCodePosicao: { 
                            ...modelo.qrCodePosicao, 
                            y: parseFloat(e.target.value) || 5 
                          } 
                        })}
                        style={{ width: '100%' }}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Largura (mm)</label>
                      <input
                        type="number"
                        min="5"
                        max="50"
                        step="0.5"
                        value={modelo.qrCodeTamanho?.largura !== undefined ? modelo.qrCodeTamanho.largura : 13}
                        onChange={(e) => setModelo({ 
                          ...modelo, 
                          qrCodeTamanho: { 
                            ...modelo.qrCodeTamanho, 
                            largura: parseFloat(e.target.value) || 13 
                          } 
                        })}
                        style={{ width: '100%' }}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Altura (mm)</label>
                      <input
                        type="number"
                        min="5"
                        max="50"
                        step="0.5"
                        value={modelo.qrCodeTamanho?.altura !== undefined ? modelo.qrCodeTamanho.altura : 13}
                        onChange={(e) => setModelo({ 
                          ...modelo, 
                          qrCodeTamanho: { 
                            ...modelo.qrCodeTamanho, 
                            altura: parseFloat(e.target.value) || 13 
                          } 
                        })}
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>
                  
                  <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
                    💡 Dica: Arraste o QR Code no preview ou use os controles acima para ajuste fino
                  </div>
                </div>
              )}
              
              {elementoSelecionado === 'barcode' && (
                <div style={{ 
                  padding: '15px', 
                  background: '#f0fff4', 
                  borderRadius: '8px',
                  border: '2px solid #28a745'
                }}>
                  <h5 style={{ margin: '0 0 15px 0', color: '#28a745' }}>
                    📍 Posição e Tamanho: Código de Barras
                  </h5>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div className="form-group">
                      <label>Posição X (mm)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={modelo.barcodePosicao?.x !== undefined ? modelo.barcodePosicao.x : ''}
                        placeholder="Auto"
                        onChange={(e) => setModelo({ 
                          ...modelo, 
                          barcodePosicao: { 
                            ...modelo.barcodePosicao, 
                            x: parseFloat(e.target.value) || 10 
                          } 
                        })}
                        style={{ width: '100%' }}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Posição Y (mm)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={modelo.barcodePosicao?.y !== undefined ? modelo.barcodePosicao.y : ''}
                        placeholder="Auto"
                        onChange={(e) => setModelo({ 
                          ...modelo, 
                          barcodePosicao: { 
                            ...modelo.barcodePosicao, 
                            y: parseFloat(e.target.value) || 10 
                          } 
                        })}
                        style={{ width: '100%' }}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Largura (mm)</label>
                      <input
                        type="number"
                        min="10"
                        max="80"
                        step="1"
                        value={modelo.barcodeTamanho?.largura !== undefined ? modelo.barcodeTamanho.largura : (modelo.largura - 20)}
                        onChange={(e) => setModelo({ 
                          ...modelo, 
                          barcodeTamanho: { 
                            ...modelo.barcodeTamanho, 
                            largura: parseFloat(e.target.value) || (modelo.largura - 20)
                          } 
                        })}
                        style={{ width: '100%' }}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Altura (mm)</label>
                      <input
                        type="number"
                        min="5"
                        max="30"
                        step="0.5"
                        value={modelo.barcodeTamanho?.altura !== undefined ? modelo.barcodeTamanho.altura : 8}
                        onChange={(e) => setModelo({ 
                          ...modelo, 
                          barcodeTamanho: { 
                            ...modelo.barcodeTamanho, 
                            altura: parseFloat(e.target.value) || 8 
                          } 
                        })}
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>
                  
                  <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
                    💡 Dica: Arraste o código de barras no preview ou use os controles acima para ajuste fino
                  </div>
                </div>
              )}
              
              {campoSelecionado === null && elementoSelecionado === null && (
                <div style={{ 
                  padding: '40px', 
                  textAlign: 'center', 
                  color: '#999',
                  background: '#f8f9fa',
                  borderRadius: '8px',
                  border: '2px dashed #ddd'
                }}>
                  <div style={{ fontSize: '48px', marginBottom: '10px' }}>👆</div>
                  <p>Clique em um elemento no preview para ajustar sua posição</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <hr style={{ margin: '25px 0', border: 'none', borderTop: '2px solid #e0e0e0' }} />

        <div style={{ marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h4 style={{ margin: 0 }}>Campos da Etiqueta</h4>
          <button onClick={adicionarCampo} className="btn btn-secondary btn-sm">
            ➕ Adicionar Campo
          </button>
        </div>

        {modelo.campos?.map((campo, index) => (
          <div key={index} style={{
            padding: '15px',
            marginBottom: '15px',
            background: '#f8f9fa',
            borderRadius: '8px',
            border: '1px solid #e0e0e0'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <strong>Campo {index + 1}</strong>
              <button onClick={() => removerCampo(index)} className="btn btn-danger btn-sm">
                🗑️ Remover
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div className="form-group">
                <label>Campo do Produto</label>
                <select
                  value={campo.campo}
                  onChange={(e) => {
                    const campoSelecionado = camposDisponiveis.find(c => c.value === e.target.value);
                    const novosCampos = [...modelo.campos];
                    novosCampos[index] = {
                      ...novosCampos[index],
                      campo: e.target.value,
                      label: campoSelecionado?.label || '',
                      tipo: campoSelecionado?.tipo || 'texto'
                    };
                    setModelo({ ...modelo, campos: novosCampos });
                  }}
                >
                  {camposDisponiveis.map(c => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Tamanho da Fonte</label>
                <input
                  type="number"
                  min="6"
                  max="48"
                  value={campo.tamanhoFonte}
                  onChange={(e) => atualizarCampo(index, 'tamanhoFonte', parseInt(e.target.value))}
                />
              </div>

              <div className="form-group">
                <label>Alinhamento</label>
                <select
                  value={campo.alinhamento}
                  onChange={(e) => atualizarCampo(index, 'alinhamento', e.target.value)}
                >
                  <option value="left">Esquerda</option>
                  <option value="center">Centro</option>
                  <option value="right">Direita</option>
                </select>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginTop: '20px' }}>
                  <input
                    type="checkbox"
                    checked={campo.negrito}
                    onChange={(e) => atualizarCampo(index, 'negrito', e.target.checked)}
                  />
                  Negrito
                </label>
              </div>
            </div>
          </div>
        ))}

        <div style={{ display: 'flex', gap: '15px', marginTop: '25px' }}>
          <button
            onClick={() => salvar(modelo)}
            disabled={carregando || !modelo.nome}
            className="btn btn-primary"
            style={{ flex: 1 }}
          >
            {carregando ? '⏳ Salvando...' : '💾 Salvar Modelo'}
          </button>
          <button onClick={cancelar} className="btn btn-secondary" style={{ flex: 1 }}>
            ❌ Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { formatCurrency } from '../utils/formatters';

export default function Catalogos({ apiUrl, token }) {
  const [catalogos, setCatalogos] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [novoCatalogo, setNovoCatalogo] = useState({
    nome: '',
    descricao: '',
    produtosIds: []
  });

  useEffect(() => {
    fetchCatalogos();
    fetchProdutos();
  }, []);

  const fetchCatalogos = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/catalogos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setCatalogos(data);
      }
    } catch (error) {
      console.error('Erro ao buscar catálogos:', error);
    }
  };

  const fetchProdutos = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/produtos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setProdutos(data);
      }
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
    }
  };

  const salvarCatalogo = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/catalogos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(novoCatalogo),
      });

      if (response.ok) {
        alert('Catálogo criado com sucesso!');
        setMostrarModal(false);
        setNovoCatalogo({
          nome: '',
          descricao: '',
          produtosIds: []
        });
        fetchCatalogos();
      }
    } catch (error) {
      console.error('Erro ao criar catálogo:', error);
      alert('Erro ao criar catálogo');
    }
  };

  const toggleProduto = (produtoId) => {
    const ids = [...novoCatalogo.produtosIds];
    const index = ids.indexOf(produtoId);
    
    if (index > -1) {
      ids.splice(index, 1);
    } else {
      ids.push(produtoId);
    }
    
    setNovoCatalogo({ ...novoCatalogo, produtosIds: ids });
  };

  const copiarLink = (uuid) => {
    const link = `${window.location.origin}/catalogo/${uuid}`;
    navigator.clipboard.writeText(link);
    alert('Link copiado para a área de transferência!');
  };

  return (
    <div>
      <div className="page-header">
        <h1>Catálogos de Produtos</h1>
        <button className="btn btn-primary" onClick={() => setMostrarModal(true)}>
          + Novo Catálogo
        </button>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Produtos</th>
              <th>Link Público</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {catalogos.map((catalogo) => (
              <tr key={catalogo.id}>
                <td>{catalogo.nome}</td>
                <td>{catalogo.produtosIds?.length || 0} produtos</td>
                <td>
                  <code style={{ fontSize: '14px', background: '#f5f5f5', padding: '5px' }}>
                    /catalogo/{catalogo.uuid}
                  </code>
                </td>
                <td>
                  <button 
                    className="btn btn-success" 
                    onClick={() => copiarLink(catalogo.uuid)}
                    style={{ fontSize: '14px', padding: '5px 10px' }}
                  >
                    Copiar Link
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {mostrarModal && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Novo Catálogo</h2>
            </div>

            <div className="form-group">
              <label>Nome do Catálogo</label>
              <input
                type="text"
                value={novoCatalogo.nome}
                onChange={(e) => setNovoCatalogo({ ...novoCatalogo, nome: e.target.value })}
                placeholder="Ex: Catálogo Black Friday 2024"
              />
            </div>

            <div className="form-group">
              <label>Descrição</label>
              <textarea
                value={novoCatalogo.descricao}
                onChange={(e) => setNovoCatalogo({ ...novoCatalogo, descricao: e.target.value })}
                rows="3"
                placeholder="Descrição do catálogo..."
              />
            </div>

            <h3>Selecione os Produtos</h3>
            <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid #ddd', borderRadius: '5px', padding: '10px' }}>
              {produtos.map((produto) => (
                <div key={produto.id} style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={novoCatalogo.produtosIds.includes(produto.id)}
                      onChange={() => toggleProduto(produto.id)}
                      style={{ marginRight: '10px' }}
                    />
                    {produto.nome} - {formatCurrency(parseFloat(produto.preco))}
                  </label>
                </div>
              ))}
            </div>

            <div className="modal-footer">
              <button className="btn btn-danger" onClick={() => setMostrarModal(false)}>
                Cancelar
              </button>
              <button className="btn btn-success" onClick={salvarCatalogo}>
                Criar Catálogo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { formatCurrency } from '../utils/formatters';

function Financeiro({ apiUrl, token }) {
  const [aba, setAba] = useState('pagar');
  const [contasPagar, setContasPagar] = useState([]);
  const [contasReceber, setContasReceber] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [relatorio, setRelatorio] = useState(null);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [formData, setFormData] = useState({
    descricao: '',
    categoriaId: '',
    valor: '',
    dataVencimento: '',
    status: 'pendente'
  });

  useEffect(() => {
    carregarDados();
  }, [aba]);

  const carregarDados = async () => {
    try {
      const catResp = await fetch(`${apiUrl}/api/categorias-financeiras`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setCategorias(await catResp.json());

      if (aba === 'pagar') {
        const resp = await fetch(`${apiUrl}/api/contas-pagar`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setContasPagar(await resp.json());
      } else if (aba === 'receber') {
        const resp = await fetch(`${apiUrl}/api/contas-receber`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setContasReceber(await resp.json());
      } else if (aba === 'relatorio') {
        const resp = await fetch(`${apiUrl}/api/relatorios/financeiro-resumo`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        setRelatorio(await resp.json());
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const endpoint = aba === 'pagar' ? 'contas-pagar' : 'contas-receber';
      await fetch(`${apiUrl}/api/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      setMostrarForm(false);
      setFormData({ descricao: '', categoriaId: '', valor: '', dataVencimento: '', status: 'pendente' });
      carregarDados();
    } catch (error) {
      console.error('Erro ao criar conta:', error);
    }
  };

  const marcarComoPago = async (id, tipo) => {
    try {
      const endpoint = tipo === 'pagar' ? 'contas-pagar' : 'contas-receber';
      const campo = tipo === 'pagar' ? 'dataPagamento' : 'dataRecebimento';
      await fetch(`${apiUrl}/api/${endpoint}/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'pago', [campo]: new Date() })
      });
      carregarDados();
    } catch (error) {
      console.error('Erro ao atualizar conta:', error);
    }
  };

  return (
    <div>
      <h1>💰 Gestão Financeira</h1>
      <p className="subtitle">Controle completo de contas a pagar e receber</p>

      <div className="tabs">
        <button className={aba === 'pagar' ? 'active' : ''} onClick={() => setAba('pagar')}>
          Contas a Pagar
        </button>
        <button className={aba === 'receber' ? 'active' : ''} onClick={() => setAba('receber')}>
          Contas a Receber
        </button>
        <button className={aba === 'relatorio' ? 'active' : ''} onClick={() => setAba('relatorio')}>
          Relatório Financeiro
        </button>
      </div>

      {aba === 'relatorio' && relatorio && (
        <div className="financial-cards">
          <div className="card">
            <h3>Contas a Pagar Pendentes</h3>
            <p className="value negative">{formatCurrency(relatorio.contasPagarPendentes.total)}</p>
            <p className="count">{relatorio.contasPagarPendentes.quantidade} contas</p>
          </div>
          <div className="card">
            <h3>Contas a Receber Pendentes</h3>
            <p className="value positive">{formatCurrency(relatorio.contasReceberPendentes.total)}</p>
            <p className="count">{relatorio.contasReceberPendentes.quantidade} contas</p>
          </div>
          <div className="card">
            <h3>Receitas do Mês</h3>
            <p className="value positive">{formatCurrency(relatorio.receitasMes)}</p>
          </div>
          <div className="card">
            <h3>Despesas do Mês</h3>
            <p className="value negative">{formatCurrency(relatorio.despesasMes)}</p>
          </div>
          <div className="card">
            <h3>Saldo do Mês</h3>
            <p className={`value ${relatorio.saldoMes >= 0 ? 'positive' : 'negative'}`}>
              {formatCurrency(relatorio.saldoMes)}
            </p>
          </div>
        </div>
      )}

      {(aba === 'pagar' || aba === 'receber') && (
        <>
          <button className="btn btn-primary" onClick={() => setMostrarForm(!mostrarForm)}>
            {mostrarForm ? 'Cancelar' : `+ Nova Conta a ${aba === 'pagar' ? 'Pagar' : 'Receber'}`}
          </button>

          {mostrarForm && (
            <form onSubmit={handleSubmit} className="form-card">
              <div className="form-group">
                <label>Descrição:</label>
                <input
                  type="text"
                  value={formData.descricao}
                  onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Categoria:</label>
                <select
                  value={formData.categoriaId}
                  onChange={(e) => setFormData({ ...formData, categoriaId: e.target.value })}
                  required
                >
                  <option value="">Selecione...</option>
                  {categorias.filter(c => c.tipo === (aba === 'pagar' ? 'saida' : 'entrada')).map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.nome}</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Valor:</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.valor}
                    onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Data de Vencimento:</label>
                  <input
                    type="date"
                    value={formData.dataVencimento}
                    onChange={(e) => setFormData({ ...formData, dataVencimento: e.target.value })}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-success">Salvar</button>
            </form>
          )}

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Descrição</th>
                  <th>Categoria</th>
                  <th>Valor</th>
                  <th>Vencimento</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {(aba === 'pagar' ? contasPagar : contasReceber).map(conta => (
                  <tr key={conta.id}>
                    <td>{conta.id}</td>
                    <td>{conta.descricao}</td>
                    <td>{conta.categoriaNome}</td>
                    <td>{formatCurrency(parseFloat(conta.valor))}</td>
                    <td>{new Date(conta.dataVencimento).toLocaleDateString('pt-BR')}</td>
                    <td>
                      <span className={`status ${conta.status}`}>{conta.status}</span>
                    </td>
                    <td>
                      {conta.status === 'pendente' && (
                        <button
                          className="btn btn-sm btn-success"
                          onClick={() => marcarComoPago(conta.id, aba)}
                        >
                          Marcar como Pago
                        </button>
                      )}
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

export default Financeiro;

import { useState, useEffect } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { formatCurrency } from '../utils/formatters';

export default function Dashboard({ apiUrl, token, onNavigate }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aniversariantes, setAniversariantes] = useState([]);

  useEffect(() => {
    fetchDashboard();
    fetchAniversariantes();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/relatorios/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Erro ao buscar dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAniversariantes = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/campanhas/aniversariantes/proximos?dias=7`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setAniversariantes(data);
      }
    } catch (error) {
      console.error('Erro ao buscar aniversariantes:', error);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const StatCard = ({ gradient, icon, title, value, subtitle }) => (
    <div style={{
      background: gradient,
      color: 'white',
      padding: '25px',
      borderRadius: '20px',
      boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
      transition: 'all 0.3s',
      cursor: 'default'
    }}
    onMouseOver={(e) => {
      e.currentTarget.style.transform = 'translateY(-5px)';
      e.currentTarget.style.boxShadow = '0 12px 35px rgba(0,0,0,0.2)';
    }}
    onMouseOut={(e) => {
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)';
    }}
    >
      <div style={{ fontSize: '48px', marginBottom: '15px', textAlign: 'center' }}>{icon}</div>
      <h3 style={{ margin: '0 0 15px 0', fontSize: '16px', fontWeight: '600', opacity: 0.95, textAlign: 'center' }}>
        {title}
      </h3>
      <div style={{ fontSize: '32px', fontWeight: '700', marginBottom: '10px', textAlign: 'center' }}>
        {value}
      </div>
      <div style={{ fontSize: '14px', opacity: 0.9, textAlign: 'center', fontWeight: '500' }}>
        {subtitle}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Carregando dashboard...</p>
      </div>
    );
  }

  if (!stats) {
    return <div>Erro ao carregar dashboard</div>;
  }

  const totalAlertas = 
    stats.estoque.produtosZerado + 
    stats.estoque.produtosBaixo + 
    stats.financeiro.contasPagar.vencidas + 
    stats.financeiro.contasReceber.vencidas;

  return (
    <div className="dashboard-container">
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
        color: 'white', 
        padding: '30px', 
        borderRadius: '20px', 
        marginBottom: '30px',
        boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h1 style={{ margin: '0 0 10px 0', fontSize: '42px', fontWeight: '700' }}>📊 Dashboard</h1>
          <p style={{ margin: 0, opacity: 0.95, fontSize: '18px', fontWeight: '500' }}>
            Visão completa do seu negócio em tempo real
          </p>
        </div>
        <button 
          onClick={fetchDashboard}
          style={{
            background: 'rgba(255,255,255,0.25)',
            backdropFilter: 'blur(10px)',
            color: 'white',
            border: '2px solid rgba(255,255,255,0.4)',
            padding: '14px 32px',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s',
            boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
          }}
          onMouseOver={(e) => {
            e.target.style.background = 'rgba(255,255,255,0.35)';
            e.target.style.transform = 'translateY(-2px)';
          }}
          onMouseOut={(e) => {
            e.target.style.background = 'rgba(255,255,255,0.25)';
            e.target.style.transform = 'translateY(0)';
          }}
        >
          🔄 Atualizar
        </button>
      </div>

      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '30px',
        borderRadius: '20px',
        marginBottom: '30px',
        boxShadow: '0 10px 30px rgba(102, 126, 234, 0.2)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '15px',
          marginBottom: '25px'
        }}>
          <span style={{ fontSize: '42px' }}>🎯</span>
          <h2 style={{ 
            margin: 0, 
            fontSize: '32px', 
            fontWeight: '700', 
            color: 'white' 
          }}>
            Navegação Rápida
          </h2>
        </div>
        <p style={{ 
          color: 'white', 
          opacity: 0.95, 
          marginBottom: '25px', 
          fontSize: '16px',
          fontWeight: '500'
        }}>
          Use o menu lateral ou clique abaixo para acessar:
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '15px'
        }}>
          <button
            onClick={() => onNavigate('pdvrapido')}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '15px',
              padding: '20px',
              color: 'white',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}
            onMouseOver={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.35)';
              e.target.style.transform = 'translateY(-3px)';
              e.target.style.boxShadow = '0 8px 20px rgba(0,0,0,0.3)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.2)';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            <span style={{ fontSize: '24px' }}>⚡</span>
            PDV Rápido
          </button>

          <button
            onClick={() => onNavigate('clientes')}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '15px',
              padding: '20px',
              color: 'white',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}
            onMouseOver={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.35)';
              e.target.style.transform = 'translateY(-3px)';
              e.target.style.boxShadow = '0 8px 20px rgba(0,0,0,0.3)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.2)';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            <span style={{ fontSize: '24px' }}>👥</span>
            Clientes
          </button>

          <button
            onClick={() => onNavigate('estoque')}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '15px',
              padding: '20px',
              color: 'white',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}
            onMouseOver={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.35)';
              e.target.style.transform = 'translateY(-3px)';
              e.target.style.boxShadow = '0 8px 20px rgba(0,0,0,0.3)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.2)';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            <span style={{ fontSize: '24px' }}>📦</span>
            Estoque
          </button>

          <button
            onClick={() => onNavigate('ordens')}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '15px',
              padding: '20px',
              color: 'white',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}
            onMouseOver={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.35)';
              e.target.style.transform = 'translateY(-3px)';
              e.target.style.boxShadow = '0 8px 20px rgba(0,0,0,0.3)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.2)';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            <span style={{ fontSize: '24px' }}>🔧</span>
            Ordens de Serviço
          </button>

          <button
            onClick={() => onNavigate('notasfiscais')}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '15px',
              padding: '20px',
              color: 'white',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}
            onMouseOver={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.35)';
              e.target.style.transform = 'translateY(-3px)';
              e.target.style.boxShadow = '0 8px 20px rgba(0,0,0,0.3)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.2)';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            <span style={{ fontSize: '24px' }}>📄</span>
            Notas Fiscais
          </button>

          <button
            onClick={() => onNavigate('financeiro')}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '15px',
              padding: '20px',
              color: 'white',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}
            onMouseOver={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.35)';
              e.target.style.transform = 'translateY(-3px)';
              e.target.style.boxShadow = '0 8px 20px rgba(0,0,0,0.3)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.2)';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            <span style={{ fontSize: '24px' }}>💵</span>
            Financeiro
          </button>

          <button
            onClick={() => onNavigate('relatorios')}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '15px',
              padding: '20px',
              color: 'white',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}
            onMouseOver={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.35)';
              e.target.style.transform = 'translateY(-3px)';
              e.target.style.boxShadow = '0 8px 20px rgba(0,0,0,0.3)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.2)';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            <span style={{ fontSize: '24px' }}>📊</span>
            Relatórios
          </button>

          <button
            onClick={() => onNavigate('equipe')}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '15px',
              padding: '20px',
              color: 'white',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}
            onMouseOver={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.35)';
              e.target.style.transform = 'translateY(-3px)';
              e.target.style.boxShadow = '0 8px 20px rgba(0,0,0,0.3)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.2)';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            <span style={{ fontSize: '24px' }}>👤</span>
            Equipe
          </button>

          <button
            onClick={() => onNavigate('catalogos')}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '15px',
              padding: '20px',
              color: 'white',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}
            onMouseOver={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.35)';
              e.target.style.transform = 'translateY(-3px)';
              e.target.style.boxShadow = '0 8px 20px rgba(0,0,0,0.3)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.2)';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            <span style={{ fontSize: '24px' }}>📚</span>
            Catálogos
          </button>

          <button
            onClick={() => onNavigate('configuracoes')}
            style={{
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(10px)',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '15px',
              padding: '20px',
              color: 'white',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}
            onMouseOver={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.35)';
              e.target.style.transform = 'translateY(-3px)';
              e.target.style.boxShadow = '0 8px 20px rgba(0,0,0,0.3)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.2)';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            <span style={{ fontSize: '24px' }}>⚙️</span>
            Configurações
          </button>
        </div>
      </div>

      {aniversariantes.length > 0 && (
        <div style={{
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
          color: 'white',
          padding: '25px',
          borderRadius: '20px',
          marginBottom: '30px',
          boxShadow: '0 8px 25px rgba(240, 147, 251, 0.3)'
        }}>
          <div style={{ 
            fontSize: '24px', 
            fontWeight: '700', 
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <span style={{ fontSize: '32px' }}>🎂</span>
            <span>Aniversariantes dos Próximos 7 Dias ({aniversariantes.length})</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '15px' }}>
            {aniversariantes.map((cliente) => {
              const dateString = cliente.dataNascimento.split('T')[0];
              const [ano, mes, dia] = dateString.split('-').map(Number);
              const dataNasc = new Date(ano, mes - 1, dia);
              const hoje = new Date();
              const aniversarioEsteAno = new Date(hoje.getFullYear(), dataNasc.getMonth(), dataNasc.getDate());
              const diasRestantes = Math.ceil((aniversarioEsteAno - hoje) / (1000 * 60 * 60 * 24));
              const isHoje = diasRestantes === 0;
              
              return (
                <div 
                  key={cliente.id}
                  onClick={() => onNavigate('campanhas')}
                  style={{
                    background: isHoje ? 'rgba(255, 255, 255, 0.35)' : 'rgba(255, 255, 255, 0.2)',
                    backdropFilter: 'blur(10px)',
                    padding: '20px',
                    borderRadius: '15px',
                    cursor: 'pointer',
                    transition: 'all 0.3s',
                    border: isHoje ? '3px solid rgba(255, 255, 255, 0.6)' : '2px solid rgba(255, 255, 255, 0.3)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.35)';
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.3)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = isHoje ? 'rgba(255, 255, 255, 0.35)' : 'rgba(255, 255, 255, 0.2)';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div style={{ fontSize: '18px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {isHoje && <span style={{ fontSize: '24px' }}>🎉</span>}
                    {cliente.nome}
                  </div>
                  <div style={{ fontSize: '14px', opacity: 0.95 }}>
                    📅 {dataNasc.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: '600', opacity: 0.95 }}>
                    {isHoje ? '🎂 Aniversário HOJE!' : diasRestantes > 0 ? `Em ${diasRestantes} dia${diasRestantes > 1 ? 's' : ''}` : ''}
                  </div>
                  {cliente.telefone && (
                    <div style={{ fontSize: '13px', opacity: 0.9 }}>
                      📱 {cliente.telefone}
                    </div>
                  )}
                  <div style={{ fontSize: '12px', opacity: 0.85, marginTop: '5px', fontStyle: 'italic' }}>
                    Clique para enviar campanha
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {totalAlertas > 0 && (
        <div style={{
          background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
          color: 'white',
          padding: '25px',
          borderRadius: '20px',
          marginBottom: '30px',
          boxShadow: '0 8px 25px rgba(255, 107, 107, 0.3)'
        }}>
          <div style={{ 
            fontSize: '24px', 
            fontWeight: '700', 
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <span style={{ fontSize: '32px' }}>⚠️</span>
            <span>Alertas Importantes ({totalAlertas})</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '15px' }}>
            {stats.estoque.produtosZerado > 0 && (
              <div 
                onClick={() => onNavigate('estoque', { filtro: 'zerado' })}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  backdropFilter: 'blur(10px)',
                  padding: '20px',
                  borderRadius: '15px',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '15px'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
                  e.currentTarget.style.transform = 'translateY(-3px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <span style={{ 
                  background: 'white', 
                  color: '#ff6b6b', 
                  width: '50px', 
                  height: '50px', 
                  borderRadius: '50%', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  fontSize: '20px',
                  fontWeight: '700',
                  flexShrink: 0
                }}>{stats.estoque.produtosZerado}</span>
                <span style={{ fontSize: '16px', fontWeight: '600' }}>Produtos com estoque zerado</span>
              </div>
            )}
            {stats.estoque.produtosBaixo > 0 && (
              <div 
                onClick={() => onNavigate('estoque', { filtro: 'baixo' })}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  backdropFilter: 'blur(10px)',
                  padding: '20px',
                  borderRadius: '15px',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '15px'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
                  e.currentTarget.style.transform = 'translateY(-3px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <span style={{ 
                  background: 'white', 
                  color: '#ff6b6b', 
                  width: '50px', 
                  height: '50px', 
                  borderRadius: '50%', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  fontSize: '20px',
                  fontWeight: '700',
                  flexShrink: 0
                }}>{stats.estoque.produtosBaixo}</span>
                <span style={{ fontSize: '16px', fontWeight: '600' }}>Produtos com estoque baixo</span>
              </div>
            )}
            {stats.financeiro.contasPagar.vencidas > 0 && (
              <div 
                onClick={() => onNavigate('financeiro', { filtro: 'pagar_vencidas' })}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  backdropFilter: 'blur(10px)',
                  padding: '20px',
                  borderRadius: '15px',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '15px'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
                  e.currentTarget.style.transform = 'translateY(-3px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <span style={{ 
                  background: 'white', 
                  color: '#ff6b6b', 
                  width: '50px', 
                  height: '50px', 
                  borderRadius: '50%', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  fontSize: '20px',
                  fontWeight: '700',
                  flexShrink: 0
                }}>{stats.financeiro.contasPagar.vencidas}</span>
                <span style={{ fontSize: '16px', fontWeight: '600' }}>Contas a pagar vencidas</span>
              </div>
            )}
            {stats.financeiro.contasReceber.vencidas > 0 && (
              <div 
                onClick={() => onNavigate('financeiro', { filtro: 'receber_vencidas' })}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  backdropFilter: 'blur(10px)',
                  padding: '20px',
                  borderRadius: '15px',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '15px'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
                  e.currentTarget.style.transform = 'translateY(-3px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <span style={{ 
                  background: 'white', 
                  color: '#ff6b6b', 
                  width: '50px', 
                  height: '50px', 
                  borderRadius: '50%', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  fontSize: '20px',
                  fontWeight: '700',
                  flexShrink: 0
                }}>{stats.financeiro.contasReceber.vencidas}</span>
                <span style={{ fontSize: '16px', fontWeight: '600' }}>Contas a receber vencidas</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '20px', color: '#2c3e50' }}>💰 Vendas</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
          <StatCard 
            gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
            icon="📅"
            title="Vendas Hoje"
            value={formatCurrency(stats.vendas.hoje.total)}
            subtitle={`${stats.vendas.hoje.quantidade} vendas`}
          />
          <StatCard 
            gradient="linear-gradient(135deg, #11998e 0%, #38ef7d 100%)"
            icon="📊"
            title="Vendas do Mês"
            value={formatCurrency(stats.vendas.mes.total)}
            subtitle={`${stats.vendas.mes.quantidade} vendas`}
          />
          <StatCard 
            gradient="linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
            icon="🎯"
            title="Ticket Médio"
            value={formatCurrency(stats.vendas.ticketMedio)}
            subtitle="Valor médio por venda"
          />
          <StatCard 
            gradient="linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
            icon="💎"
            title="Total Vendido"
            value={formatCurrency(stats.vendas.geral.total)}
            subtitle={`${stats.vendas.geral.quantidade} vendas no total`}
          />
        </div>
      </div>

      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '20px', color: '#2c3e50' }}>💵 Financeiro</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
          <StatCard 
            gradient="linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)"
            icon="💸"
            title="Contas a Pagar"
            value={formatCurrency(stats.financeiro.contasPagar.total)}
            subtitle={`${stats.financeiro.contasPagar.pendentes} pendentes${stats.financeiro.contasPagar.vencidas > 0 ? ` • ${stats.financeiro.contasPagar.vencidas} vencidas` : ''}`}
          />
          <StatCard 
            gradient="linear-gradient(135deg, #11998e 0%, #38ef7d 100%)"
            icon="💰"
            title="Contas a Receber"
            value={formatCurrency(stats.financeiro.contasReceber.total)}
            subtitle={`${stats.financeiro.contasReceber.pendentes} pendentes${stats.financeiro.contasReceber.vencidas > 0 ? ` • ${stats.financeiro.contasReceber.vencidas} vencidas` : ''}`}
          />
          <StatCard 
            gradient="linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
            icon="📈"
            title="Saldo Projetado"
            value={formatCurrency(stats.financeiro.contasReceber.total - stats.financeiro.contasPagar.total)}
            subtitle="Receber - Pagar"
          />
          {stats.caixa && (
            <StatCard 
              gradient="linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)"
              icon="🏦"
              title="Caixa Aberto"
              value={formatCurrency(stats.caixa.valorAbertura)}
              subtitle={`${stats.caixa.operador} • ${formatDate(stats.caixa.dataAbertura)}`}
            />
          )}
        </div>
      </div>

      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '20px', color: '#2c3e50' }}>📦 Estoque & Produtos</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
          <StatCard 
            gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
            icon="💎"
            title="Valor em Estoque"
            value={formatCurrency(stats.estoque.valorTotal)}
            subtitle={`${stats.estoque.totalProdutos} produtos cadastrados`}
          />
          <StatCard 
            gradient="linear-gradient(135deg, #ffa726 0%, #fb8c00 100%)"
            icon="⚠️"
            title="Estoque Baixo"
            value={stats.estoque.produtosBaixo}
            subtitle="Produtos com até 5 unidades"
          />
          <StatCard 
            gradient="linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)"
            icon="❌"
            title="Estoque Zerado"
            value={stats.estoque.produtosZerado}
            subtitle="Produtos sem estoque"
          />
        </div>
      </div>

      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '20px', color: '#2c3e50' }}>🔧 Ordens de Serviço</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
          <StatCard 
            gradient="linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
            icon="📋"
            title="OS do Mês"
            value={formatCurrency(stats.ordens.mes.total)}
            subtitle={`${stats.ordens.mes.quantidade} ordens criadas`}
          />
          <StatCard 
            gradient="linear-gradient(135deg, #ffa726 0%, #fb8c00 100%)"
            icon="🆕"
            title="Abertas"
            value={stats.ordens.abertas}
            subtitle="Aguardando início"
          />
          <StatCard 
            gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
            icon="⚙️"
            title="Em Andamento"
            value={stats.ordens.andamento}
            subtitle="Sendo executadas"
          />
          <StatCard 
            gradient="linear-gradient(135deg, #11998e 0%, #38ef7d 100%)"
            icon="✅"
            title="Concluídas"
            value={stats.ordens.concluidas}
            subtitle="Total de OS finalizadas"
          />
        </div>
      </div>

      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '20px', color: '#2c3e50' }}>👥 Clientes & Notas Fiscais</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
          <StatCard 
            gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
            icon="👥"
            title="Total de Clientes"
            value={stats.clientes.total}
            subtitle="Clientes cadastrados"
          />
          <StatCard 
            gradient="linear-gradient(135deg, #11998e 0%, #38ef7d 100%)"
            icon="🆕"
            title="Novos no Mês"
            value={stats.clientes.novosMes}
            subtitle="Clientes cadastrados este mês"
          />
          <StatCard 
            gradient="linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
            icon="📄"
            title="NF Emitidas"
            value={stats.notas?.emitidasMes || 0}
            subtitle="Notas fiscais emitidas no mês"
          />
        </div>
      </div>

      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '20px', color: '#2c3e50' }}>📊 Análise Visual</h2>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '20px', marginBottom: '20px' }}>
          <div style={{ background: '#fff', padding: '25px', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
            <h4 style={{ marginBottom: '20px', color: '#2c3e50', fontSize: '18px', fontWeight: '600' }}>💰 Receita por Categoria</h4>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Vendas Hoje', value: stats.vendas.hoje.total },
                    { name: 'Vendas Mês', value: stats.vendas.mes.total - stats.vendas.hoje.total },
                    { name: 'Serviços Mês', value: stats.ordens.mes.total }
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  <Cell fill="#667eea" />
                  <Cell fill="#764ba2" />
                  <Cell fill="#4facfe" />
                </Pie>
                <Tooltip formatter={(value) => `{formatCurrency(value)}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div style={{ background: '#fff', padding: '25px', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
            <h4 style={{ marginBottom: '20px', color: '#2c3e50', fontSize: '18px', fontWeight: '600' }}>📈 Desempenho Financeiro</h4>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={[
                  { name: 'Vendas Hoje', valor: stats.vendas.hoje.total },
                  { name: 'Vendas Mês', valor: stats.vendas.mes.total },
                  { name: 'Serviços', valor: stats.ordens.mes.total },
                  { name: 'A Receber', valor: stats.financeiro.contasReceber.total },
                  { name: 'A Pagar', valor: stats.financeiro.contasPagar.total }
                ]}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-15} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip formatter={(value) => `{formatCurrency(value)}`} />
                <Bar dataKey="valor" fill="#667eea">
                  <Cell fill="#667eea" />
                  <Cell fill="#764ba2" />
                  <Cell fill="#4facfe" />
                  <Cell fill="#11998e" />
                  <Cell fill="#ff6b6b" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '20px' }}>
          <div style={{ background: '#fff', padding: '25px', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
            <h4 style={{ marginBottom: '20px', color: '#2c3e50', fontSize: '18px', fontWeight: '600' }}>🔧 Status das OS</h4>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Abertas', value: stats.ordens.abertas },
                    { name: 'Em Andamento', value: stats.ordens.andamento },
                    { name: 'Concluídas', value: stats.ordens.concluidas }
                  ]}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent, value }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  <Cell fill="#ffa726" />
                  <Cell fill="#667eea" />
                  <Cell fill="#11998e" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div style={{ background: '#fff', padding: '25px', borderRadius: '16px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
            <h4 style={{ marginBottom: '20px', color: '#2c3e50', fontSize: '18px', fontWeight: '600' }}>📦 Status do Estoque</h4>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={[
                  { name: 'Em Estoque', valor: stats.estoque.totalProdutos - stats.estoque.produtosBaixo - stats.estoque.produtosZerado, fill: '#11998e' },
                  { name: 'Estoque Baixo', valor: stats.estoque.produtosBaixo, fill: '#ffa726' },
                  { name: 'Zerado', valor: stats.estoque.produtosZerado, fill: '#ff6b6b' }
                ]}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="valor">
                  {[0, 1, 2].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#11998e', '#ffa726', '#ff6b6b'][index]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';

export default function Login({ onLogin, apiUrl }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [mostrarAvisoSetup, setMostrarAvisoSetup] = useState(false);
  const [logoUrl, setLogoUrl] = useState('');
  const [nomeExibicao, setNomeExibicao] = useState('');

  useEffect(() => {
    const verificarSetup = async () => {
      try {
        const response = await fetch(`${apiUrl}/api/check-setup`);
        const data = await response.json();
        setMostrarAvisoSetup(!data.hasUsers);
      } catch (error) {
        setMostrarAvisoSetup(false);
      }
    };
    
    const buscarConfigEmpresa = async () => {
      try {
        const response = await fetch(`${apiUrl}/api/config/empresa/public`);
        if (response.ok) {
          const data = await response.json();
          if (data.logoUrl) setLogoUrl(data.logoUrl);
          if (data.nomeExibicaoLogin) setNomeExibicao(data.nomeExibicaoLogin);
        }
      } catch (error) {
        console.error('Erro ao buscar configuração:', error);
      }
    };
    
    verificarSetup();
    buscarConfigEmpresa();
  }, [apiUrl]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');

    try {
      const response = await fetch(`${apiUrl}/api/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, senha }),
      });

      const data = await response.json();

      if (response.ok) {
        onLogin(data.token, data.usuario);
      } else {
        setErro(data.error || 'Erro ao fazer login');
      }
    } catch (error) {
      setErro('Erro ao conectar com o servidor');
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          {logoUrl && (
            <img 
              src={logoUrl} 
              alt="Logo" 
              style={{ 
                maxWidth: '200px', 
                maxHeight: '80px', 
                objectFit: 'contain',
                marginBottom: nomeExibicao ? '10px' : '0'
              }}
              onError={() => {
                setLogoUrl('');
              }}
            />
          )}
          {nomeExibicao && <h2 style={{ margin: '0' }}>{nomeExibicao}</h2>}
        </div>
        {erro && <div className="error">{erro}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Senha</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Entrar
          </button>
        </form>
        {mostrarAvisoSetup && (
          <div style={{ marginTop: '20px', padding: '15px', background: '#e8f5e9', borderRadius: '5px', fontSize: '15px', color: '#1b5e20', fontWeight: '600', border: '2px solid #27ae60' }}>
            <strong style={{ color: '#1b5e20', fontSize: '16px' }}>Primeiro acesso?</strong><br />
            Usuário admin ainda não criado. Use o console para criar o primeiro usuário.
          </div>
        )}
      </div>
    </div>
  );
}

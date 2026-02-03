import jwt from 'jsonwebtoken';

if (!process.env.JWT_SECRET) {
  console.error('ERRO CRÍTICO: JWT_SECRET não está definido nas variáveis de ambiente!');
  process.exit(1);
}

const JWT_SECRET = process.env.JWT_SECRET;

export function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, cargo: user.cargo, permissoes: user.permissoes },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token inválido' });
  }
}

export function checkPermission(permissao) {
  return (req, res, next) => {
    if (!req.user.permissoes || !req.user.permissoes[permissao]) {
      return res.status(403).json({ error: 'Sem permissão para acessar este recurso' });
    }
    next();
  };
}

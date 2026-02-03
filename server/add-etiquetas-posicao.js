import pkg from 'pg';
const { Client } = pkg;
import dotenv from 'dotenv';

dotenv.config();

const client = new Client({
  connectionString: process.env.DATABASE_URL
});

async function addEtiquetasPosicaoColumns() {
  try {
    await client.connect();
    console.log('Conectado ao banco de dados');

    // Adicionar colunas para posicionamento customizado de QR Code e Código de Barras
    console.log('Adicionando colunas qr_code_posicao e barcode_posicao...');
    
    await client.query(`
      ALTER TABLE modelos_etiquetas 
      ADD COLUMN IF NOT EXISTS qr_code_posicao JSONB,
      ADD COLUMN IF NOT EXISTS barcode_posicao JSONB;
    `);

    console.log('✅ Colunas adicionadas com sucesso!');
    console.log('✅ Agora as posições customizadas do QR Code e código de barras serão salvas no banco de dados.');

  } catch (error) {
    console.error('Erro ao adicionar colunas:', error);
    throw error;
  } finally {
    await client.end();
  }
}

addEtiquetasPosicaoColumns().catch(console.error);

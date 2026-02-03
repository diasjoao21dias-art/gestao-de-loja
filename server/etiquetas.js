import { jsPDF } from 'jspdf';
import JsBarcode from 'jsbarcode';
import { createCanvas } from 'canvas';
import QRCode from 'qrcode';

function gerarCodigoBarras(codigo, larguraMM = 50) {
  // Aumentar resolução para impressão de alta qualidade
  const pixelsPorMM = 11.81; // 300 DPI para melhor impressão (antes era 3.78)
  const larguraPixels = Math.round(larguraMM * pixelsPorMM);
  const alturaPixels = Math.round(larguraMM * pixelsPorMM * 0.5); // Proporção adequada
  
  const canvas = createCanvas(larguraPixels, alturaPixels);
  
  JsBarcode(canvas, codigo, {
    format: 'CODE128',
    displayValue: true,
    fontSize: Math.max(24, Math.round(larguraPixels * 0.08)), // Fonte proporcional
    width: Math.max(2, Math.floor(larguraPixels / 120)), // Barras mais grossas
    height: Math.round(alturaPixels * 0.65), // Altura das barras proporcional
    margin: 5,
    background: '#ffffff',
    lineColor: '#000000'
  });
  
  return canvas.toDataURL('image/png', 1.0); // Qualidade máxima
}

async function gerarQRCode(texto, tamanho = 80) {
  try {
    // ESTRATÉGIA PARA IMPRESSORA TÉRMICA: BLOCOS SÓLIDOS SEM ANTI-ALIASING
    // Usar Canvas manual para garantir pixels 100% pretos sem gradientes
    
    // Gerar QR code em um canvas temporário com módulos grandes
    const moduloSize = 40; // Cada "quadradinho" do QR terá 40x40 pixels
    
    // Primeiro, gerar os dados do QR code
    const qrSegments = QRCode.create(texto, {
      errorCorrectionLevel: 'H'
    });
    
    const moduleCount = qrSegments.modules.size;
    const canvasSize = moduleCount * moduloSize;
    
    // Criar canvas com tamanho calculado
    const canvas = createCanvas(canvasSize, canvasSize);
    const ctx = canvas.getContext('2d');
    
    // Desabilitar anti-aliasing para pixels sólidos
    ctx.imageSmoothingEnabled = false;
    ctx.antialias = 'none';
    
    // Preencher fundo branco puro
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvasSize, canvasSize);
    
    // Desenhar cada módulo como um retângulo sólido
    ctx.fillStyle = '#000000';
    for (let row = 0; row < moduleCount; row++) {
      for (let col = 0; col < moduleCount; col++) {
        if (qrSegments.modules.get(row, col)) {
          // Desenhar quadrado preto SÓLIDO sem bordas
          ctx.fillRect(
            col * moduloSize,
            row * moduloSize,
            moduloSize,
            moduloSize
          );
        }
      }
    }
    
    return canvas.toDataURL('image/png', 1.0);
  } catch (error) {
    console.error('Erro ao gerar QR Code:', error);
    const canvas = createCanvas(tamanho, tamanho);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, tamanho, tamanho);
    ctx.fillStyle = 'black';
    ctx.font = '10px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Erro QR', tamanho / 2, tamanho / 2);
    return canvas.toDataURL();
  }
}

function formatarPreco(valor) {
  return new Intl.NumberFormat('pt-BR', { 
    style: 'currency', 
    currency: 'BRL' 
  }).format(parseFloat(valor || 0));
}

function formatarCampo(campo, produto) {
  const valorCampo = produto[campo.campo] || '';
  
  switch (campo.tipo) {
    case 'preco':
      return formatarPreco(valorCampo);
    case 'texto':
      return String(valorCampo || '');
    case 'numero':
      return String(valorCampo || '0');
    default:
      return String(valorCampo || '');
  }
}

async function baixarImagemParaDataURL(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64 = buffer.toString('base64');
    const contentType = response.headers.get('content-type') || 'image/png';
    return `data:${contentType};base64,${base64}`;
  } catch (error) {
    console.error('Erro ao baixar logo:', error);
    return null;
  }
}

// Sistema de layout inteligente
function calcularLayoutInteligente(modelo, larguraEtiqueta, alturaEtiqueta, incluirLogo = false) {
  const margens = modelo.margens || { top: 5, right: 5, bottom: 5, left: 5 };
  const campos = modelo.campos || [];
  const temQRCode = modelo.incluirQRCode;
  const temCodigoBarras = modelo.incluirCodigoBarras;
  
  // Área útil disponível
  const larguraUtil = larguraEtiqueta - margens.left - margens.right;
  const alturaUtil = alturaEtiqueta - margens.top - margens.bottom;
  
  // Contadores de elementos
  const numCampos = campos.length;
  const numElementos = numCampos + (temQRCode ? 1 : 0) + (temCodigoBarras ? 1 : 0) + (incluirLogo ? 1 : 0);
  
  // Cálculo base de espaços
  let alturaDisponivel = alturaUtil;
  let larguraDisponivel = larguraUtil;
  
  // Reservar espaço para código de barras (sempre na parte inferior)
  let alturaCodigoBarras = 0;
  if (temCodigoBarras) {
    // Código de barras: entre 8mm e 15mm dependendo do tamanho da etiqueta
    alturaCodigoBarras = Math.min(15, Math.max(8, alturaUtil * 0.25));
    alturaDisponivel -= alturaCodigoBarras + 1; // +1mm de margem
  }
  
  // Calcular tamanho inteligente do QR Code
  let tamanhoQR = 0;
  if (temQRCode) {
    // QR Code REDUZIDO para dar mais espaço ao texto (evitar corte na impressora térmica)
    // Considera também o número de campos - quanto mais campos, menor o QR
    const fatorReducao = Math.max(0.4, 1 - (numCampos * 0.1));
    // REDUZIDO: máximo de 16mm (antes era 20mm)
    const tamanhoBase = Math.min(16, Math.max(8, Math.min(larguraUtil * 0.28, alturaDisponivel * 0.35)));
    tamanhoQR = tamanhoBase * fatorReducao;
    
    // Se tiver QR code, reduzir largura disponível para os campos
    // AUMENTADO para +12mm de margem para evitar corte na área não-imprimível da térmica
    larguraDisponivel -= tamanhoQR + 12; // +12mm de margem
  }
  
  // Calcular espaço para logo
  let alturaLogo = 0;
  if (incluirLogo) {
    alturaLogo = Math.min(8, alturaDisponivel * 0.15);
    alturaDisponivel -= alturaLogo + 1;
  }
  
  // Calcular tamanhos de fonte para os campos
  const alturaDisponParaCampos = alturaDisponivel;
  const espacoPorCampo = numCampos > 0 ? alturaDisponParaCampos / numCampos : alturaDisponParaCampos;
  
  // Calcular tamanho de fonte base
  const calcularTamanhoFonte = (tamanhoOriginal) => {
    // Fator de escala baseado no espaço disponível
    const fatorEscala = Math.min(
      larguraUtil / 50,  // Largura base 50mm
      alturaUtil / 30    // Altura base 30mm
    );
    
    // Ajuste adicional baseado no número de campos
    const fatorCampos = Math.max(0.6, 1 - (numCampos * 0.05));
    
    const tamanhoCalculado = tamanhoOriginal * fatorEscala * fatorCampos;
    
    // Limites: não deve exceder o espaço disponível por campo
    // 1 pt = 0.352778 mm, então precisamos converter e garantir que caiba
    const maxPontos = (espacoPorCampo * 0.7) / 0.352778; // 70% do espaço para texto, 30% para espaçamento
    
    return Math.max(6, Math.min(tamanhoCalculado, maxPontos));
  };
  
  return {
    larguraUtil,
    alturaUtil,
    larguraDisponivel,
    alturaDisponivel: alturaDisponParaCampos,
    tamanhoQR,
    alturaCodigoBarras,
    alturaLogo,
    espacoPorCampo,
    calcularTamanhoFonte,
    espacamentoEntreLinhas: Math.max(0.8, Math.min(2, espacoPorCampo * 0.15))
  };
}

export async function gerarEtiquetasPDF(produtos, modelo, config = {}) {
  const { colunas = 3, linhas = 8, logoUrl = null } = config;
  
  const larguraEtiqueta = parseFloat(modelo.largura);
  const alturaEtiqueta = parseFloat(modelo.altura);
  
  const larguraPagina = (larguraEtiqueta * colunas) + 10;
  const alturaPagina = (alturaEtiqueta * linhas) + 10;
  
  const doc = new jsPDF({
    orientation: larguraPagina > alturaPagina ? 'landscape' : 'portrait',
    unit: 'mm',
    format: [larguraPagina, alturaPagina]
  });

  // Margem direita reduzida - texto deve terminar ANTES da área não-imprimível
  const margens = modelo.margens || { top: 5, right: 3, bottom: 5, left: 5 };
  
  let logoDataURL = null;
  if (logoUrl) {
    logoDataURL = await baixarImagemParaDataURL(logoUrl);
  }
  
  let etiquetaAtual = 0;
  let paginaAtual = 0;

  for (let i = 0; i < produtos.length; i++) {
    const produto = produtos[i];
    
    if (etiquetaAtual === colunas * linhas) {
      doc.addPage();
      etiquetaAtual = 0;
      paginaAtual++;
    }
    
    const coluna = etiquetaAtual % colunas;
    const linha = Math.floor(etiquetaAtual / colunas);
    
    const x = 5 + (coluna * larguraEtiqueta);
    const y = 5 + (linha * alturaEtiqueta);
    
    // Calcular layout inteligente para esta etiqueta
    const layout = calcularLayoutInteligente(modelo, larguraEtiqueta, alturaEtiqueta, !!logoDataURL);
    
    doc.setDrawColor(200, 200, 200);
    doc.rect(x, y, larguraEtiqueta, alturaEtiqueta);
    
    let posY = y + margens.top;
    const posXBase = x + margens.left;
    
    // Adicionar logo se existir
    if (logoDataURL && modelo.incluirLogo !== false) {
      try {
        const larguraLogo = Math.min(20, layout.larguraDisponivel * 0.4);
        doc.addImage(logoDataURL, 'PNG', posXBase, posY, larguraLogo, layout.alturaLogo);
        posY += layout.alturaLogo + layout.espacamentoEntreLinhas;
      } catch (error) {
        console.error('Erro ao adicionar logo na etiqueta:', error);
      }
    }
    
    // Adicionar QR Code se habilitado
    if (modelo.incluirQRCode && produto.id) {
      try {
        const qrData = JSON.stringify({
          id: produto.id,
          nome: produto.nome,
          preco: produto.preco
        });
        const tamanhoQRPixels = Math.round(layout.tamanhoQR * 3.78);
        const qrCodeImg = await gerarQRCode(qrData, tamanhoQRPixels);
        
        const xQR = x + larguraEtiqueta - layout.tamanhoQR - margens.right;
        const yQR = y + margens.top;
        
        doc.addImage(qrCodeImg, 'PNG', xQR, yQR, layout.tamanhoQR, layout.tamanhoQR);
      } catch (error) {
        console.error('Erro ao gerar QR Code:', error);
      }
    }
    
    // Adicionar campos de texto com ajuste inteligente
    const campos = modelo.campos || [];
    const inicioY = posY;
    const alturaMaxCampos = y + alturaEtiqueta - margens.bottom - layout.alturaCodigoBarras - 1;
    const alturaDisponivel = alturaMaxCampos - posY;
    
    if (campos.length > 0 && alturaDisponivel > 0) {
      // Fase 1: Calcular altura total e ajustar até caber (GARANTIDO)
      let fatorReducao = 1.0;
      let tentativa = 0;
      const maxTentativas = 50; // Aumentado significativamente
      let camposRenderizados = [];
      let cabe = false;
      
      // Continuar reduzindo até que DEFINITIVAMENTE caiba
      while (tentativa < maxTentativas) {
        let alturaTotalNecessaria = 0;
        camposRenderizados = [];
        
        for (let idx = 0; idx < campos.length; idx++) {
          const campo = campos[idx];
          const valor = formatarCampo(campo, produto);
          const tamanhoFonteOriginal = campo.tamanhoFonte || 10;
          // Permite fonte muito pequena se necessário (mínimo 3pt)
          const tamanhoFonte = Math.max(3, layout.calcularTamanhoFonte(tamanhoFonteOriginal) * fatorReducao);
          
          doc.setFontSize(tamanhoFonte);
          
          const larguraTexto = layout.larguraDisponivel;
          const linhasTexto = doc.splitTextToSize(valor, larguraTexto);
          const alturaLinha = (tamanhoFonte * 0.352778); // Converter pt para mm
          const lineHeight = 1.3; // Line height consistente
          const alturaTotal = alturaLinha * linhasTexto.length * lineHeight;
          
          camposRenderizados.push({
            campo,
            valor,
            tamanhoFonte,
            linhasTexto,
            alturaTotal
          });
          
          alturaTotalNecessaria += alturaTotal + (layout.espacamentoEntreLinhas * 0.5);
        }
        
        // Verificar se cabe COM margem de segurança
        if (alturaTotalNecessaria <= alturaDisponivel * 0.93) { // 93% para margem de segurança
          cabe = true;
          break;
        }
        
        // Não cabe, reduzir fonte progressivamente
        fatorReducao *= 0.95;
        tentativa++;
      }
      
      // Se após todas as tentativas ainda não cabe, usar o último cálculo mesmo assim
      // (fonte tão pequena que deve caber)
      
      // Fase 2: Renderizar os campos com tamanhos ajustados
      for (const item of camposRenderizados) {
        // Verificação de segurança: parar se ultrapassar limite
        if (posY >= alturaMaxCampos) {
          break;
        }
        
        const { campo, linhasTexto, tamanhoFonte } = item;
        const alinhamento = campo.alinhamento || 'left';
        const negrito = campo.negrito || false;
        
        doc.setFontSize(tamanhoFonte);
        doc.setFont(undefined, negrito ? 'bold' : 'normal');
        
        const larguraTexto = layout.larguraDisponivel;
        const posX = alinhamento === 'center' 
          ? posXBase + larguraTexto / 2
          : alinhamento === 'right'
          ? posXBase + larguraTexto
          : posXBase;
        
        // Renderizar se houver espaço
        const alturaLinha = (tamanhoFonte * 0.352778);
        const alturaItem = (alturaLinha * linhasTexto.length * 1.3);
        
        if (posY + alturaItem <= alturaMaxCampos) {
          doc.text(linhasTexto, posX, posY, { align: alinhamento, maxWidth: larguraTexto });
          posY += alturaItem + (layout.espacamentoEntreLinhas * 0.8);
        }
      }
    }
    
    // Adicionar código de barras na parte inferior
    if (modelo.incluirCodigoBarras && produto.codigo) {
      try {
        const codigoBarrasImg = gerarCodigoBarras(String(produto.codigo), layout.larguraUtil);
        const larguraBarcode = layout.larguraUtil * 0.9;
        const xBarcode = x + (larguraEtiqueta - larguraBarcode) / 2;
        const yBarcode = y + alturaEtiqueta - layout.alturaCodigoBarras - margens.bottom;
        
        doc.addImage(codigoBarrasImg, 'PNG', xBarcode, yBarcode, larguraBarcode, layout.alturaCodigoBarras);
      } catch (error) {
        console.error('Erro ao gerar código de barras:', error);
      }
    }
    
    etiquetaAtual++;
  }
  
  return Buffer.from(doc.output('arraybuffer'));
}

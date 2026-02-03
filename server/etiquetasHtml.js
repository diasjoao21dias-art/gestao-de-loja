import JsBarcode from 'jsbarcode';
import { createCanvas } from 'canvas';
import QRCode from 'qrcode';

function gerarCodigoBarras(codigo, larguraMM = 50, alturaMM = 8) {
  // Aumentar resolução para impressão de alta qualidade
  const pixelsPorMM = 11.81; // 300 DPI para melhor impressão (antes era 3.78)
  const larguraPixels = Math.round(larguraMM * pixelsPorMM);
  const alturaPixels = Math.round(alturaMM * pixelsPorMM);
  
  const canvas = createCanvas(larguraPixels, Math.max(alturaPixels, 60));
  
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
  let valorCampo = produto[campo.campo];
  
  if (valorCampo === undefined && produto.camposPersonalizados) {
    valorCampo = produto.camposPersonalizados[campo.campo] || '';
  }
  
  if (valorCampo === undefined) {
    valorCampo = '';
  }
  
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
    
    // Limites: garantir que caiba no espaço por campo
    // Usamos 60% do espaço para o texto, 40% para espaçamento
    const maxTamanhoPx = espacoPorCampo * 0.6 / 0.2645833; // Converter mm para px (1px = 0.2645833mm)
    
    return Math.max(6, Math.min(tamanhoCalculado, maxTamanhoPx));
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
    espacamentoEntreLinhas: Math.max(0.5, Math.min(2, alturaUtil * 0.03))
  };
}

export async function gerarEtiquetasHTML(produtos, modelo, config = {}) {
  const { colunas = 3, linhas = 8, logoUrl = null } = config;
  
  const larguraEtiqueta = parseFloat(modelo.largura);
  const alturaEtiqueta = parseFloat(modelo.altura);
  // Margem direita reduzida - texto deve terminar ANTES da área não-imprimível
  const margens = modelo.margens || { top: 5, right: 3, bottom: 5, left: 5 };
  
  const etiquetasHTML = [];

  for (let i = 0; i < produtos.length; i++) {
    const produto = produtos[i];
    
    // Calcular layout inteligente
    const layout = calcularLayoutInteligente(modelo, larguraEtiqueta, alturaEtiqueta, !!logoUrl);
    
    // Obter tamanhos personalizados ou usar padrões
    const qrCodeLargura = modelo.qrCodeTamanho?.largura || layout.tamanhoQR;
    const qrCodeAltura = modelo.qrCodeTamanho?.altura || layout.tamanhoQR;
    const barcodeLargura = modelo.barcodeTamanho?.largura || layout.larguraUtil;
    const barcodeAltura = modelo.barcodeTamanho?.altura || layout.alturaCodigoBarras;
    
    // Gerar código de barras
    let codigoBarrasImg = '';
    if (modelo.incluirCodigoBarras && produto.codigo) {
      try {
        codigoBarrasImg = gerarCodigoBarras(String(produto.codigo), barcodeLargura, barcodeAltura);
      } catch (error) {
        console.error('Erro ao gerar código de barras:', error);
      }
    }
    
    // Gerar QR Code
    let qrCodeImg = '';
    if (modelo.incluirQRCode && produto.id) {
      try {
        const qrData = JSON.stringify({
          id: produto.id,
          nome: produto.nome,
          preco: produto.preco
        });
        // Converter mm para pixels (aproximadamente 3.78 pixels por mm)
        const tamanhoQRPixels = Math.round(Math.max(qrCodeLargura, qrCodeAltura) * 3.78);
        qrCodeImg = await gerarQRCode(qrData, tamanhoQRPixels);
      } catch (error) {
        console.error('Erro ao gerar QR Code:', error);
      }
    }
    
    // Calcular altura total dos campos e ajustar até caber (GARANTIDO)
    const campos = modelo.campos || [];
    const alturaDisponivel = layout.alturaDisponivel;
    
    // Calcular tamanho de fonte ajustado para garantir que tudo caiba
    let fatorReducao = 1.0;
    let alturaTotalEstimada = 0;
    const maxTentativas = 50; // Aumentado significativamente
    let cabe = false;
    
    // Continuar reduzindo até que DEFINITIVAMENTE caiba
    for (let tentativa = 0; tentativa < maxTentativas; tentativa++) {
      alturaTotalEstimada = 0;
      
      for (const campo of campos) {
        const tamanhoFonteOriginal = campo.tamanhoFonte || 10;
        // Permite fonte muito pequena se necessário (mínimo 5px)
        const tamanhoFonte = Math.max(5, layout.calcularTamanhoFonte(tamanhoFonteOriginal) * fatorReducao);
        
        // Estimar altura: tamanho fonte (px) * conversão para mm * line-height + espaçamento
        const lineHeight = 1.3;
        const alturaEstimada = (tamanhoFonte * 0.2645833 * lineHeight) + (layout.espacamentoEntreLinhas * 0.5);
        alturaTotalEstimada += alturaEstimada;
      }
      
      // Verificar se cabe COM margem de segurança
      if (alturaTotalEstimada <= alturaDisponivel * 0.93) { // 93% para margem de segurança
        cabe = true;
        break;
      }
      
      fatorReducao *= 0.95;
    }
    
    // Se após todas as tentativas ainda não cabe, usar o último cálculo mesmo assim
    // (fonte tão pequena que deve caber)
    
    // Verificar se os campos têm posicionamento fixo (x, y)
    const temPosicionamentoFixo = campos.some(c => c.x !== undefined && c.y !== undefined);
    
    // Verificar se QR Code e código de barras têm posicionamento customizado
    const qrCodeTemPosicao = modelo.qrCodePosicao?.x !== undefined && modelo.qrCodePosicao?.y !== undefined;
    const barcodeTemPosicao = modelo.barcodePosicao?.x !== undefined && modelo.barcodePosicao?.y !== undefined;
    
    // Gerar HTML dos campos
    const camposHTML = campos.map(campo => {
      const valor = formatarCampo(campo, produto);
      const tamanhoFonteOriginal = campo.tamanhoFonte || 10;
      const tamanhoFonte = temPosicionamentoFixo 
        ? tamanhoFonteOriginal 
        : Math.max(5, layout.calcularTamanhoFonte(tamanhoFonteOriginal) * fatorReducao);
      const alinhamento = campo.alinhamento || 'left';
      const negrito = campo.negrito ? 'bold' : 'normal';
      
      if (campo.x !== undefined && campo.y !== undefined) {
        return `
          <div style="
            position: absolute;
            left: ${campo.x}mm;
            top: ${campo.y}mm;
            font-size: ${tamanhoFonte}px;
            text-align: ${alinhamento};
            font-weight: ${negrito};
            line-height: 1.3;
            word-wrap: break-word;
            max-width: ${Math.max(10, larguraEtiqueta - campo.x - margens.right - 12)}mm;
            overflow: hidden;
            word-break: break-word;
            hyphens: auto;
          ">
            ${valor}
          </div>
        `;
      } else {
        return `
          <div style="
            font-size: ${tamanhoFonte}px;
            text-align: ${alinhamento};
            font-weight: ${negrito};
            margin-bottom: ${layout.espacamentoEntreLinhas * 0.5}mm;
            line-height: 1.3;
            word-wrap: break-word;
            max-width: ${temPosicionamentoFixo ? '100%' : (qrCodeImg ? `${layout.larguraDisponivel - 5}mm` : `${layout.larguraUtil - 10}mm`)};
            overflow: hidden;
            word-break: break-word;
            hyphens: auto;
          ">
            ${valor}
          </div>
        `;
      }
    }).join('');
    
    // Montar HTML da etiqueta
    const etiquetaHTML = `
      <div class="etiqueta" style="
        width: ${larguraEtiqueta}mm;
        height: ${alturaEtiqueta}mm;
        padding: ${margens.top}mm ${margens.right}mm ${margens.bottom}mm ${margens.left}mm;
        border: 1px solid #ddd;
        box-sizing: border-box;
        page-break-inside: avoid;
        page-break-after: always;
        position: relative;
        overflow: hidden;
        background: white;
      ">
        ${qrCodeTemPosicao || barcodeTemPosicao || temPosicionamentoFixo ? `
          <!-- Layout com posicionamento absoluto -->
          <div style="position: relative; width: 100%; height: 100%;">
            ${logoUrl && modelo.incluirLogo !== false ? `
              <div style="margin-bottom: ${layout.espacamentoEntreLinhas}mm;">
                <img src="${logoUrl}" style="
                  height: ${layout.alturaLogo}mm;
                  width: auto;
                  max-width: 100%;
                " />
              </div>
            ` : ''}
            
            ${camposHTML}
            
            ${qrCodeImg ? (qrCodeTemPosicao ? `
              <div style="
                position: absolute;
                left: ${modelo.qrCodePosicao.x}mm;
                top: ${modelo.qrCodePosicao.y}mm;
                width: ${qrCodeLargura}mm;
                height: ${qrCodeAltura}mm;
              ">
                <img src="${qrCodeImg}" style="
                  width: 100%;
                  height: 100%;
                  display: block;
                " />
              </div>
            ` : `
              <div style="
                position: absolute;
                right: 2mm;
                top: 0mm;
                width: ${layout.tamanhoQR}mm;
                height: ${layout.tamanhoQR}mm;
              ">
                <img src="${qrCodeImg}" style="
                  width: 100%;
                  height: 100%;
                  display: block;
                " />
              </div>
            `) : ''}
            
            ${codigoBarrasImg ? (barcodeTemPosicao ? `
              <div style="
                position: absolute;
                left: ${modelo.barcodePosicao.x}mm;
                top: ${modelo.barcodePosicao.y}mm;
                width: ${barcodeLargura}mm;
                height: ${barcodeAltura}mm;
              ">
                <img src="${codigoBarrasImg}" style="
                  max-width: 100%;
                  max-height: 100%;
                  height: auto;
                  width: auto;
                  display: block;
                " />
              </div>
            ` : `
              <div style="
                position: absolute;
                bottom: 0mm;
                left: 50%;
                transform: translateX(-50%);
                width: ${layout.larguraUtil * 0.8}mm;
                height: ${layout.alturaCodigoBarras}mm;
                text-align: center;
              ">
                <img src="${codigoBarrasImg}" style="
                  max-width: 100%;
                  max-height: 100%;
                  height: auto;
                  width: auto;
                " />
              </div>
            `) : ''}
          </div>
        ` : `
          <!-- Layout flexbox tradicional -->
          <div style="
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            height: 100%;
          ">
            <div style="
              flex-grow: 1; 
              display: flex;
              flex-direction: row;
            ">
              <div style="
                flex: 1;
                display: flex;
                flex-direction: column;
                ${qrCodeImg ? `max-width: ${layout.larguraDisponivel - 5}mm; min-width: 0;` : `max-width: ${layout.larguraUtil - 10}mm;`}
                overflow: hidden;
                padding-right: 1mm;
              ">
                ${logoUrl && modelo.incluirLogo !== false ? `
                  <div style="margin-bottom: ${layout.espacamentoEntreLinhas}mm;">
                    <img src="${logoUrl}" style="
                      height: ${layout.alturaLogo}mm;
                      width: auto;
                      max-width: 100%;
                    " />
                  </div>
                ` : ''}
                
                <div style="flex: 1; overflow: hidden; width: 100%;">
                  ${camposHTML}
                </div>
              </div>
              
              ${qrCodeImg ? `
                <div style="
                  width: ${layout.tamanhoQR}mm;
                  height: ${layout.tamanhoQR}mm;
                  flex-shrink: 0;
                  margin-left: 2mm;
                ">
                  <img src="${qrCodeImg}" style="
                    width: 100%;
                    height: 100%;
                    display: block;
                  " />
                </div>
              ` : ''}
            </div>
            
            ${codigoBarrasImg ? `
              <div style="
                text-align: center;
                margin-top: ${layout.espacamentoEntreLinhas}mm;
                flex-shrink: 0;
                height: ${layout.alturaCodigoBarras}mm;
                display: flex;
                align-items: center;
                justify-content: center;
              ">
                <img src="${codigoBarrasImg}" style="
                  max-width: 95%;
                  max-height: 100%;
                  height: auto;
                  width: auto;
                " />
              </div>
            ` : ''}
          </div>
        `}
      </div>
    `;
    
    etiquetasHTML.push(etiquetaHTML);
  }

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Etiquetas</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: Arial, sans-serif;
          background: white;
          margin: 0;
          padding: 0;
        }
        
        .etiqueta {
          width: ${larguraEtiqueta}mm;
          height: ${alturaEtiqueta}mm;
          page-break-after: always;
          break-after: page;
          page-break-inside: avoid;
          break-inside: avoid;
          overflow: hidden;
        }
        
        @media print {
          @page {
            size: ${larguraEtiqueta}mm ${alturaEtiqueta}mm;
            margin: 0mm;
          }
          
          html, body {
            width: ${larguraEtiqueta}mm;
            height: ${alturaEtiqueta}mm;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden;
          }
          
          .etiqueta {
            margin: 0 !important;
            padding: ${margens.top}mm ${margens.right}mm ${margens.bottom}mm ${margens.left}mm !important;
            border: none !important;
            page-break-after: always !important;
            break-after: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            overflow: hidden !important;
            box-sizing: border-box !important;
          }
          
          .etiqueta:last-child {
            page-break-after: auto !important;
          }
          
          .no-print {
            display: none !important;
          }
        }
        
        @media screen {
          body {
            padding: 20px;
            background: #f5f5f5;
          }
          
          .etiqueta {
            margin: 10px auto;
            box-shadow: 0 2px 5px rgba(0,0,0,0.2);
          }
          
          .print-button {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 30px;
            background: #007bff;
            color: white;
            border: none;
            border-radius: 5px;
            font-size: 16px;
            cursor: pointer;
            box-shadow: 0 2px 5px rgba(0,0,0,0.2);
            z-index: 1000;
          }
          
          .print-button:hover {
            background: #0056b3;
          }
          
          .info {
            position: fixed;
            top: 80px;
            right: 20px;
            background: white;
            padding: 15px;
            border-radius: 5px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.2);
            max-width: 300px;
            font-size: 13px;
            z-index: 999;
          }
          
          .info h4 {
            margin: 0 0 10px 0;
            color: #007bff;
          }
          
          .info p {
            margin: 5px 0;
            line-height: 1.4;
          }
        }
      </style>
    </head>
    <body>
      <button class="print-button no-print" onclick="window.print()">
        🖨️ Imprimir / Salvar PDF
      </button>
      
      <div class="info no-print">
        <h4>📋 Informações</h4>
        <p><strong>Total:</strong> ${produtos.length} etiqueta(s)</p>
        <p><strong>Tamanho:</strong> ${larguraEtiqueta}mm x ${alturaEtiqueta}mm</p>
        <p><strong>Dica:</strong> Selecione sua impressora de etiquetas e clique em Imprimir. Não precisa ajustar nada!</p>
      </div>
      
      ${etiquetasHTML.join('\n')}
      
      <script>
        window.onload = function() {
          setTimeout(function() {
            window.print();
          }, 500);
        };
      </script>
    </body>
    </html>
  `;
  
  return html;
}

import ExcelJS from 'exceljs';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const obterValorPorCaminho = (obj, caminho) => {
  if (!caminho) return undefined;
  
  if (caminho.startsWith('camposPersonalizados.')) {
    const nomeCampo = caminho.replace('camposPersonalizados.', '');
    return obj?.camposPersonalizados?.[nomeCampo];
  }
  
  const partes = caminho.split('.');
  let valor = obj;
  for (const parte of partes) {
    if (valor === null || valor === undefined) return undefined;
    valor = valor[parte];
  }
  return valor;
};

const processarImagemPNG = (img) => {
  return new Promise((resolve) => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      
      ctx.drawImage(img, 0, 0);
      
      resolve(canvas.toDataURL('image/png'));
    } catch (error) {
      console.error('Erro ao processar imagem:', error);
      resolve(img.src);
    }
  });
};

const formatarMoeda = (valor) => {
  if (!valor && valor !== 0) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', { 
    style: 'currency', 
    currency: 'BRL' 
  }).format(parseFloat(valor));
};

const formatarData = (data) => {
  if (!data) return '-';
  try {
    return new Date(data).toLocaleDateString('pt-BR');
  } catch {
    return '-';
  }
};

const formatarDataHora = (data) => {
  if (!data) return '-';
  try {
    return new Date(data).toLocaleString('pt-BR');
  } catch {
    return '-';
  }
};

export const exportarExcelProfissional = async (dados, nomeArquivo, titulo, colunas, resumo = null) => {
  if (!dados || dados.length === 0) {
    alert('Nenhum dado para exportar');
    return;
  }

  try {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'DataScribe ERP';
    workbook.created = new Date();
    
    const worksheet = workbook.addWorksheet(titulo, {
      properties: { tabColor: { argb: 'FF007BFF' } }
    });

    worksheet.addRow([titulo]);
    worksheet.getRow(1).font = { 
      size: 18, 
      bold: true, 
      color: { argb: 'FF007BFF' } 
    };
    worksheet.getRow(1).alignment = { 
      vertical: 'middle', 
      horizontal: 'center' 
    };
    worksheet.mergeCells(1, 1, 1, colunas.length);
    
    worksheet.addRow([`Gerado em: ${formatarDataHora(new Date())}`]);
    worksheet.getRow(2).font = { 
      size: 11, 
      italic: true, 
      color: { argb: 'FF666666' } 
    };
    worksheet.getRow(2).alignment = { 
      horizontal: 'center' 
    };
    worksheet.mergeCells(2, 1, 2, colunas.length);
    
    worksheet.addRow([]);

    if (resumo) {
      const resumoRow = worksheet.addRow(['RESUMO GERAL']);
      resumoRow.font = { 
        size: 14, 
        bold: true, 
        color: { argb: 'FFFFFFFF' } 
      };
      resumoRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF28A745' }
      };
      resumoRow.alignment = { 
        vertical: 'middle', 
        horizontal: 'center' 
      };
      worksheet.mergeCells(resumoRow.number, 1, resumoRow.number, colunas.length);
      
      Object.entries(resumo).forEach(([chave, valor]) => {
        const row = worksheet.addRow([chave, valor]);
        row.font = { bold: true };
        row.getCell(1).fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFE9ECEF' }
        };
        row.getCell(2).fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFFFFFFF' }
        };
      });
      
      worksheet.addRow([]);
    }

    const headerRow = worksheet.addRow(colunas.map(col => col.header));
    headerRow.font = { 
      bold: true, 
      color: { argb: 'FFFFFFFF' },
      size: 12
    };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF007BFF' }
    };
    headerRow.alignment = { 
      vertical: 'middle', 
      horizontal: 'center' 
    };
    headerRow.height = 25;

    dados.forEach((item, index) => {
      const rowData = colunas.map(col => {
        const valor = obterValorPorCaminho(item, col.field);
        
        if (col.tipo === 'moeda') {
          return parseFloat(valor || 0);
        } else if (col.tipo === 'data') {
          if (!valor) return '-';
          const data = new Date(valor);
          return isNaN(data.getTime()) ? '-' : data;
        } else if (col.tipo === 'dataHora') {
          if (!valor) return '-';
          const data = new Date(valor);
          return isNaN(data.getTime()) ? '-' : data;
        } else if (col.tipo === 'numero') {
          return parseFloat(valor || 0);
        }
        
        return valor || '-';
      });
      
      const dataRow = worksheet.addRow(rowData);
      
      if (index % 2 === 0) {
        dataRow.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF8F9FA' }
        };
      }
      
      colunas.forEach((col, colIndex) => {
        const cell = dataRow.getCell(colIndex + 1);
        
        if (col.tipo === 'moeda') {
          cell.numFmt = 'R$ #,##0.00';
          cell.alignment = { horizontal: 'right' };
        } else if (col.tipo === 'data') {
          cell.numFmt = 'dd/mm/yyyy';
          cell.alignment = { horizontal: 'center' };
        } else if (col.tipo === 'dataHora') {
          cell.numFmt = 'dd/mm/yyyy hh:mm';
          cell.alignment = { horizontal: 'center' };
        } else if (col.tipo === 'numero') {
          cell.numFmt = '#,##0';
          cell.alignment = { horizontal: 'right' };
        } else {
          cell.alignment = { horizontal: 'left' };
        }
      });
    });

    colunas.forEach((col, index) => {
      const column = worksheet.getColumn(index + 1);
      let maxLength = col.header.length;
      
      dados.forEach(item => {
        const valor = String(obterValorPorCaminho(item, col.field) || '');
        maxLength = Math.max(maxLength, valor.length);
      });
      
      column.width = Math.min(Math.max(maxLength + 2, 12), 50);
    });

    worksheet.views = [
      { state: 'frozen', xSplit: 0, ySplit: resumo ? 7 + Object.keys(resumo).length : 4 }
    ];

    headerRow.eachCell((cell) => {
      cell.border = {
        top: { style: 'thin', color: { argb: 'FF000000' } },
        left: { style: 'thin', color: { argb: 'FF000000' } },
        bottom: { style: 'thin', color: { argb: 'FF000000' } },
        right: { style: 'thin', color: { argb: 'FF000000' } }
      };
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${nomeArquivo}_${new Date().toISOString().split('T')[0]}.xlsx`;
    link.click();
    
    URL.revokeObjectURL(link.href);
  } catch (error) {
    console.error('Erro ao exportar Excel:', error);
    alert('Erro ao gerar arquivo Excel. Por favor, tente novamente.');
  }
};

export const exportarCSVProfissional = (dados, nomeArquivo, colunas, resumo = null) => {
  if (!dados || dados.length === 0) {
    alert('Nenhum dado para exportar');
    return;
  }

  try {
    const BOM = '\uFEFF';
    const SEPARADOR = ';';
    
    let csvContent = BOM;
    
    csvContent += `${nomeArquivo.toUpperCase()}\n`;
    csvContent += `Gerado em${SEPARADOR}${formatarDataHora(new Date())}\n`;
    csvContent += '\n';
    
    if (resumo) {
      csvContent += 'RESUMO GERAL\n';
      Object.entries(resumo).forEach(([chave, valor]) => {
        csvContent += `${chave}${SEPARADOR}${valor}\n`;
      });
      csvContent += '\n';
    }
    
    csvContent += colunas.map(col => col.header).join(SEPARADOR) + '\n';
    
    dados.forEach(item => {
      const linha = colunas.map(col => {
        const valor = obterValorPorCaminho(item, col.field);
        
        if (col.tipo === 'moeda') {
          const valorNumerico = parseFloat(valor || 0);
          return valorNumerico.toFixed(2).replace('.', ',');
        } else if (col.tipo === 'data') {
          return formatarData(valor);
        } else if (col.tipo === 'dataHora') {
          return formatarDataHora(valor);
        } else if (col.tipo === 'numero') {
          return parseFloat(valor || 0);
        }
        
        const valorFormatado = String(valor || '').replace(/"/g, '""');
        return valorFormatado.includes(SEPARADOR) ? `"${valorFormatado}"` : valorFormatado;
      });
      
      csvContent += linha.join(SEPARADOR) + '\n';
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${nomeArquivo}_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    
    URL.revokeObjectURL(link.href);
  } catch (error) {
    console.error('Erro ao exportar CSV:', error);
    alert('Erro ao gerar arquivo CSV. Por favor, tente novamente.');
  }
};

export const exportarPDFProfissional = async (dados, titulo, colunas, nomeArquivo, resumo = null, orientacao = 'landscape', empresa = {}) => {
  if (!dados || dados.length === 0) {
    alert('Nenhum dado para exportar');
    return;
  }

  try {
    const doc = new jsPDF({
      orientation: orientacao,
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    
    doc.setFillColor(0, 123, 255);
    doc.rect(0, 0, pageWidth, 35, 'F');
    
    if (empresa.logoUrl) {
      try {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        await new Promise((resolve, reject) => {
          img.onload = async () => {
            try {
              const imgProcessada = await processarImagemPNG(img);
              doc.addImage(imgProcessada, 'PNG', 14, 8, 30, 20);
              resolve();
            } catch (e) {
              console.error('Erro ao adicionar logo:', e);
              resolve();
            }
          };
          img.onerror = () => resolve();
          img.src = empresa.logoUrl;
        });
      } catch (error) {
        console.error('Erro ao carregar logo:', error);
      }
    }
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.setFont(undefined, 'bold');
    doc.text(titulo, pageWidth / 2, 15, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Gerado em: ${formatarDataHora(new Date())}`, pageWidth / 2, 25, { align: 'center' });
    
    let startY = 45;
    
    if (resumo) {
      doc.setFillColor(40, 167, 69);
      doc.rect(14, startY - 5, pageWidth - 28, 10, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.text('RESUMO GERAL', pageWidth / 2, startY, { align: 'center' });
      
      startY += 12;
      
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(11);
      
      Object.entries(resumo).forEach(([chave, valor], index) => {
        const y = startY + (index * 7);
        
        doc.setFont(undefined, 'bold');
        doc.text(chave + ':', 20, y);
        
        doc.setFont(undefined, 'normal');
        doc.text(String(valor), 80, y);
      });
      
      startY += Object.keys(resumo).length * 7 + 8;
    }

    const tableData = dados.map(item => 
      colunas.map(col => {
        const valor = obterValorPorCaminho(item, col.field);
        
        if (col.tipo === 'moeda') {
          return formatarMoeda(valor);
        } else if (col.tipo === 'data') {
          return formatarData(valor);
        } else if (col.tipo === 'dataHora') {
          return formatarDataHora(valor);
        } else if (col.tipo === 'numero') {
          return String(parseFloat(valor || 0).toLocaleString('pt-BR'));
        }
        
        return String(valor || '-');
      })
    );

    autoTable(doc, {
      head: [colunas.map(col => col.header)],
      body: tableData,
      startY: startY,
      theme: 'striped',
      headStyles: {
        fillColor: [0, 123, 255],
        textColor: [255, 255, 255],
        fontSize: 10,
        fontStyle: 'bold',
        halign: 'center',
        valign: 'middle',
        lineWidth: 0.5,
        lineColor: [0, 0, 0]
      },
      bodyStyles: {
        fontSize: 9,
        cellPadding: 3,
        lineWidth: 0.1,
        lineColor: [200, 200, 200]
      },
      alternateRowStyles: {
        fillColor: [248, 249, 250]
      },
      columnStyles: colunas.reduce((acc, col, index) => {
        acc[index] = {
          halign: col.tipo === 'moeda' || col.tipo === 'numero' ? 'right' : 
                  col.tipo === 'data' || col.tipo === 'dataHora' ? 'center' : 'left',
          cellWidth: col.width || 'auto'
        };
        return acc;
      }, {}),
      margin: { top: 35, left: 14, right: 14, bottom: 20 },
      didDrawPage: (data) => {
        const pageCount = doc.internal.getNumberOfPages();
        const currentPage = doc.internal.getCurrentPageInfo().pageNumber;
        
        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.setFont(undefined, 'normal');
        
        const nomeEmpresa = empresa.nomeFantasia || 'ERP System';
        const footerText = `${nomeEmpresa} - Página ${currentPage} de ${pageCount}`;
        doc.text(footerText, pageWidth / 2, pageHeight - 10, { align: 'center' });
        
        doc.text(new Date().toLocaleDateString('pt-BR'), 14, pageHeight - 10);
        if (empresa.site) {
          doc.text(empresa.site, pageWidth - 14, pageHeight - 10, { align: 'right' });
        }
      }
    });

    doc.save(`${nomeArquivo}_${new Date().toISOString().split('T')[0]}.pdf`);
  } catch (error) {
    console.error('Erro ao exportar PDF:', error);
    alert('Erro ao gerar arquivo PDF. Por favor, tente novamente.');
  }
};

export const gerarReciboVenda = async (venda, empresa = {}) => {
  try {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    let posY = 20;

    if (empresa.logoUrl) {
      try {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        await new Promise((resolve) => {
          img.onload = async () => {
            try {
              const imgProcessada = await processarImagemPNG(img);
              doc.addImage(imgProcessada, 'PNG', 15, posY, 40, 25);
            } catch (e) {
              console.error('Erro ao adicionar logo:', e);
            }
            resolve();
          };
          img.onerror = () => resolve();
          img.src = empresa.logoUrl;
        });
        posY += 30;
      } catch (error) {
        console.error('Erro ao carregar logo:', error);
      }
    }

    doc.setFontSize(18);
    doc.setFont(undefined, 'bold');
    doc.text(empresa.nomeFantasia || 'RECIBO DE VENDA', pageWidth / 2, posY, { align: 'center' });
    posY += 10;

    if (empresa.cnpj || empresa.endereco || empresa.telefone) {
      doc.setFontSize(9);
      doc.setFont(undefined, 'normal');
      if (empresa.cnpj) {
        doc.text(`CNPJ: ${empresa.cnpj}`, pageWidth / 2, posY, { align: 'center' });
        posY += 5;
      }
      if (empresa.endereco) {
        doc.text(empresa.endereco, pageWidth / 2, posY, { align: 'center' });
        posY += 5;
      }
      if (empresa.telefone || empresa.email) {
        const contato = [empresa.telefone, empresa.email].filter(Boolean).join(' - ');
        doc.text(contato, pageWidth / 2, posY, { align: 'center' });
        posY += 5;
      }
    }

    posY += 10;
    doc.setDrawColor(0, 123, 255);
    doc.setLineWidth(0.5);
    doc.line(15, posY, pageWidth - 15, posY);
    posY += 10;

    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('DADOS DA VENDA', 15, posY);
    posY += 8;

    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Nº Venda: ${venda.id}`, 15, posY);
    doc.text(`Data: ${formatarDataHora(venda.criadoEm)}`, pageWidth - 15, posY, { align: 'right' });
    posY += 7;
    
    if (venda.clienteNome) {
      doc.text(`Cliente: ${venda.clienteNome}`, 15, posY);
      posY += 7;
    }
    
    if (venda.usuarioNome) {
      doc.text(`Vendedor: ${venda.usuarioNome}`, 15, posY);
      posY += 10;
    }

    if (venda.itens && venda.itens.length > 0) {
      autoTable(doc, {
        startY: posY,
        head: [['Produto', 'Qtd', 'Preço Unit.', 'Subtotal']],
        body: venda.itens.map(item => [
          item.produtoNome || '-',
          item.quantidade,
          formatarMoeda(item.precoUnitario),
          formatarMoeda(item.subtotal)
        ]),
        theme: 'striped',
        headStyles: {
          fillColor: [0, 123, 255],
          textColor: [255, 255, 255],
          fontSize: 10,
          fontStyle: 'bold'
        },
        bodyStyles: {
          fontSize: 9
        },
        columnStyles: {
          0: { cellWidth: 'auto' },
          1: { halign: 'center', cellWidth: 20 },
          2: { halign: 'right', cellWidth: 35 },
          3: { halign: 'right', cellWidth: 35 }
        }
      });
      
      posY = doc.lastAutoTable.finalY + 10;
    }

    doc.setDrawColor(200);
    doc.line(15, posY, pageWidth - 15, posY);
    posY += 8;

    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    doc.text('Subtotal:', pageWidth - 80, posY);
    doc.text(formatarMoeda(venda.total), pageWidth - 15, posY, { align: 'right' });
    posY += 7;

    if (venda.desconto && parseFloat(venda.desconto) > 0) {
      doc.text('Desconto:', pageWidth - 80, posY);
      doc.text(formatarMoeda(venda.desconto), pageWidth - 15, posY, { align: 'right' });
      posY += 7;
    }

    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('TOTAL:', pageWidth - 80, posY);
    doc.text(formatarMoeda(venda.valorFinal), pageWidth - 15, posY, { align: 'right' });
    posY += 15;

    if (venda.pagamentos && venda.pagamentos.length > 0) {
      doc.setFontSize(11);
      doc.setFont(undefined, 'bold');
      doc.text('Formas de Pagamento:', 15, posY);
      posY += 7;

      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      venda.pagamentos.forEach(pag => {
        doc.text(`• ${pag.formaPagamento}: ${formatarMoeda(pag.valor)}`, 20, posY);
        posY += 6;
      });
    }

    posY += 20;
    doc.setFontSize(8);
    doc.setFont(undefined, 'italic');
    doc.setTextColor(100);
    doc.text('Este documento é um comprovante de venda e não tem valor fiscal.', pageWidth / 2, posY, { align: 'center' });
    posY += 5;
    doc.text(`Gerado em ${formatarDataHora(new Date())}`, pageWidth / 2, posY, { align: 'center' });

    doc.save(`recibo_venda_${venda.id}.pdf`);
  } catch (error) {
    console.error('Erro ao gerar recibo:', error);
    alert('Erro ao gerar recibo de venda.');
  }
};

export default {
  exportarExcelProfissional,
  exportarCSVProfissional,
  exportarPDFProfissional,
  gerarReciboVenda,
  formatarMoeda,
  formatarData,
  formatarDataHora
};

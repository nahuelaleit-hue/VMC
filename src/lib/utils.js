// Plan limits
export const PLAN_LIMITS = {
  free: { valuaciones: 2, fotos: false, pdf: false, historial: false },
  pro: { valuaciones: 15, fotos: true, pdf: true, historial: true },
  agencia: { valuaciones: Infinity, fotos: true, pdf: true, historial: true, widget: true, api: true },
}

export function getPlan(user) {
  if (!user) return 'free'
  return user.user_metadata?.plan || 'free'
}

// PDF generator
export async function generatePDF(data, propertyData) {
  const { jsPDF } = await import('jspdf')
  await import('jspdf-autotable')

  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const W = 210
  const margin = 20

  // Header bar
  doc.setFillColor(17, 17, 17)
  doc.rect(0, 0, W, 40, 'F')

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text('ValuarMi', margin, 18)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text('Informe de Valuación Inteligente', margin, 27)
  doc.text(new Date().toLocaleDateString('es-AR', { day: '2-digit', month: 'long', year: 'numeric' }), W - margin, 27, { align: 'right' })

  // Property title
  doc.setTextColor(17, 17, 17)
  doc.setFontSize(16)
  doc.setFont('helvetica', 'bold')
  doc.text(`${propertyData.tipo} — ${propertyData.barrio}, ${propertyData.ciudad}`, margin, 56)

  // Price box
  doc.setFillColor(245, 245, 245)
  doc.roundedRect(margin, 62, W - margin * 2, 36, 4, 4, 'F')

  doc.setFontSize(11)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(100, 100, 100)
  doc.text('VALOR ESTIMADO DE MERCADO', margin + 10, 73)

  doc.setFontSize(26)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(17, 17, 17)
  doc.text(formatUSD(data.precio_central), margin + 10, 87)

  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(100, 100, 100)
  doc.text(`Rango: ${formatUSD(data.precio_min)} — ${formatUSD(data.precio_max)}`, W - margin - 10, 87, { align: 'right' })

  let y = 110

  // Metrics table
  doc.autoTable({
    startY: y,
    margin: { left: margin, right: margin },
    head: [['Precio/m²', 'Zona referencia', 'Posición mercado', 'Confiabilidad']],
    body: [[formatUSD(data.precio_m2), data.zona_referencia, data.posicion_mercado, data.confiabilidad + '%']],
    headStyles: { fillColor: [17, 17, 17], fontSize: 9, fontStyle: 'bold' },
    bodyStyles: { fontSize: 10, halign: 'center' },
    theme: 'grid',
  })

  y = doc.lastAutoTable.finalY + 12

  // Sections
  const sections = [
    { title: 'Análisis del mercado', text: data.analisis_mercado },
    { title: 'Observaciones sobre las fotos', text: data.observaciones_fotos },
    { title: 'Recomendaciones para el propietario', text: data.recomendaciones },
  ]

  for (const s of sections) {
    if (y > 250) { doc.addPage(); y = 20 }
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(17, 17, 17)
    doc.text(s.title, margin, y)
    y += 6
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(60, 60, 60)
    const lines = doc.splitTextToSize(s.text || '—', W - margin * 2)
    doc.text(lines, margin, y)
    y += lines.length * 5 + 10
  }

  // Factors
  if (data.factores?.length) {
    if (y > 230) { doc.addPage(); y = 20 }
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(17, 17, 17)
    doc.text('Factores que inciden en el valor', margin, y)
    y += 7

    data.factores.forEach(f => {
      if (y > 270) { doc.addPage(); y = 20 }
      const color = f.tipo === 'positivo' ? [34, 197, 94] : f.tipo === 'negativo' ? [239, 68, 68] : [156, 163, 175]
      doc.setFillColor(...color)
      doc.circle(margin + 2, y - 1.5, 1.5, 'F')
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(60, 60, 60)
      const lines = doc.splitTextToSize(f.texto, W - margin * 2 - 8)
      doc.text(lines, margin + 7, y)
      y += lines.length * 5 + 3
    })
  }

  // Footer
  const pageCount = doc.internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(180, 180, 180)
    doc.text('Este informe es una estimación orientativa generada por IA. No reemplaza la tasación de un martillero matriculado.', margin, 290)
    doc.text(`Página ${i} de ${pageCount} — valuarmi.com.ar`, W - margin, 290, { align: 'right' })
  }

  doc.save(`ValuarMi_${propertyData.barrio}_${new Date().toISOString().slice(0, 10)}.pdf`)
}

function formatUSD(n) {
  return 'USD ' + Number(n).toLocaleString('es-AR')
}

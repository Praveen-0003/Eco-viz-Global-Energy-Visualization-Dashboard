import React, { useState, useCallback, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AppSidebar from './AppSidebar';
import Topbar from './Topbar';
import { useFilters } from '../providers/FiltersContext';
import { getGlobalKPIs, getSummaryByCountryYear } from '../../lib/energyData';
import { COUNTRY_NAMES } from '../../types/energy';
import type { Filters } from '../../types/energy';

// ── PDF Export ──────────────────────────────────────────────────
async function exportDashboardPDF(routeLabel: string, filters: Filters) {
  const [{ default: jsPDF }, { toCanvas }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('html-to-image'),
    // @ts-ignore
    import('jspdf-autotable'),
  ]);

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();

  // ── Cover header ──
  pdf.setFillColor(255, 255, 255);
  pdf.rect(0, 0, pageW, pageH, 'F'); // White background

  // Green accent bar at top
  pdf.setFillColor(16, 185, 129);
  pdf.rect(0, 0, pageW, 4, 'F');

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(24);
  pdf.setTextColor(10, 20, 30);
  pdf.text('EcoViz Energy Analytics Report', 14, 22);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(100, 110, 120);
  pdf.text(`Generated: ${new Date().toLocaleString()}`, 14, 28);
  pdf.text(`Scope: ${filters.country === 'ALL' ? 'Global' : COUNTRY_NAMES[filters.country as any]} · Year: ${filters.year}`, 14, 33);

  pdf.setDrawColor(220, 225, 230);
  pdf.setLineWidth(0.5);
  pdf.line(14, 38, pageW - 14, 38);

  // ── KPIs ──
  let currentY = 48;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(14);
  pdf.setTextColor(10, 20, 30);
  pdf.text('Executive Summary', 14, currentY);
  currentY += 8;

  if (filters.country === 'ALL') {
    const kpis = getGlobalKPIs(filters.year);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(11);
    pdf.setTextColor(50, 60, 70);
    pdf.text(`• Total Global Consumption: ${(kpis.totalConsumption / 1000).toFixed(1)}K TWh`, 14, currentY); currentY += 6;
    pdf.text(`• Total CO2 Emissions: ${(kpis.totalEmissions / 1000).toFixed(2)} Gt`, 14, currentY); currentY += 6;
    pdf.text(`• Average Renewable Share: ${kpis.avgRenewable.toFixed(1)}%`, 14, currentY); currentY += 6;
  } else {
    const sum = getSummaryByCountryYear(filters.country, filters.year)[0];
    if (sum) {
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(11);
      pdf.setTextColor(50, 60, 70);
      pdf.text(`• Total Consumption: ${sum.total_consumption_twh} TWh`, 14, currentY); currentY += 6;
      pdf.text(`• Total CO2 Emissions: ${sum.co2_emissions_mt} Mt`, 14, currentY); currentY += 6;
      pdf.text(`• Renewable Share: ${sum.renewable_share_pct.toFixed(1)}%`, 14, currentY); currentY += 6;
    }
  }

  currentY += 8;

  // ── Data Table ──
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(14);
  pdf.setTextColor(10, 20, 30);
  pdf.text('Energy Data by Country', 14, currentY);
  
  const tableData = getSummaryByCountryYear(undefined, filters.year).map(s => [
    COUNTRY_NAMES[s.country as keyof typeof COUNTRY_NAMES],
    s.total_consumption_twh.toString(),
    s.renewable_share_pct.toFixed(1) + '%',
    s.co2_emissions_mt.toString()
  ]);

  autoTable(pdf, {
    startY: currentY + 4,
    head: [['Country', 'Consumption (TWh)', 'Renewables', 'CO2 (Mt)']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [16, 185, 129] },
    styles: { font: 'helvetica', fontSize: 9 },
  });

  currentY = (pdf as any).lastAutoTable.finalY + 15;

  // ── Embed Charts ──
  const charts = document.querySelectorAll('.export-chart');
  if (charts.length > 0) {
    if (currentY > pageH - 80) {
      pdf.addPage();
      currentY = 20;
    } else {
      pdf.setDrawColor(220, 225, 230);
      pdf.setLineWidth(0.5);
      pdf.line(14, currentY - 5, pageW - 14, currentY - 5);
    }
    
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.setTextColor(10, 20, 30);
    pdf.text('Visual Analytics', 14, currentY);
    currentY += 8;

    for (let i = 0; i < charts.length; i++) {
      const el = charts[i] as HTMLElement;
      const title = el.getAttribute('data-export-title') || 'Chart';
      
      const canvas = await toCanvas(el, {
        pixelRatio: 2,
        backgroundColor: '#091423',
        style: { borderRadius: '0px' }
      });
      
      const imgW = pageW - 28;
      const imgH = (canvas.height * imgW) / canvas.width;
      
      if (currentY + imgH + 10 > pageH - 20) {
        pdf.addPage();
        currentY = 20;
      }
      
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(11);
      pdf.text(title, 14, currentY);
      currentY += 5;
      
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 14, currentY, imgW, imgH);
      currentY += imgH + 12;
    }
  }

  // ── Footer ──
  const totalPages = pdf.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    pdf.setPage(p);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(150, 150, 150);
    pdf.text(
      `EcoViz Analytics  ·  Page ${p} of ${totalPages}`,
      pageW / 2, pageH - 8, { align: 'center' }
    );
  }

  pdf.save(`EcoViz_Analytics_${filters.year}.pdf`);
}

// ── Layout ──────────────────────────────────────────────────────
export default function AppLayout() {
  const { filters } = useFilters();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const location = useLocation();

  const routeLabel: Record<string, string> = {
    '/':           'Dashboard',
    '/explore':    'Explore',
    '/countries':  'Countries',
    '/renewables': 'Renewables',
    '/emissions':  'Emissions',
    '/about':      'About',
    '/powerplant': 'Power Plant',
  };

  const handleExport = useCallback(async () => {
    setIsExporting(true);
    try {
      const label = routeLabel[location.pathname] ?? 'Report';
      await exportDashboardPDF(label, filters);
    } catch (e) {
      console.error('PDF export failed:', e);
      alert(`PDF export failed: ${(e as Error).message ?? e}`);
    } finally {
      setIsExporting(false);
    }
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--bg-base)' }}>
      <AppSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          onMenuClick={() => setSidebarOpen(v => !v)}
          onExportPDF={handleExport}
          isExporting={isExporting}
        />
        <main id="page-content" className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

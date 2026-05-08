import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export const generatePDFFromElement = async (elementId, filename) => {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error('Element not found!');
    return;
  }
  
  try {
    const canvas = await html2canvas(element, { 
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff'
    });
    
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    // Calculate height to maintain aspect ratio
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    // Add image
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    
    // Add footer
    pdf.setFontSize(10);
    pdf.setTextColor(100, 116, 139); // slate-500
    const today = new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
    pdf.text(`Dokumen ini adalah bukti pendaftaran resmi - Dicetak pada ${today}`, 14, 290);
    
    pdf.save(filename);
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Gagal menghasilkan PDF');
  }
};
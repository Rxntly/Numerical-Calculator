
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CalculationResult } from '../types';

export const exportToPDF = (result: CalculationResult) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(16);
  doc.setTextColor(51, 65, 85);
  doc.text("Numerical Analysis Report", 14, 20);
  
  doc.setFontSize(11);
  doc.setTextColor(100, 116, 139);
  doc.text(`Method: ${result.methodName}`, 14, 28);
  
  doc.setFontSize(10);
  doc.setTextColor(51, 65, 85);
  const answerText = Array.isArray(result.finalAnswer) 
    ? result.finalAnswer.map((v, i) => `x${i+1}: ${v.toFixed(8)}`).join(", ")
    : result.finalAnswer.toFixed(10);
  doc.text(`Final Result: ${answerText}`, 14, 38);
  
  // Table
  const tableHead = [result.columns.map(c => c.toUpperCase())];
  const tableBody = result.steps.map(step => 
    result.columns.map(col => step[col]?.toString() || "")
  );
  
  autoTable(doc, {
    startY: 45,
    head: tableHead,
    body: tableBody,
    styles: { fontSize: 8, font: 'helvetica' },
    headStyles: { fillColor: [51, 65, 85] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });
  
  doc.save(`${result.methodName.replace(/\s+/g, '_')}_Report.pdf`);
};

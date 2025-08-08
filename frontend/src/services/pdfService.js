// Updated PDF Service using Python backend for stronger PDF generation
class PDFService {
  constructor() {
    this.baseURL = 'http://localhost:5000/api/pdf';
  }

  // Generate PDF using Python backend
  async generatePDF(reportType, reportData, institutionData, language = 'en') {
    try {
      const response = await fetch(`${this.baseURL}/${reportType}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reportData,
          institutionData,
          language
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Get the PDF blob
      const blob = await response.blob();

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;

      // Get filename from response headers or create default
      const contentDisposition = response.headers.get('content-disposition');
      let filename = `report_${Date.now()}.pdf`;

      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (filenameMatch && filenameMatch[1]) {
          filename = filenameMatch[1].replace(/['"]/g, '');
        }
      }

      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      return { success: true, filename };
    } catch (error) {
      console.error('PDF generation error:', error);
      throw new Error(`Failed to generate PDF: ${error.message}`);
    }
  }

  // Generate Trial Balance PDF
  async generateTrialBalancePDF(data, institutionData, language = 'en') {
    return await this.generatePDF('trial-balance', data, institutionData, language);
  }

  // Generate Income Statement PDF
  async generateIncomeStatementPDF(data, institutionData, language = 'en') {
    return await this.generatePDF('income-statement', data, institutionData, language);
  }

  // Generate Balance Sheet PDF
  async generateBalanceSheetPDF(data, institutionData, language = 'en') {
    return await this.generatePDF('balance-sheet', data, institutionData, language);
  }

  // Generate Journal Entries PDF
  async generateJournalPDF(data, institutionData, language = 'en') {
    return await this.generatePDF('journal', data, institutionData, language);
  }

  // Generate Invoice PDF
  async generateInvoicePDF(invoiceData, institutionData, language = 'en') {
    try {
      const response = await fetch(`${this.baseURL}/invoice`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          invoiceData,
          institutionData,
          language
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Get the PDF blob
      const blob = await response.blob();

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;

      // Create filename
      const invoiceNumber = invoiceData.invoiceNumber || 'INV';
      const filename = `Invoice_${invoiceNumber}_${new Date().toISOString().split('T')[0]}.pdf`;

      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      return { success: true, filename };
    } catch (error) {
      console.error('Invoice PDF generation error:', error);
      throw new Error(`Failed to generate invoice PDF: ${error.message}`);
    }
  }

  // Legacy method for backward compatibility
  downloadPDF(filename) {
    console.warn('downloadPDF is deprecated. PDFs are now automatically downloaded from the backend.');
  }
}

export default new PDFService();

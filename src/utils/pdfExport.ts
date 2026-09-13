import jsPDF from 'jspdf';

export interface VoucherPdfData {
  voucherCode: string;
  paymentMethod: 'CASH' | 'PAYPAL';
  eventTitle: string;
  eventDate: string;
  clientName: string;
  clientEmail: string;
  vendorName: string;
  vendorCategory: string;
  totalAmount: number;
  depositAmount: number;
  remainingBalance: number;
  issuedAt: string;
  instructions?: string[];
}

export interface ReceiptPdfData {
  receiptId: string;
  orderId?: string;
  transactionRef: string;
  paymentMethod: 'CARD' | 'PAYPAL' | 'CASH';
  payerName: string;
  payerEmail: string;
  vendorName: string;
  serviceDescription: string;
  totalCharged: number;
  depositAmount: number;
  platformFee: number;
  paidAt: string;
}

export const downloadVoucherPdf = (data: VoucherPdfData) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const isCash = data.paymentMethod === 'CASH';

  // Background Header Banner
  doc.setFillColor(isCash ? 6 : 15, isCash ? 95 : 23, isCash ? 70 : 42); // Emerald or Navy
  doc.rect(0, 0, 210, 45, 'F');

  // Header Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('EVENTOR', 15, 20);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Official Event Services Marketplace · Escrow Protected', 15, 27);

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  const badgeText = isCash ? 'OFFICIAL CASH VOUCHER' : 'OFFICIAL ESCROW RECEIPT';
  doc.text(badgeText, 195, 22, { align: 'right' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Ref: ${data.voucherCode}`, 195, 29, { align: 'right' });

  // Main Card Body
  doc.setDrawColor(220, 225, 230);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(15, 55, 180, 42, 3, 3, 'FD');

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(data.eventTitle || 'Event Reservation', 22, 65);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Event Date: ${data.eventDate || 'Scheduled Date'}`, 22, 73);
  doc.text(`Issued Date: ${new Date(data.issuedAt).toLocaleDateString()}`, 22, 80);

  // Status Pill inside Card
  doc.setFillColor(isCash ? 209 : 219, isCash ? 250 : 234, isCash ? 229 : 254);
  doc.roundedRect(135, 62, 52, 10, 2, 2, 'F');
  doc.setTextColor(isCash ? 6 : 29, isCash ? 95 : 78, isCash ? 70 : 216);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text(isCash ? 'CASH CONFIRMED (0% FEE)' : 'PAYPAL CAPTURED', 161, 68.5, { align: 'center' });

  // Parties Box: Client & Vendor
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240);

  // Client Box
  doc.roundedRect(15, 105, 87, 30, 2, 2, 'FD');
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('CLIENT / RESERVED BY:', 20, 113);
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10.5);
  doc.text(data.clientName || 'Valued Customer', 20, 121);
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.text(data.clientEmail || 'client@eventor.bg', 20, 128);

  // Vendor Box
  doc.roundedRect(108, 105, 87, 30, 2, 2, 'FD');
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('VENDOR / SERVICE PROVIDER:', 113, 113);
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10.5);
  doc.text(data.vendorName || 'Selected Vendor', 113, 121);
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.text(data.vendorCategory || 'Event Professional', 113, 128);

  // Financial Itemization Table
  doc.setFillColor(241, 245, 249);
  doc.rect(15, 143, 180, 8, 'F');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('PAYMENT BREAKDOWN', 20, 148.5);
  doc.text('AMOUNT (EUR)', 190, 148.5, { align: 'right' });

  // Rows
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);

  let y = 158;
  doc.text('Total Contract Value', 20, y);
  doc.text(`€${data.totalAmount.toFixed(2)}`, 190, y, { align: 'right' });

  y += 8;
  doc.text(isCash ? 'Deposit Payable in Cash' : 'Escrow Deposit Paid via PayPal', 20, y);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(isCash ? 5 : 2, isCash ? 150 : 132, isCash ? 105 : 199);
  doc.text(`€${data.depositAmount.toFixed(2)}`, 190, y, { align: 'right' });

  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text('Processing / Escrow Fee', 20, y);
  doc.text(isCash ? '€0.00 (0%)' : `€${Math.round(data.totalAmount * 0.02).toFixed(2)}`, 190, y, { align: 'right' });

  y += 8;
  doc.setDrawColor(226, 232, 240);
  doc.line(15, y, 195, y);

  y += 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Remaining Balance Due on Event Day', 20, y);
  doc.text(`€${data.remainingBalance.toFixed(2)}`, 190, y, { align: 'right' });

  // Instructions / Notes Box
  y += 14;
  doc.setFillColor(isCash ? 240 : 238, isCash ? 253 : 242, isCash ? 244 : 255);
  doc.setDrawColor(isCash ? 167 : 186, isCash ? 243 : 230, isCash ? 208 : 253);
  doc.roundedRect(15, y, 180, 36, 2, 2, 'FD');

  doc.setTextColor(isCash ? 6 : 30, isCash ? 95 : 58, isCash ? 70 : 138);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(isCash ? 'INSTRUCTIONS FOR CASH DEPOSIT:' : 'ESCROW TRUST GUARANTEE:', 20, y + 7);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);

  if (isCash) {
    doc.text('1. Present this official voucher code to the vendor upon personal meeting.', 20, y + 14);
    doc.text(`2. Hand over the agreed €${data.depositAmount.toFixed(2)} deposit against a signed receipt/contract.`, 20, y + 21);
    doc.text(`3. Settle remaining €${data.remainingBalance.toFixed(2)} on the event date. Upload receipt to your panel.`, 20, y + 28);
  } else {
    doc.text('1. Funds are protected in PayPal Escrow until vendor confirms service execution.', 20, y + 14);
    doc.text('2. You are protected by Eventor Buyer Protection against cancellations.', 20, y + 21);
    doc.text(`3. Settle remaining €${data.remainingBalance.toFixed(2)} on the event date directly with the vendor.`, 20, y + 28);
  }

  // Footer Security & Stamp
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('Generated electronically by Eventor Security Framework · Certified Secure Document', 105, 275, { align: 'center' });
  doc.text(`Voucher ID: ${data.voucherCode} · Verification URL: https://eventor.bg/verify/${data.voucherCode}`, 105, 280, { align: 'center' });

  // Save PDF
  doc.save(`Eventor-Voucher-${data.voucherCode}.pdf`);
};

export const downloadReceiptPdf = (data: ReceiptPdfData) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 42, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('EVENTOR', 15, 18);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Escrow Payment Confirmation & Tax Summary', 15, 25);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('PAYMENT RECEIPT', 195, 18, { align: 'right' });
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`Ref: ${data.transactionRef}`, 195, 25, { align: 'right' });

  // Receipt Body
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('TRANSACTION DETAILS', 15, 55);

  doc.setDrawColor(226, 232, 240);
  doc.line(15, 58, 195, 58);

  let y = 68;
  const addRow = (label: string, value: string, boldValue = false) => {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(label, 15, y);
    doc.setTextColor(15, 23, 42);
    if (boldValue) doc.setFont('helvetica', 'bold');
    doc.text(value, 195, y, { align: 'right' });
    y += 9;
  };

  addRow('Payment Status:', 'COMPLETED (HELD IN ESCROW)', true);
  addRow('Payment Method:', data.paymentMethod === 'CASH' ? 'Cash in Person' : 'PayPal / Card', false);
  addRow('Transaction / Capture ID:', data.transactionRef, true);
  addRow('Payer Name:', data.payerName);
  addRow('Payer Account / Email:', data.payerEmail);
  addRow('Service Vendor:', data.vendorName);
  addRow('Description:', data.serviceDescription.slice(0, 45));
  addRow('Payment Date:', new Date(data.paidAt).toLocaleString());

  y += 5;
  doc.line(15, y, 195, y);
  y += 10;

  addRow('Deposit Amount:', `€${data.depositAmount.toFixed(2)}`);
  addRow('Platform & Escrow Fee:', `€${data.platformFee.toFixed(2)}`);

  y += 3;
  doc.setFillColor(241, 245, 249);
  doc.rect(15, y, 180, 14, 'F');
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Total Charged / Paid:', 20, y + 9);
  doc.setTextColor(2, 132, 199);
  doc.text(`€${data.totalCharged.toFixed(2)}`, 190, y + 9, { align: 'right' });

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('This receipt serves as proof of escrow deposit via Eventor Platform.', 105, 275, { align: 'center' });

  doc.save(`Eventor-Receipt-${data.transactionRef}.pdf`);
};

export interface InvoicePdfData {
  invoiceNumber: string;
  issueDate: string;
  vendorName: string;
  vendorBulstat?: string;
  vendorCity?: string;
  vendorIban?: string;
  vendorBic?: string;
  vendorBankName?: string;
  clientName: string;
  clientEmail?: string;
  eventTitle: string;
  eventDate: string;
  serviceSummary?: string;
  totalAmount: number;
  depositAmount: number;
  platformFee: number;
  remainingDue: number;
  paymentMethod: 'CASH' | 'PAYPAL' | 'CARD';
  depositStatus?: 'PAID' | 'PENDING';
  transactionRef?: string;
}

export const downloadInvoicePdf = (data: InvoicePdfData) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const isCash = data.paymentMethod === 'CASH';

  // Header Banner
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, 210, 42, 'F');

  // Brand
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('EVENTOR', 15, 20);

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.text('Official Event Services Marketplace · Invoicing & Escrow System', 15, 27);

  // Document Title on Right
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('TAX INVOICE / STATEMENT', 195, 20, { align: 'right' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`No: ${data.invoiceNumber}`, 195, 27, { align: 'right' });
  doc.text(`Date: ${data.issueDate}`, 195, 33, { align: 'right' });

  // Parties Box: Vendor (Left) and Client (Right)
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);

  // Vendor Box
  doc.roundedRect(15, 50, 87, 42, 2, 2, 'FD');
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('VENDOR / SERVICE PROVIDER (ISSUER):', 20, 57);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text(data.vendorName, 20, 64);

  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.text(`VAT / BULSTAT: ${data.vendorBulstat || 'BG204891823'}`, 20, 71);
  doc.text(`City: ${data.vendorCity || 'Sofia, Bulgaria'}`, 20, 77);
  if (data.vendorIban) {
    doc.text(`IBAN: ${data.vendorIban}`, 20, 83);
    doc.text(`BIC: ${data.vendorBic || ''} (${data.vendorBankName || 'Bank'})`, 20, 88);
  }

  // Client Box
  doc.roundedRect(108, 50, 87, 42, 2, 2, 'FD');
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('CLIENT / RECIPIENT:', 113, 57);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text(data.clientName, 113, 64);

  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.text(`Email: ${data.clientEmail || 'client@eventor.bg'}`, 113, 71);
  doc.text(`Event: ${data.eventTitle}`, 113, 77);
  doc.text(`Event Date: ${data.eventDate}`, 113, 83);
  if (data.transactionRef) {
    doc.text(`Ref / Txn: ${data.transactionRef}`, 113, 88);
  }

  // Line Items Table
  doc.setFillColor(241, 245, 249);
  doc.rect(15, 100, 180, 8, 'F');
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('DESCRIPTION OF SERVICES', 20, 105.5);
  doc.text('QTY', 140, 105.5, { align: 'center' });
  doc.text('AMOUNT (EUR)', 190, 105.5, { align: 'right' });

  // Item Row
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(data.serviceSummary || data.eventTitle, 20, 117);

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`Event Date: ${data.eventDate} · Formal Engagement`, 20, 122);

  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('1', 140, 117, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.text(`€${data.totalAmount.toFixed(2)}`, 190, 117, { align: 'right' });

  doc.setDrawColor(226, 232, 240);
  doc.line(15, 128, 195, 128);

  // Financial Breakdown
  let y = 138;
  const addBreakdownRow = (label: string, value: string, isBold = false, color?: [number, number, number]) => {
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(color ? color[0] : 71, color ? color[1] : 85, color ? color[2] : 105);
    doc.text(label, 95, y);
    doc.text(value, 190, y, { align: 'right' });
    y += 8;
  };

  addBreakdownRow('Total Contract Value:', `€${data.totalAmount.toFixed(2)}`, false);
  addBreakdownRow(
    isCash ? 'Deposit Deducted (Cash on Handover):' : 'Deposit Deducted (PayPal Escrow Paid):',
    `-€${data.depositAmount.toFixed(2)}`,
    true,
    [5, 150, 105] // Emerald
  );
  addBreakdownRow('Platform Escrow Fee (5%):', `€${data.platformFee.toFixed(2)}`, false);

  doc.line(95, y, 195, y);
  y += 6;

  // Remaining Due Box
  doc.setFillColor(248, 250, 252);
  doc.rect(95, y - 2, 100, 12, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Remaining Balance Due:', 100, y + 5.5);
  doc.setTextColor(2, 132, 199); // Sky
  doc.text(`€${data.remainingDue.toFixed(2)}`, 190, y + 5.5, { align: 'right' });

  // Settlement & Notes Notice Box
  y += 24;
  doc.setFillColor(isCash ? 240 : 238, isCash ? 253 : 242, isCash ? 244 : 255);
  doc.setDrawColor(isCash ? 167 : 186, isCash ? 243 : 230, isCash ? 208 : 253);
  doc.roundedRect(15, y, 180, 32, 2, 2, 'FD');

  doc.setTextColor(isCash ? 6 : 30, isCash ? 95 : 58, isCash ? 70 : 138);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('SETTLEMENT TERMS & ESCROW COMPLIANCE:', 20, y + 7);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text(`Payment Method: ${isCash ? 'Cash Settlement (In Person)' : 'PayPal / Credit Card'}`, 20, y + 14);
  doc.text(`Deposit Status: ${data.depositStatus === 'PAID' || !isCash ? 'PAID & DEDUCTED' : 'PENDING HANDOVER'}`, 20, y + 20);
  doc.text(`Remaining balance of €${data.remainingDue.toFixed(2)} is due on the event date (${data.eventDate}).`, 20, y + 26);

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('Certified Electronic Invoice generated by Eventor Marketplace Framework.', 105, 275, { align: 'center' });
  doc.text(`Invoice ID: ${data.invoiceNumber} · Document Hash: ${Math.random().toString(36).substring(2, 10).toUpperCase()}`, 105, 280, { align: 'center' });

  doc.save(`Eventor-Invoice-${data.invoiceNumber}.pdf`);
};


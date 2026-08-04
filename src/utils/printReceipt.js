export function printFeeReceipt({ fee, student, instituteName }) {
  const payable = Math.max(0, Number(fee.amount || 0) + Number(fee.fine || 0) - Number(fee.discount || 0));
  const win = window.open('', '_blank', 'width=480,height=640');
  if (!win) return;

  win.document.write(`<!DOCTYPE html>
<html>
<head>
<title>Receipt ${fee.receiptNumber || ''}</title>
<meta charset="utf-8" />
<style>
  body { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #0b0b0b; padding: 32px; }
  h1 { font-size: 18px; margin: 0 0 4px; }
  .sub { color: #52514e; font-size: 13px; margin-bottom: 24px; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  td { padding: 8px 0; border-bottom: 1px solid #e1e0d9; }
  td:first-child { color: #52514e; }
  td:last-child { text-align: right; font-weight: 600; }
  .total td { border-bottom: none; border-top: 2px solid #0b0b0b; font-size: 16px; padding-top: 12px; }
  .footer { margin-top: 32px; font-size: 12px; color: #898781; text-align: center; }
  @media print { body { padding: 0; } }
</style>
</head>
<body>
  <h1>${instituteName || 'Institute'}</h1>
  <p class="sub">Fee Payment Receipt</p>
  <table>
    <tr><td>Receipt No.</td><td>${fee.receiptNumber || '—'}</td></tr>
    <tr><td>Student</td><td>${student?.firstName || ''} ${student?.lastName || ''}</td></tr>
    <tr><td>Roll No.</td><td>${student?.rollNumber || '—'}</td></tr>
    <tr><td>Fee</td><td>${fee.feeStructure?.name || ''}${fee.installmentNo ? ` (Installment ${fee.installmentNo})` : ''}</td></tr>
    <tr><td>Paid On</td><td>${fee.paidDate ? new Date(fee.paidDate).toLocaleDateString() : '—'}</td></tr>
    <tr><td>Original Amount</td><td>${Number(fee.amount || 0).toLocaleString()} PKR</td></tr>
    ${Number(fee.discount || 0) > 0 ? `<tr><td>Discount</td><td>-${Number(fee.discount).toLocaleString()} PKR</td></tr>` : ''}
    ${Number(fee.fine || 0) > 0 ? `<tr><td>Fine</td><td>+${Number(fee.fine).toLocaleString()} PKR</td></tr>` : ''}
    <tr class="total"><td>Amount Paid</td><td>${payable.toLocaleString()} PKR</td></tr>
  </table>
  <p class="footer">Computer-generated receipt — no signature required</p>
  <script>window.onload = () => window.print();</script>
</body>
</html>`);
  win.document.close();
}

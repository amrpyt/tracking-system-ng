// Arabic field labels for activity log entries
// Covers all checkpoint fields for both permit types

export const FIELD_LABELS: Record<string, string> = {
  // Device permit - Insurance
  insuranceSubmit: 'تقديم التأمين',
  insuranceReceive: 'استلام التأمين',
  insuranceDate: 'تاريخ تقديم التأمين',
  insurancePayment: 'دفع رسوم التأمين',

  // Device permit - Water meter
  waterMeterSubmit: 'تقديم عداد المياه',
  waterMeterPayment: 'دفع عداد المياه',

  // Device permit - Supervision
  supervisionSubmit: 'تقديم الإشراف',
  supervisionReceive: 'استلام الإشراف',
  supervisionExport: 'تصدير الإشراف',

  // Device permit - Mining
  miningSubmit: 'تقديم التعدين',
  miningPayment: 'دفع رسوم التعدين',

  // Device permit - Financials
  totalExpense: 'إجمالي المصروفات',
  paidToOffice: 'المدفوع للمكتب',
  amountDue: 'المبلغ المستحق',

  // Excavation permit
  submission: 'التقديم',
  feePayment: 'دفع الرسوم',
  supervisionSubmit: 'تقديم الإشراف',
};
export const DEFAULT_TAX_CONFIG = {
  depositPercentage: 30, // Default 30% payment requested by admin
  taxes: [
    { id: 'cgst', name: 'CGST', rate: 1.5, type: 'percent' },
    { id: 'sgst', name: 'SGST', rate: 1.5, type: 'percent' },
    { id: 'making', name: 'Making Charges (STMR)', rate: 6.0, type: 'percent' },
    { id: 'hallmark', name: 'BIS Hallmarking Fee', rate: 250, type: 'fixed' }
  ]
};

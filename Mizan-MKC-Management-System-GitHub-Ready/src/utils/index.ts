import { Role } from '@/types/index';

export function formatCurrency(amount: number, currency: 'ETB' | 'USD' = 'ETB'): string {
  if (currency === 'USD') {
    const usd = amount / 120;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(usd);
  }
  return `ETB ${new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(amount)}`;
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent = [
    headers.map(escape).join(','),
    ...rows.map((row) => row.map(escape).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function canAccessFinance(role: Role): boolean {
  return role === 'Admin' || role === 'Church Leaders';
}

export function canEditFinance(role: Role): boolean {
  return role === 'Admin';
}

export function canManageAdminModules(role: Role): boolean {
  return role === 'Admin' || role === 'Church Leaders';
}

export function canViewPastoralPrayers(role: Role): boolean {
  return role === 'Admin' || role === 'Church Leaders';
}

export function canViewMinistryPrayers(role: Role): boolean {
  return role === 'Admin' || role === 'Church Leaders' || role === 'Ministry Members';
}

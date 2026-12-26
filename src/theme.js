export const colors = {
  brand: '#006fc7',
  brandDark: '#0158a1',
  brandSoft: '#f0f7ff',
  ink: '#0f172a',
  muted: '#64748b',
  subtle: '#94a3b8',
  line: '#e2e8f0',
  bg: '#f8fafc',
  card: '#ffffff',
  danger: '#dc2626',
  success: '#059669',
  warning: '#d97706',
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
};

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(amount) || 0);
}

export function apiError(err, fallback = 'Something went wrong') {
  return err?.response?.data?.message || err?.message || fallback;
}

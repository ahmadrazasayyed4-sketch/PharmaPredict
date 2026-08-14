export const formatCurrency = (value, currency = 'INR') => {
  // Use Indian locale and Rupee symbol by default
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(value);
  } catch (e) {
    return value;
  }
};

export const formatDate = (value) => {
  const date = new Date(value);
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

export const statusBadge = (status) => {
  switch (status) {
    case 'Low Stock':
      return 'badge bg-warning text-dark';
    case 'Out of Stock':
      return 'badge bg-danger';
    case 'Expired':
      return 'badge bg-danger';
    case 'Expiring Soon':
      return 'badge bg-warning text-dark';
    case 'Safe':
      return 'badge bg-success';
    default:
      return 'badge bg-secondary';
  }
};

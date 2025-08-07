// frontend/src/utils/helpers.js
export const formatPrice = (price) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(price);
};

export const getPropertyTypeIcon = (type) => {
  switch (type) {
    case 'House':
      return '🏠';
    case 'Apartment':
      return '🏢';
    case 'Studio':
      return '🛋️';
    case 'Condo':
      return 'PropertyParams';
    default:
      return 'PropertyParams';
  }
};
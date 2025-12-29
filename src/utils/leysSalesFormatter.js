/**
 * Leysco Sales Formatter Utility
 * Formats currency values according to Leysco specific format
 */

/**
 * Formats currency value to Leysco format: KES 10,000.00 /=
 * @param {number} amount - The amount to format
 * @param {string} currency - Currency code (default: KES)
 * @returns {string} Formatted currency string
 */
export function leysSalesFormatter(amount, currency = 'KES') {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return `${currency} 0.00 /=`;
  }

  // Format number with thousand separators and 2 decimal places
  const formattedAmount = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  // Return in Leysco format: KES 10,000.00 /=
  return `${currency} ${formattedAmount} /=`;
}

/**
 * Formats currency value to regular format: 10,000.00 KES
 * @param {number} amount - The amount to format
 * @param {string} currency - Currency code (default: KES)
 * @returns {string} Formatted currency string
 */
export function regularCurrencyFormatter(amount, currency = 'KES') {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return `0.00 ${currency}`;
  }

  const formattedAmount = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  return `${formattedAmount} ${currency}`;
}



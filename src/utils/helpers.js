/**
 * Debounce function - retrasa la ejecución de una función
 * @param {Function} func - Función a ejecutar
 * @param {number} wait - Tiempo de espera en ms
 * @returns {Function} - Función debounced
 */
export const debounce = (func, wait = 300) => {
  let timeout;

  const debounced = function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };

    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };

  // Method to cancel debounce
  debounced.cancel = () => {
    clearTimeout(timeout);
  };

  return debounced;
};

/**
 * Previene el scroll del body
 * @param {boolean} prevent - True para prevenir, false para permitir
 */
export const preventBodyScroll = (prevent = true) => {
  if (prevent) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
  }
};

const b = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const link = (p = '') => b + p.replace(/^\//, '');

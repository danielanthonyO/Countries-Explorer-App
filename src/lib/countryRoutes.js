export const slugifyCountryName = (countryName = '') =>
  countryName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');

export const getCountryDetailHref = (country = {}) => {
  const code = (country.cca3 || country.code || '').toLowerCase();
  const slug = slugifyCountryName(country.name?.common || country.country_name || 'country');
  return `/countries/${slug}${code ? `-${code}` : ''}`;
};

export const getCountryCodeFromParam = (value = '') => {
  const match = value.toLowerCase().match(/-([a-z]{3})$/);
  return match?.[1]?.toUpperCase() || null;
};

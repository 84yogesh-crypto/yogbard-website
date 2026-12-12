const stores = new Map();
for (const row of document.querySelectorAll('tr[data-countries]')) {
  for (const country of row.dataset.countries.split(' ')) {
    stores.set(country, row);
  }
}

// Amazon.in Kindle purchases end after February 26, 2027 (India time).
if (Date.now() >= Date.parse('2027-02-27T00:00:00+05:30')) {
  const india = stores.get('IN').querySelector('[data-edition="kindle"]');
  const us = stores.get('US').querySelector('[data-edition="kindle"]');
  india.href = us.href;
  india.textContent = us.textContent;
}

function storeForCountry(country) {
  const language = navigator.language.split('-')[0];
  if ((country === 'CH' || country === 'LU') && language === 'fr') return stores.get('FR');
  if (country === 'CH' && language === 'it') return stores.get('IT');
  return stores.get(country) || stores.get('US');
}

async function openLocalEdition(edition) {
  const status = document.querySelector('#routing-status');
  const manual = document.querySelector('#manual-option');
  const table = document.querySelector('.stores table');
  const request = new AbortController();
  const timeout = setTimeout(() => request.abort(), 2500);
  manual.querySelector('a').addEventListener('click', () => request.abort(), { once: true });
  status.textContent = 'Finding your Amazon store…';
  status.hidden = false;
  manual.hidden = false;
  table.hidden = true;

  try {
    const response = await fetch('https://api.country.is/', {
      signal: request.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      cache: 'no-store'
    });
    if (!response.ok) throw new Error('Country lookup unavailable');
    const { country } = await response.json();
    if (typeof country !== 'string' || !/^[A-Z]{2}$/.test(country)) {
      throw new Error('Country unavailable');
    }
    const row = storeForCountry(country);
    const link = row.querySelector('[data-edition="' + edition + '"]');
    window.location.replace(link.href);
  } catch {
    status.textContent = 'Choose your store below to continue to Amazon.';
    manual.hidden = true;
    table.hidden = false;
  } finally {
    clearTimeout(timeout);
  }
}

const edition = new URLSearchParams(window.location.search).get('edition');
if (edition === 'paperback' || edition === 'kindle') {
  openLocalEdition(edition);
}

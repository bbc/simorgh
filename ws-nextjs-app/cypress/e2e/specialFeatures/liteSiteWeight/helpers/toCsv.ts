type CsvValue = string | number | undefined;

const escapeValue = (value: CsvValue) => {
  const text = `${value ?? ''}`;

  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export default (rows: Record<string, CsvValue>[]) => {
  if (!rows.length) return '';

  const headers = Object.keys(rows[0]);

  return [
    headers.map(escapeValue).join(','),
    ...rows.map(row =>
      headers.map(header => escapeValue(row[header])).join(','),
    ),
  ].join('\n');
};

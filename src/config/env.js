function positiveInteger(name, fallback, max = 65535) {
  const text = process.env[name] ?? String(fallback);
  const number = Number(text);
  if (!/^\d+$/.test(text) || !Number.isSafeInteger(number) || number < 1 || number > max) {
    throw new Error(`A variável ${name} deve ser um inteiro entre 1 e ${max}.`);
  }
  return number;
}

export const env = {
  port: positiveInteger('PORT', 3000),
  host: process.env.HOST || '127.0.0.1',
  database: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: positiveInteger('DB_PORT', 3307),
    user: process.env.DB_USER || 'flix_app',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_NAME || 'unifecaf_flix',
  },
};

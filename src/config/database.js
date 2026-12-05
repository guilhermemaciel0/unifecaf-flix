import mysql from 'mysql2/promise';
import { env } from './env.js';

// O pool reutiliza conexões; as consultas de usuários não aceitam vários comandos SQL.
export const pool = mysql.createPool({
  ...env.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 50,
  connectTimeout: 5000,
  charset: 'utf8mb4',
  dateStrings: true,
  multipleStatements: false,
  // MySQL 8 usa caching_sha2_password. A troca de chave é permitida só no loopback.
  allowPublicKeyRetrieval: ['127.0.0.1', 'localhost', '::1'].includes(env.database.host),
});

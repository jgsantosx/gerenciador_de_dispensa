// Cria o banco (se não existir), aplica db/schema.sql e cadastra unidades e categorias padrão.
// Pode rodar várias vezes: não duplica nada.
import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';
import { dbConfig } from './db.js';

const UNITS: [name: string, short: string][] = [
  ['Unidade', 'un'],
  ['Quilograma', 'kg'],
  ['Grama', 'g'],
  ['Litro', 'L'],
  ['Mililitro', 'ml'],
  ['Pacote', 'pct'],
  ['Caixa', 'cx'],
];

const CATEGORIES = ['Mercearia', 'Hortifrúti', 'Carnes', 'Laticínios', 'Bebidas', 'Limpeza', 'Higiene'];

async function main() {
  const { database, ...server } = dbConfig;
  const conn = await mysql.createConnection({ ...server, multipleStatements: true });
  try {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
    await conn.changeUser({ database });

    const schema = await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8');
    await conn.query(schema);

    await conn.query('INSERT IGNORE INTO units (name, short) VALUES ?', [UNITS]);
    await conn.query('INSERT IGNORE INTO categories (name) VALUES ?', [CATEGORIES.map((c) => [c])]);

    console.log(`Banco "${database}" pronto: tabelas criadas, unidades e categorias padrão cadastradas.`);
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error('Falha no seed:', err.message);
  process.exit(1);
});

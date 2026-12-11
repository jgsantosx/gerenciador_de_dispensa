import type { ErrorRequestHandler } from 'express';
import { z, ZodError } from 'zod';

/** Erro com status HTTP; o errorHandler devolve `{ message }` com esse status. */
export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Valida o `:id` da URL. */
export const idParam = z.coerce.number().int().positive({ message: 'id inválido' });

// Erros do MySQL que são culpa da requisição, não do servidor
const MYSQL_ERRORS: Record<string, [status: number, message: string]> = {
  ER_DUP_ENTRY: [409, 'Já existe um registro com esse nome.'],
  ER_NO_REFERENCED_ROW_2: [400, 'Referência inválida: a unidade, categoria ou item informado não existe.'],
  ER_ROW_IS_REFERENCED_2: [409, 'Não dá para excluir: o registro está em uso.'],
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({
      message: 'Dados inválidos',
      issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
    return;
  }
  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message });
    return;
  }
  const mysqlError = MYSQL_ERRORS[err?.code];
  if (mysqlError) {
    res.status(mysqlError[0]).json({ message: mysqlError[1] });
    return;
  }
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ message: 'JSON inválido' });
    return;
  }
  console.error(err);
  res.status(500).json({ message: 'Erro interno no servidor' });
};

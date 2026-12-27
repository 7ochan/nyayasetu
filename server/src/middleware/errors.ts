import type { ErrorRequestHandler, RequestHandler } from 'express';
import { HttpError } from '../lib/http.ts';

export const apiNotFound: RequestHandler = (req) => {
  throw new HttpError(404, `No API endpoint at ${req.method} ${req.originalUrl.split('?')[0]}.`);
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: { message: error.message, fields: error.fields } });
    return;
  }
  // Malformed or oversized bodies are reported by express.json() with a 4xx status.
  if (typeof error?.status === 'number' && error.status >= 400 && error.status < 500) {
    res.status(error.status).json({ error: { message: 'The request could not be read.' } });
    return;
  }
  console.error(error);
  res.status(500).json({ error: { message: 'Something went wrong on our side. Please try again.' } });
};

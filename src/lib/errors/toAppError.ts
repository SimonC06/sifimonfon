import { AppError, NetworkError, NotFoundError, UnauthorizedError, UnknownError, ValidationError } from './appError';

const SUPABASE_ERROR_CODE_MAP: Record<string, new (message?: string, options?: ErrorOptions) => AppError> = {
  PGRST116: NotFoundError,
  '23505': ValidationError,
  '42501': UnauthorizedError,
};

function hasErrorCode(error: unknown): error is { code: string; message?: string } {
  return typeof error === 'object' && error !== null && typeof (error as { code?: unknown }).code === 'string';
}

/**
 * Traduit une erreur brute Supabase/Postgrest en AppError. Les repositories
 * doivent toujours passer par ici avant de throw — aucun type Supabase ne
 * doit traverser la couche data/.
 */
export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;

  if (hasErrorCode(error)) {
    const ErrorClass = SUPABASE_ERROR_CODE_MAP[error.code];
    if (ErrorClass) return new ErrorClass(error.message, { cause: error });
  }

  if (error instanceof TypeError) {
    return new NetworkError(undefined, { cause: error });
  }

  return new UnknownError(undefined, { cause: error });
}

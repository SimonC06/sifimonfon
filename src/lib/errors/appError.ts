export abstract class AppError extends Error {
  abstract readonly code: string;

  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = new.target.name;
  }
}

export class NotFoundError extends AppError {
  readonly code = 'NOT_FOUND';
  constructor(message = 'Ressource introuvable', options?: ErrorOptions) {
    super(message, options);
  }
}

export class UnauthorizedError extends AppError {
  readonly code = 'UNAUTHORIZED';
  constructor(message = 'Non autorisé', options?: ErrorOptions) {
    super(message, options);
  }
}

export class ValidationError extends AppError {
  readonly code = 'VALIDATION';
  constructor(message = 'Données invalides', options?: ErrorOptions) {
    super(message, options);
  }
}

export class NetworkError extends AppError {
  readonly code = 'NETWORK';
  constructor(message = 'Problème de connexion', options?: ErrorOptions) {
    super(message, options);
  }
}

export class UnknownError extends AppError {
  readonly code = 'UNKNOWN';
  constructor(message = 'Erreur inattendue', options?: ErrorOptions) {
    super(message, options);
  }
}

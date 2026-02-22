export const ErrorCodes = {
  // Authentication errors
  AUTH_INVALID_CREDENTIALS: 'AUTH_001',
  AUTH_TOKEN_EXPIRED: 'AUTH_002',
  AUTH_TOKEN_INVALID: 'AUTH_003',
  AUTH_UNAUTHORIZED: 'AUTH_004',
  AUTH_FORBIDDEN: 'AUTH_005',

  // Validation errors
  VALIDATION_FAILED: 'VAL_001',
  VALIDATION_EMAIL_INVALID: 'VAL_002',
  VALIDATION_PHONE_INVALID: 'VAL_003',

  // Resource errors
  RESOURCE_NOT_FOUND: 'RES_001',
  RESOURCE_ALREADY_EXISTS: 'RES_002',
  RESOURCE_CONFLICT: 'RES_003',

  // Service errors
  SERVICE_UNAVAILABLE: 'SVC_001',
  SERVICE_TIMEOUT: 'SVC_002',
  SERVICE_ERROR: 'SVC_003',

  // Rate limiting errors
  RATE_LIMIT_EXCEEDED: 'RATE_001',

  // Server errors
  INTERNAL_SERVER_ERROR: 'ERR_001',
  DATABASE_ERROR: 'ERR_002',
  EXTERNAL_SERVICE_ERROR: 'ERR_003',
};

export const ErrorMessages: Record<string, string> = {
  [ErrorCodes.AUTH_INVALID_CREDENTIALS]: 'Invalid credentials',
  [ErrorCodes.AUTH_TOKEN_EXPIRED]: 'Token has expired',
  [ErrorCodes.AUTH_TOKEN_INVALID]: 'Invalid token',
  [ErrorCodes.AUTH_UNAUTHORIZED]: 'Unauthorized access',
  [ErrorCodes.AUTH_FORBIDDEN]: 'Forbidden access',
  [ErrorCodes.VALIDATION_FAILED]: 'Validation failed',
  [ErrorCodes.VALIDATION_EMAIL_INVALID]: 'Invalid email format',
  [ErrorCodes.VALIDATION_PHONE_INVALID]: 'Invalid phone format',
  [ErrorCodes.RESOURCE_NOT_FOUND]: 'Resource not found',
  [ErrorCodes.RESOURCE_ALREADY_EXISTS]: 'Resource already exists',
  [ErrorCodes.RESOURCE_CONFLICT]: 'Resource conflict',
  [ErrorCodes.SERVICE_UNAVAILABLE]: 'Service unavailable',
  [ErrorCodes.SERVICE_TIMEOUT]: 'Service timeout',
  [ErrorCodes.SERVICE_ERROR]: 'Service error',
  [ErrorCodes.RATE_LIMIT_EXCEEDED]: 'Rate limit exceeded',
  [ErrorCodes.INTERNAL_SERVER_ERROR]: 'Internal server error',
  [ErrorCodes.DATABASE_ERROR]: 'Database error',
  [ErrorCodes.EXTERNAL_SERVICE_ERROR]: 'External service error',
};

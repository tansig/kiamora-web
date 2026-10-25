import { ErrorHandler, Injectable } from '@angular/core';

/**
 * Last-resort error handler. Logs a stable prefix without exposing tokens,
 * session payloads or personal data (SECURITY.md, mandatory control 10).
 */
@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  handleError(error: unknown): void {
    console.error('[Kiamora] Unhandled application error:', error);
  }
}

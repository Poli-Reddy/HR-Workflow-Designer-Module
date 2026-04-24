/**
 * MSW Browser Worker — used in development.
 * Intercepts all fetch() calls in the browser and routes them
 * through our handlers for a seamless mock API experience.
 */

import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

export const worker = setupWorker(...handlers);

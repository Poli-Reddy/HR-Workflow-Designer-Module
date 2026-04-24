/**
 * MSW Node Server — used in Vitest tests.
 * Same handlers as browser, but using the node adapter.
 */

import { setupServer } from 'msw/node';
import { handlers } from './handlers';

export const server = setupServer(...handlers);

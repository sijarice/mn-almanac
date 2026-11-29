// Adds DOM matchers such as toBeInTheDocument() and toBeDisabled() to Vitest's expect.
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Unmount whatever a test rendered and start the next test with empty storage.
afterEach(() => {
  cleanup();
  localStorage.clear();
});

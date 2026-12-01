import { createDefaultPreset } from 'ts-jest';

const tsJestTransformCfg = createDefaultPreset().transform;

// NFR-05 requires OVER 50% coverage; 51% is the enforced minimum.
// Raise this threshold toward 75% as the suite grows.
export default {
  preset: 'ts-jest',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testEnvironment: 'jest-environment-jsdom',
  transform: { ...tsJestTransformCfg },
  collectCoverage: true,
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/__tests__/**',
    '!src/main.tsx',
    '!src/components/TestLink*.tsx',
    '!src/components/VideoGrid.tsx',
  ],
  coverageReporters: ['text-summary', 'json-summary', 'lcov', 'html'],
  coverageThreshold: {
    global: {
      branches: 51,
      functions: 51,
      lines: 51,
      statements: 51,
    },
  },
};

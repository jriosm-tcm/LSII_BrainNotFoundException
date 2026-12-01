import { createDefaultPreset } from 'ts-jest';

const tsJestTransformCfg = createDefaultPreset().transform;

// NFR-05 requires over 50% coverage; enforce a 51% minimum for
// statements, functions and lines. Track branch coverage without a separate gate.
export default {
  preset: 'ts-jest',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^.+\\.(css|less|scss|sass)$': '<rootDir>/test/styleMock.js',
  },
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
      functions: 51,
      lines: 51,
      statements: 51,
    },
  },
};

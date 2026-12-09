const { createDefaultPreset } = require('ts-jest');

const tsJestTransformCfg = createDefaultPreset().transform;

// NFR-05 requires over 50% coverage. Enforce stronger regression thresholds
// based on measured coverage (Dec 2026): statements 77.97%, branches 65.12%,
// functions 66.06%, lines 81.83%.
module.exports = {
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
  coverageReporters: ['text', 'text-summary', 'json-summary', 'lcov', 'html'],
  coverageThreshold: {
    global: {
      branches: 60,
      functions: 62,
      lines: 75,
      statements: 73,
    },
  },
};

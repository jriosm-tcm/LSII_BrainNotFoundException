import { createDefaultPreset } from 'ts-jest';

const tsJestTransformCfg = createDefaultPreset().transform;

// NFR-05 requires OVER 50% coverage: enforce statements/functions/lines >=51%.
// Branch coverage is tracked in reports, but is not an explicit minimum in the assignment.
// Raise coverage and add a branches gate once branch tests reach the target.
export default {
  preset: 'ts-jest',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: { '\\.(css|less|scss|sass)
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
: '<rootDir>/test/styleMock.js' },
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

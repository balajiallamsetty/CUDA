export default {
  testEnvironment: 'node',
  transform: {},
  roots: ['<rootDir>/tests'],
  setupFiles: ['<rootDir>/tests/setupEnv.js'],
  testTimeout: 60000,
  moduleNameMapper: {
    '^@vignak/shared$': '<rootDir>/../shared/index.js',
    '^@vignak/shared/(.*)$': '<rootDir>/../shared/$1',
  },
};

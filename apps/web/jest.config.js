/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-preset-angular',
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
  testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/dist/'],
  moduleNameMapper: {
    '@spartan-ng/helm/(.*)': '<rootDir>/src/app/components/ui/$1/src/index.ts',
  },
  transformIgnorePatterns: ['node_modules/(?!.*\\.mjs$|@angular|@spartan-ng|ngx-sonner|@ng-icons)'],
};

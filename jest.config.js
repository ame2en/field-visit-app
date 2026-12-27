module.exports = {
  preset: 'jest-expo',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  clearMocks: true,
  testMatch: ['<rootDir>/__tests__/**/*.test.[jt]s?(x)'],
};

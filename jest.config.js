module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  transformIgnorePatterns: [
    '/node_modules/(?!(camelcase-keys|snakecase-keys|map-obj|quick-lru)/)',
  ],
  collectCoverageFrom: ['**/*.(t|j)s'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  reporters: [
    'default',
    [
      'jest-junit',
      {
        outputFile: '<rootDir>/../junit.xml',
        addFileAttribute: 'true',
      },
    ],
  ],
  moduleNameMapper: {
    '^src/(.*)$': '<rootDir>/$1',
    '^@constants/(.*)$': '<rootDir>/common/constants/$1',
    '^@infrastructure/(.*)$': '<rootDir>/common/infrastructure/$1',
    '^@utils/(.*)$': '<rootDir>/common/utils/$1',
    '^@swagger/dto$': '<rootDir>/common/swagger/dto',
    '^@swagger/(.*)$': '<rootDir>/common/swagger/$1',
    '^@types&interfaces/(.*)$': '<rootDir>/common/types&interfaces/$1',
    '^@models/(.*)$': '<rootDir>/models/$1',
    '^@generatedZod$': '<rootDir>/generated/zod',
    '^@generatedZod/(.*)$': '<rootDir>/generated/zod/$1',
    '^@generatedClient$': '<rootDir>/generated/client',
    '^@generatedClient/(.*)$': '<rootDir>/generated/client/$1',
  },
};

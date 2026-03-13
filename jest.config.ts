module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'jsdom',

    setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
    globals: {
        'import.meta': {
            env: {
                VITE_USE_MOCK: 'false',
                VITE_AVIATION_API_KEY: 'TEST_API_KEY',
            },
        },
    },
    moduleNameMapper: {
        '\\.(jpg|jpeg|png|gif|svg|webp)$': '<rootDir>/__mocks__/fileMock.ts',
        '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
        '^@/shared/utils/env$': '<rootDir>/__mocks__/envMock.ts',
        '^@/(.*)$': '<rootDir>/src/$1',
    },
    transform: {
        '^.+\\.(ts|tsx)$': [
            'ts-jest',
            {
                tsconfig: '<rootDir>/tsconfig.jest.json',
                isolatedModules: true,
            },
        ],
    },
    transformIgnorePatterns: ['node_modules/(?!(react-markdown)/)'],
    verbose: false,
};

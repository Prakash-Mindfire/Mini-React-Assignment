export const isDev = (): boolean => import.meta.env.DEV ?? false;

export const getAviationApiKey = (): string => {
    return import.meta.env.VITE_AVIATION_API_KEY ?? '';
};

export const getUseMock = (): boolean => import.meta.env.VITE_USE_MOCK === 'true';

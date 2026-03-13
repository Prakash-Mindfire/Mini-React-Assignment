import { getAirlineLogoUrl } from '@/shared/utils/getAirlineLogoUrl';

describe('getAirlineLogoUrl', () => {
    it('should return correct logo url for valid iata', () => {
        const result = getAirlineLogoUrl('AI');

        expect(result).toContain('airlines_AI');
        expect(result).toContain('100_100');
        expect(result).toContain('.png');
    });

    it('should convert lowercase iata to uppercase', () => {
        const result = getAirlineLogoUrl('ai');

        expect(result).toContain('airlines_AI');
    });

    it('should return null if iata not provided', () => {
        const result = getAirlineLogoUrl(undefined);

        expect(result).toBeNull();
    });

    it('should return null if empty string', () => {
        const result = getAirlineLogoUrl('');

        expect(result).toBeNull();
    });
});

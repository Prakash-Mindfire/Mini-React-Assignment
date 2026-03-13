import { render, screen, fireEvent } from '@testing-library/react';
import { AirlineLogo } from '@/shared/components/AirlineLogo';
import { AIRLINE_FALLBACK_IMAGES } from '@/constants';

jest.mock('@/shared', () => ({
    useTheme: () => ({
        theme: 'light',
    }),
}));

describe('AirlineLogo', () => {
    it('renders airline logo with correct src', () => {
        render(<AirlineLogo iata="AI" name="Air India" />);

        const img = screen.getByRole('img');

        expect(img).toBeInTheDocument();
        expect(img.getAttribute('src')).toContain('airlines_AI');
    });

    it('uses fallback when iata is missing', () => {
        render(<AirlineLogo iata="" name="Unknown Airline" />);

        const img = screen.getByRole('img');

        expect(img.getAttribute('src')).toBe(AIRLINE_FALLBACK_IMAGES.light);
    });

    it('switches to fallback on image error', () => {
        render(<AirlineLogo iata="AI" name="Air India" />);

        const img = screen.getByRole('img');

        fireEvent.error(img);

        expect(img.getAttribute('src')).toBe(AIRLINE_FALLBACK_IMAGES.light);
    });

    it('uses alt text from name', () => {
        render(<AirlineLogo iata="AI" name="Air India" />);

        const img = screen.getByAltText('Air India');

        expect(img).toBeInTheDocument();
    });
});

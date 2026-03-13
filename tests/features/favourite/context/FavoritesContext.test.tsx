import { renderHook, act, render, screen } from '@testing-library/react';
import { FavoritesProvider, useFavorites } from '@/features/favourite/context/FavoritesContext';
import { mapAviationStackResponse } from '@/features';
import { createRawFlight } from '../../../helpers';
import type { ReactNode } from 'react';

const mockShowToast = jest.fn();

jest.mock('@/shared', () => ({
    ...jest.requireActual('@/shared'),
    useToast: () => ({ showToast: mockShowToast }),
}));

jest.mock('@/deps', () => ({
    ...jest.requireActual('@/deps'),
    createContext: jest.requireActual('react').createContext,
    useContext: jest.requireActual('react').useContext,
    useEffect: jest.requireActual('react').useEffect,
}));

const wrapper = ({ children }: { children: ReactNode }) => <FavoritesProvider>{children}</FavoritesProvider>;

const makeFlight = (iata: string) =>
    mapAviationStackResponse({
        data: [
            createRawFlight({
                flight: { number: '101', iata, icao: 'XXX101', codeshared: null },
            }),
        ],
    })[0];

describe('FavoritesContext', () => {
    beforeEach(() => {
        localStorage.clear();
        mockShowToast.mockClear();
    });

    it('throws when useFavorites is used outside provider', () => {
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
        expect(() => renderHook(() => useFavorites())).toThrow('useFavorites must be used within FavoritesProvider');
        consoleSpy.mockRestore();
    });

    it('initializes with empty favorites', () => {
        const { result } = renderHook(() => useFavorites(), { wrapper });
        expect(result.current.favorites).toEqual([]);
    });

    it('toggleFavorite adds a flight to favorites', () => {
        const { result } = renderHook(() => useFavorites(), { wrapper });
        const flight = makeFlight('AI101');

        act(() => result.current.toggleFavorite(flight));

        expect(result.current.favorites).toHaveLength(1);
        expect(result.current.favorites[0].flight.iata).toBe('AI101');
    });

    it('toggleFavorite removes flight if already favorited', () => {
        const { result } = renderHook(() => useFavorites(), { wrapper });
        const flight = makeFlight('AI101');

        act(() => result.current.toggleFavorite(flight));
        act(() => result.current.toggleFavorite(flight));

        expect(result.current.favorites).toHaveLength(0);
    });

    it("shows 'Added to favorites' toast when adding", () => {
        const { result } = renderHook(() => useFavorites(), { wrapper });

        act(() => result.current.toggleFavorite(makeFlight('AI101')));

        expect(mockShowToast).toHaveBeenCalledWith('Added to favorites', 'success');
    });

    it("shows 'Removed from favorites' toast when removing", () => {
        const { result } = renderHook(() => useFavorites(), { wrapper });
        const flight = makeFlight('AI101');

        act(() => result.current.toggleFavorite(flight));
        mockShowToast.mockClear();
        act(() => result.current.toggleFavorite(flight));

        expect(mockShowToast).toHaveBeenCalledWith('Removed from favorites', 'error');
    });

    it('does nothing when flight has no iata', () => {
        const { result } = renderHook(() => useFavorites(), { wrapper });
        const flight = makeFlight('AI101');
        const invalidFlight = { ...flight, flight: { ...flight.flight, iata: '' } };

        act(() => result.current.toggleFavorite(invalidFlight));

        expect(result.current.favorites).toHaveLength(0);
        expect(mockShowToast).not.toHaveBeenCalled();
    });

    it('isFavorite returns true for favorited flight', () => {
        const { result } = renderHook(() => useFavorites(), { wrapper });

        act(() => result.current.toggleFavorite(makeFlight('AI101')));

        expect(result.current.isFavorite('AI101')).toBe(true);
    });

    it('isFavorite returns false for non-favorited flight', () => {
        const { result } = renderHook(() => useFavorites(), { wrapper });
        expect(result.current.isFavorite('AI101')).toBe(false);
    });

    it('isFavorite returns false after flight is removed', () => {
        const { result } = renderHook(() => useFavorites(), { wrapper });
        const flight = makeFlight('AI101');

        act(() => result.current.toggleFavorite(flight));
        act(() => result.current.toggleFavorite(flight));

        expect(result.current.isFavorite('AI101')).toBe(false);
    });

    it('persists favorites to localStorage', () => {
        const { result } = renderHook(() => useFavorites(), { wrapper });

        act(() => result.current.toggleFavorite(makeFlight('AI101')));

        const stored = JSON.parse(localStorage.getItem('favorites') ?? '[]');
        expect(stored).toHaveLength(1);
        expect(stored[0].flight.iata).toBe('AI101');
    });

    it('loads favorites from localStorage on mount', () => {
        const flight = makeFlight('AI101');
        localStorage.setItem('favorites', JSON.stringify([flight]));

        const { result } = renderHook(() => useFavorites(), { wrapper });

        expect(result.current.favorites).toHaveLength(1);
        expect(result.current.favorites[0].flight.iata).toBe('AI101');
    });

    it('handles corrupted localStorage gracefully', () => {
        localStorage.setItem('favorites', 'not-valid-json{{{');

        const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
        const { result } = renderHook(() => useFavorites(), { wrapper });

        expect(result.current.favorites).toEqual([]);
        consoleSpy.mockRestore();
    });

    it('can store multiple favorites independently', () => {
        const { result } = renderHook(() => useFavorites(), { wrapper });

        act(() => {
            result.current.toggleFavorite(makeFlight('AI101'));
            result.current.toggleFavorite(makeFlight('6E202'));
        });

        expect(result.current.favorites).toHaveLength(2);
        expect(result.current.isFavorite('AI101')).toBe(true);
        expect(result.current.isFavorite('6E202')).toBe(true);
    });

    it('renders children inside provider', () => {
        render(
            <FavoritesProvider>
                <div data-testid="child">child</div>
            </FavoritesProvider>,
        );
        expect(screen.getByTestId('child')).toBeInTheDocument();
    });
});

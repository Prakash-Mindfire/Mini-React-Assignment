import { statusColor } from '@/features';

describe('statusColor', () => {
    it('returns green for active', () => {
        expect(statusColor('active')).toBe('green');
    });

    it('returns orange for delayed', () => {
        expect(statusColor('delayed')).toBe('orange');
    });

    it('returns blue for landed', () => {
        expect(statusColor('landed')).toBe('blue');
    });

    it('returns red for cancelled', () => {
        expect(statusColor('cancelled')).toBe('red');
    });

    it('returns gray for unknown status', () => {
        expect(statusColor('random')).toBe('gray');
    });
});

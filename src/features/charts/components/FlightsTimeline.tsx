import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from '@/deps';
import type { FlightsTimelineProps } from '@/types';
import { useFlightsTimelineData } from '../hooks';
import { STROKES } from '@/constants';

export default function FlightsTimeline({ flights }: FlightsTimelineProps) {
    const data = useFlightsTimelineData(flights);

    return (
        <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data}>
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke={STROKES.flightsTimeline} strokeWidth={2} />
            </LineChart>
        </ResponsiveContainer>
    );
}

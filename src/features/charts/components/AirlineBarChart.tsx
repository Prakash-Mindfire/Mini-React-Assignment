import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from '@/deps';
import type { AirlineBarChartProps } from '@/types';
import { useAirlineChartData } from '../hooks';
import { FILLS } from '@/constants';

export default function AirlineBarChart({ flights, selectedAirline, onSelect }: AirlineBarChartProps) {
    const data = useAirlineChartData(flights);
    const BarChartHeight = 250;

    return (
        <ResponsiveContainer width="100%" height={BarChartHeight}>
            <BarChart data={data}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar
                    dataKey="count"
                    fill={FILLS.airlineBarChart}
                    onClick={(entry) => {
                        if (!entry?.name) return;
                        onSelect(entry.name === selectedAirline ? '' : entry.name);
                    }}
                >
                    {data.map((entry) => (
                        <Cell key={entry.name} opacity={selectedAirline && entry.name !== selectedAirline ? 0.4 : 1} />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
}

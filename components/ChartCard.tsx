
import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell
} from 'recharts';
import type { ChartConfig } from '../types';

interface ChartCardProps {
  config: ChartConfig;
}

const ChartCard: React.FC<ChartCardProps> = ({ config }) => {
  const { title, type, data, keys, colors } = config;

  const renderChart = () => {
    switch (type) {
      case 'Bar':
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
            {keys.xAxis && <XAxis dataKey={keys.xAxis} stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />}
            <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '0.5rem' }}
              labelStyle={{ color: '#cbd5e1' }}
            />
            <Legend wrapperStyle={{ color: '#cbd5e1' }} />
            {keys.data.map((key, index) => (
              <Bar key={key} dataKey={key} fill={colors[index % colors.length]} />
            ))}
          </BarChart>
        );
      case 'Line':
        return (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
            {keys.xAxis && <XAxis dataKey={keys.xAxis} stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />}
            <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }}/>
            <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '0.5rem' }} labelStyle={{ color: '#cbd5e1' }} />
            <Legend wrapperStyle={{ color: '#cbd5e1' }} />
            {keys.data.map((key, index) => (
              <Line key={key} type="monotone" dataKey={key} stroke={colors[index % colors.length]} strokeWidth={2} />
            ))}
          </LineChart>
        );
      case 'Area':
        return (
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
            {keys.xAxis && <XAxis dataKey={keys.xAxis} stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />}
            <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8' }}/>
            <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '0.5rem' }} labelStyle={{ color: '#cbd5e1' }} />
            <Legend wrapperStyle={{ color: '#cbd5e1' }} />
            {keys.data.map((key, index) => (
              <Area key={key} type="monotone" dataKey={key} stroke={colors[index % colors.length]} fill={colors[index % colors.length]} fillOpacity={0.3} />
            ))}
          </AreaChart>
        );
      case 'Pie':
        return (
          <PieChart>
            <Pie
              data={data}
              dataKey={keys.value}
              nameKey={keys.name}
              cx="50%"
              cy="50%"
              outerRadius={100}
              fill="#8884d8"
              labelLine={false}
              label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                return (
                  <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
                    {`${(percent * 100).toFixed(0)}%`}
                  </text>
                );
              }}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '0.5rem' }} />
            <Legend wrapperStyle={{ color: '#cbd5e1' }} />
          </PieChart>
        );
      default:
        return <p className="text-red-400">Unsupported chart type: {type}</p>;
    }
  };

  return (
    <div className="bg-slate-800 p-4 rounded-lg shadow-lg h-96 flex flex-col">
      <h3 className="text-lg font-semibold mb-4 text-slate-200">{title}</h3>
      <div className="flex-grow">
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ChartCard;

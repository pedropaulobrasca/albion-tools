import { useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { formatSilver } from '../../services/sessionStorage';
import { RESOURCE_TYPES } from '../../data/refining';

export default function SessionChart({ sessions }) {
  const [chartType, setChartType] = useState('evolution'); // 'evolution' ou 'byResource'

  if (!sessions || sessions.length === 0) return null;

  // Dados para gráfico de evolução (últimas 20 sessões)
  const evolutionData = sessions
    .slice(0, 20)
    .reverse()
    .map((s, i) => ({
      index: i + 1,
      profit: s.profit || 0,
      date: new Date(s.endTime).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      type: s.type,
      resource: s.details?.resourceType ? RESOURCE_TYPES[s.details.resourceType]?.name : 'Rápida'
    }));

  // Lucro acumulado
  let accumulated = 0;
  const accumulatedData = evolutionData.map(d => {
    accumulated += d.profit;
    return { ...d, accumulated };
  });

  // Dados por recurso
  const resourceData = Object.entries(
    sessions.reduce((acc, s) => {
      if (s.details?.resourceType) {
        const resource = s.details.resourceType;
        acc[resource] = (acc[resource] || 0) + (s.profit || 0);
      } else {
        acc['quick'] = (acc['quick'] || 0) + (s.profit || 0);
      }
      return acc;
    }, {})
  ).map(([key, value]) => ({
    name: key === 'quick' ? 'Sessões Rápidas' : RESOURCE_TYPES[key]?.name || key,
    profit: value
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="chart-tooltip">
          <p className="tooltip-date">{data.date}</p>
          <p className="tooltip-resource">{data.resource}</p>
          <p className={`tooltip-profit ${data.profit >= 0 ? 'positive' : 'negative'}`}>
            Lucro: {data.profit >= 0 ? '+' : ''}{formatSilver(data.profit)}
          </p>
          {data.accumulated !== undefined && (
            <p className="tooltip-accumulated">
              Total: {data.accumulated >= 0 ? '+' : ''}{formatSilver(data.accumulated)}
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  const ResourceTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="chart-tooltip">
          <p className="tooltip-resource">{data.name}</p>
          <p className={`tooltip-profit ${data.profit >= 0 ? 'positive' : 'negative'}`}>
            Total: {data.profit >= 0 ? '+' : ''}{formatSilver(data.profit)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="session-chart">
      <div className="chart-header">
        <h3>Evolução de Lucro</h3>
        <div className="chart-toggle">
          <button
            className={`toggle-btn ${chartType === 'evolution' ? 'active' : ''}`}
            onClick={() => setChartType('evolution')}
          >
            Por Sessão
          </button>
          <button
            className={`toggle-btn ${chartType === 'byResource' ? 'active' : ''}`}
            onClick={() => setChartType('byResource')}
          >
            Por Recurso
          </button>
        </div>
      </div>

      <div className="chart-container">
        {chartType === 'evolution' ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={accumulatedData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis
                dataKey="date"
                stroke="#888"
                tick={{ fill: '#888', fontSize: 12 }}
              />
              <YAxis
                stroke="#888"
                tick={{ fill: '#888', fontSize: 12 }}
                tickFormatter={(value) => formatSilver(value)}
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={0} stroke="#666" strokeDasharray="3 3" />
              <Line
                type="monotone"
                dataKey="accumulated"
                stroke="#4caf50"
                strokeWidth={2}
                dot={{ fill: '#4caf50', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="profit"
                stroke="#f5a623"
                strokeWidth={2}
                dot={{ fill: '#f5a623', strokeWidth: 2, r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={resourceData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis
                type="number"
                stroke="#888"
                tick={{ fill: '#888', fontSize: 12 }}
                tickFormatter={(value) => formatSilver(value)}
              />
              <YAxis
                dataKey="name"
                type="category"
                stroke="#888"
                tick={{ fill: '#888', fontSize: 12 }}
                width={120}
              />
              <Tooltip content={<ResourceTooltip />} />
              <ReferenceLine x={0} stroke="#666" strokeDasharray="3 3" />
              <Bar
                dataKey="profit"
                fill="#f5a623"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="chart-legend">
        {chartType === 'evolution' && (
          <>
            <span className="legend-item">
              <span className="legend-dot" style={{ background: '#f5a623' }}></span>
              Lucro por Sessão
            </span>
            <span className="legend-item">
              <span className="legend-dot" style={{ background: '#4caf50' }}></span>
              Lucro Acumulado
            </span>
          </>
        )}
      </div>
    </div>
  );
}

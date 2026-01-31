import { useState } from 'react';
import { TrendingUp, TrendingDown, Trash2, Clock, Filter } from 'lucide-react';
import { formatSilver, formatTimeAgo, formatDuration } from '../../services/sessionStorage';
import { RESOURCE_TYPES } from '../../data/refining';

export default function SessionList({ sessions, onDelete }) {
  const [filter, setFilter] = useState('all'); // 'all', 'profit', 'loss'
  const [resourceFilter, setResourceFilter] = useState('all');

  if (!sessions || sessions.length === 0) return null;

  // Filtra sessões
  let filteredSessions = [...sessions];

  if (filter === 'profit') {
    filteredSessions = filteredSessions.filter(s => (s.profit || 0) > 0);
  } else if (filter === 'loss') {
    filteredSessions = filteredSessions.filter(s => (s.profit || 0) < 0);
  }

  if (resourceFilter !== 'all') {
    if (resourceFilter === 'quick') {
      filteredSessions = filteredSessions.filter(s => s.type === 'quick');
    } else {
      filteredSessions = filteredSessions.filter(s => s.details?.resourceType === resourceFilter);
    }
  }

  // Recursos únicos nas sessões
  const usedResources = [...new Set(
    sessions
      .filter(s => s.details?.resourceType)
      .map(s => s.details.resourceType)
  )];

  return (
    <div className="session-list">
      <div className="list-header">
        <h3>Histórico</h3>

        <div className="list-filters">
          <div className="filter-group">
            <Filter size={14} />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">Todas</option>
              <option value="profit">Lucrativas</option>
              <option value="loss">Prejuízo</option>
            </select>
          </div>

          <select
            value={resourceFilter}
            onChange={(e) => setResourceFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">Todos recursos</option>
            <option value="quick">Sessões Rápidas</option>
            {usedResources.map(r => (
              <option key={r} value={r}>{RESOURCE_TYPES[r]?.name || r}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="list-content">
        {filteredSessions.length === 0 ? (
          <div className="no-results">
            Nenhuma sessão encontrada com os filtros selecionados
          </div>
        ) : (
          filteredSessions.map(session => (
            <div
              key={session.id}
              className={`session-item ${(session.profit || 0) >= 0 ? 'profitable' : 'unprofitable'}`}
            >
              <div className="session-date">
                <span className="date">
                  {new Date(session.endTime).toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit'
                  })}
                </span>
                <span className="time">
                  {new Date(session.endTime).toLocaleTimeString('pt-BR', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>

              <div className="session-info">
                <span className="session-type">
                  {session.type === 'quick' ? (
                    'Sessão Rápida'
                  ) : (
                    <>
                      {RESOURCE_TYPES[session.details?.resourceType]?.name || 'Desconhecido'} {session.details?.tier}
                      {session.details?.enchantment > 0 && `.${session.details.enchantment}`}
                    </>
                  )}
                </span>
                {session.details?.quantity && (
                  <span className="session-qty">{session.details.quantity}x</span>
                )}
                <span className="session-duration">
                  <Clock size={12} />
                  {formatDuration(session.startTime, session.endTime)}
                </span>
              </div>

              <div className="session-values">
                <span className="value-initial">
                  {formatSilver(session.initialSilver)}
                </span>
                <span className="value-arrow">→</span>
                <span className="value-final">
                  {formatSilver(session.finalSilver)}
                </span>
              </div>

              <div className={`session-profit ${(session.profit || 0) >= 0 ? 'positive' : 'negative'}`}>
                {(session.profit || 0) >= 0 ? (
                  <TrendingUp size={16} />
                ) : (
                  <TrendingDown size={16} />
                )}
                <span>
                  {(session.profit || 0) >= 0 ? '+' : ''}{formatSilver(session.profit)}
                </span>
              </div>

              <button
                className="delete-btn"
                onClick={() => onDelete(session.id)}
                title="Excluir sessão"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>

      {filteredSessions.length > 0 && (
        <div className="list-summary">
          <span>
            Mostrando {filteredSessions.length} de {sessions.length} sessões
          </span>
          <span className="summary-total">
            Total filtrado: {' '}
            <span className={filteredSessions.reduce((sum, s) => sum + (s.profit || 0), 0) >= 0 ? 'positive' : 'negative'}>
              {filteredSessions.reduce((sum, s) => sum + (s.profit || 0), 0) >= 0 ? '+' : ''}
              {formatSilver(filteredSessions.reduce((sum, s) => sum + (s.profit || 0), 0))}
            </span>
          </span>
        </div>
      )}
    </div>
  );
}

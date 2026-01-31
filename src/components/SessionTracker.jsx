import { useState, useEffect } from 'react';
import { Plus, TrendingUp, TrendingDown, Clock, Target, Download, Trash2, X } from 'lucide-react';
import {
  getSessions,
  createSession,
  finishSession,
  deleteSession,
  getSessionStats,
  getActiveSessions,
  downloadCSV,
  formatSilver,
  formatTimeAgo,
  formatDuration
} from '../services/sessionStorage';
import { RESOURCE_TYPES, REFINING_TIERS, ENCHANTMENT_LEVELS, getEnchantmentLabel } from '../data/refining';
import SessionChart from './SessionTracker/SessionChart';
import SessionList from './SessionTracker/SessionList';

export default function SessionTracker() {
  const [sessions, setSessions] = useState([]);
  const [activeSessions, setActiveSessions] = useState([]);
  const [stats, setStats] = useState(null);
  const [showNewSessionModal, setShowNewSessionModal] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const [sessionToFinish, setSessionToFinish] = useState(null);
  const [newSessionType, setNewSessionType] = useState('quick');

  // Form state
  const [initialSilver, setInitialSilver] = useState('');
  const [finalSilver, setFinalSilver] = useState('');
  const [resourceType, setResourceType] = useState('ore');
  const [tier, setTier] = useState('T4');
  const [enchantment, setEnchantment] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setSessions(getSessions());
    setActiveSessions(getActiveSessions());
    setStats(getSessionStats());
  };

  const handleCreateSession = () => {
    if (!initialSilver || initialSilver <= 0) return;

    const details = newSessionType === 'detailed' ? {
      resourceType,
      tier,
      enchantment,
      quantity,
      notes
    } : null;

    createSession(newSessionType, parseInt(initialSilver), details);
    loadData();
    closeNewSessionModal();
  };

  const handleFinishSession = () => {
    if (!sessionToFinish || !finalSilver || finalSilver <= 0) return;

    finishSession(sessionToFinish.id, parseInt(finalSilver));
    loadData();
    closeFinishModal();
  };

  const handleDeleteSession = (id) => {
    if (confirm('Tem certeza que deseja excluir esta sessão?')) {
      deleteSession(id);
      loadData();
    }
  };

  const openNewSessionModal = (type) => {
    setNewSessionType(type);
    setInitialSilver('');
    setResourceType('ore');
    setTier('T4');
    setEnchantment(0);
    setQuantity(1);
    setNotes('');
    setShowNewSessionModal(true);
  };

  const closeNewSessionModal = () => {
    setShowNewSessionModal(false);
  };

  const openFinishModal = (session) => {
    setSessionToFinish(session);
    setFinalSilver('');
    setShowFinishModal(true);
  };

  const closeFinishModal = () => {
    setShowFinishModal(false);
    setSessionToFinish(null);
  };

  const previewProfit = sessionToFinish && finalSilver
    ? parseInt(finalSilver) - sessionToFinish.initialSilver
    : null;

  return (
    <div className="session-tracker">
      <div className="session-header">
        <h2>Registro de Sessões</h2>
        <p className="subtitle">Acompanhe seus lucros e perdas</p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total de Lucro</span>
          <span className={`stat-value ${stats?.totalProfit >= 0 ? 'positive' : 'negative'}`}>
            {stats?.totalProfit >= 0 ? '+' : ''}{formatSilver(stats?.totalProfit || 0)}
          </span>
          <span className="stat-sub">{stats?.totalSessions || 0} sessões</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Média por Sessão</span>
          <span className={`stat-value ${stats?.avgProfit >= 0 ? 'positive' : 'negative'}`}>
            {stats?.avgProfit >= 0 ? '+' : ''}{formatSilver(stats?.avgProfit || 0)}
          </span>
          <span className="stat-sub">{stats?.winRate || 0}% lucrativas</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Melhor Sessão</span>
          <span className="stat-value positive">
            +{formatSilver(stats?.bestSession?.profit || 0)}
          </span>
          <span className="stat-sub">
            {stats?.bestSession ? formatTimeAgo(stats.bestSession.endTime) : '-'}
          </span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Pior Sessão</span>
          <span className={`stat-value ${(stats?.worstSession?.profit || 0) >= 0 ? 'positive' : 'negative'}`}>
            {(stats?.worstSession?.profit || 0) >= 0 ? '+' : ''}{formatSilver(stats?.worstSession?.profit || 0)}
          </span>
          <span className="stat-sub">
            {stats?.worstSession ? formatTimeAgo(stats.worstSession.endTime) : '-'}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="session-actions">
        <button className="action-btn primary" onClick={() => openNewSessionModal('quick')}>
          <Plus size={18} />
          Nova Sessão Rápida
        </button>
        <button className="action-btn secondary" onClick={() => openNewSessionModal('detailed')}>
          <Target size={18} />
          Nova Sessão Detalhada
        </button>
        {sessions.length > 0 && (
          <button className="action-btn outline" onClick={downloadCSV}>
            <Download size={18} />
            Exportar CSV
          </button>
        )}
      </div>

      {/* Active Sessions */}
      {activeSessions.length > 0 && (
        <div className="active-sessions">
          <h3>Sessões Ativas</h3>
          <div className="active-list">
            {activeSessions.map(session => (
              <div key={session.id} className="active-session-card">
                <div className="active-info">
                  <Clock size={16} />
                  <div>
                    <span className="active-type">
                      {session.type === 'quick' ? 'Sessão Rápida' : 'Sessão Detalhada'}
                    </span>
                    <span className="active-time">
                      Iniciada {formatTimeAgo(session.startTime)}
                    </span>
                    {session.details && (
                      <span className="active-details">
                        {RESOURCE_TYPES[session.details.resourceType]?.name} {session.details.tier}
                        {session.details.enchantment > 0 ? `.${session.details.enchantment}` : ''}
                        ({session.details.quantity}x)
                      </span>
                    )}
                  </div>
                </div>
                <div className="active-silver">
                  <span>Inicial:</span>
                  <span className="silver-value">{formatSilver(session.initialSilver)}</span>
                </div>
                <button className="finish-btn" onClick={() => openFinishModal(session)}>
                  Finalizar
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Chart */}
      {stats && stats.totalSessions > 0 && (
        <SessionChart sessions={sessions.filter(s => s.endTime)} />
      )}

      {/* Session List */}
      <SessionList
        sessions={sessions.filter(s => s.endTime)}
        onDelete={handleDeleteSession}
      />

      {/* Empty State */}
      {sessions.length === 0 && (
        <div className="empty-state">
          <TrendingUp size={48} />
          <h3>Nenhuma sessão registrada</h3>
          <p>Comece uma nova sessão para acompanhar seus lucros!</p>
        </div>
      )}

      {/* New Session Modal */}
      {showNewSessionModal && (
        <div className="modal-overlay" onClick={closeNewSessionModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Nova Sessão {newSessionType === 'quick' ? 'Rápida' : 'Detalhada'}</h3>
              <button className="close-btn" onClick={closeNewSessionModal}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>Tipo de Sessão</label>
                <div className="type-toggle">
                  <button
                    className={`type-btn ${newSessionType === 'quick' ? 'active' : ''}`}
                    onClick={() => setNewSessionType('quick')}
                  >
                    Rápida
                  </button>
                  <button
                    className={`type-btn ${newSessionType === 'detailed' ? 'active' : ''}`}
                    onClick={() => setNewSessionType('detailed')}
                  >
                    Detalhada
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Prata Inicial</label>
                <input
                  type="number"
                  value={initialSilver}
                  onChange={(e) => setInitialSilver(e.target.value)}
                  placeholder="Ex: 500000"
                  className="form-input"
                  autoFocus
                />
              </div>

              {newSessionType === 'detailed' && (
                <>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Recurso</label>
                      <select
                        value={resourceType}
                        onChange={(e) => setResourceType(e.target.value)}
                        className="form-select"
                      >
                        {Object.entries(RESOURCE_TYPES).map(([key, data]) => (
                          <option key={key} value={key}>{data.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Tier</label>
                      <select
                        value={tier}
                        onChange={(e) => setTier(e.target.value)}
                        className="form-select"
                      >
                        {REFINING_TIERS.map(t => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label>Encantamento</label>
                      <select
                        value={enchantment}
                        onChange={(e) => setEnchantment(parseInt(e.target.value))}
                        className="form-select"
                      >
                        {ENCHANTMENT_LEVELS.map(e => (
                          <option key={e} value={e}>{getEnchantmentLabel(e)}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Quantidade</label>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                      min="1"
                      className="form-input small"
                    />
                  </div>

                  <div className="form-group">
                    <label>Notas (opcional)</label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Ex: Comprando materiais em Lymhurst"
                      className="form-input"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeNewSessionModal}>
                Cancelar
              </button>
              <button
                className="btn-confirm"
                onClick={handleCreateSession}
                disabled={!initialSilver || initialSilver <= 0}
              >
                Iniciar Sessão
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Finish Session Modal */}
      {showFinishModal && sessionToFinish && (
        <div className="modal-overlay" onClick={closeFinishModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Finalizar Sessão</h3>
              <button className="close-btn" onClick={closeFinishModal}>
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="finish-info">
                <div className="info-row">
                  <span>Iniciada:</span>
                  <span>{formatTimeAgo(sessionToFinish.startTime)}</span>
                </div>
                <div className="info-row">
                  <span>Prata Inicial:</span>
                  <span className="silver-value">{formatSilver(sessionToFinish.initialSilver)}</span>
                </div>
                {sessionToFinish.details && (
                  <div className="info-row">
                    <span>Atividade:</span>
                    <span>
                      {RESOURCE_TYPES[sessionToFinish.details.resourceType]?.name} {sessionToFinish.details.tier}
                      {sessionToFinish.details.enchantment > 0 ? `.${sessionToFinish.details.enchantment}` : ''}
                      ({sessionToFinish.details.quantity}x)
                    </span>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Prata Final</label>
                <input
                  type="number"
                  value={finalSilver}
                  onChange={(e) => setFinalSilver(e.target.value)}
                  placeholder="Ex: 680000"
                  className="form-input"
                  autoFocus
                />
              </div>

              {previewProfit !== null && (
                <div className={`profit-preview ${previewProfit >= 0 ? 'positive' : 'negative'}`}>
                  <span>Lucro:</span>
                  <span className="preview-value">
                    {previewProfit >= 0 ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                    {previewProfit >= 0 ? '+' : ''}{formatSilver(previewProfit)}
                  </span>
                  <span className="preview-percent">
                    ({previewProfit >= 0 ? '+' : ''}{((previewProfit / sessionToFinish.initialSilver) * 100).toFixed(1)}%)
                  </span>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn-cancel" onClick={closeFinishModal}>
                Cancelar
              </button>
              <button
                className="btn-confirm"
                onClick={handleFinishSession}
                disabled={!finalSilver || finalSilver <= 0}
              >
                Finalizar Sessão
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

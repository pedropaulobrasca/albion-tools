// Serviço de persistência de sessões no LocalStorage

const STORAGE_KEY = 'albion-sessions';

// Gera UUID simples
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Carrega sessões do LocalStorage
export function getSessions() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    const sessions = JSON.parse(data);
    // Converte strings de data para Date objects
    return sessions.map(s => ({
      ...s,
      startTime: new Date(s.startTime),
      endTime: s.endTime ? new Date(s.endTime) : null
    }));
  } catch (error) {
    console.error('Erro ao carregar sessões:', error);
    return [];
  }
}

// Salva sessões no LocalStorage
function saveSessions(sessions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch (error) {
    console.error('Erro ao salvar sessões:', error);
  }
}

// Cria nova sessão
export function createSession(type, initialSilver, details = null) {
  const sessions = getSessions();

  const newSession = {
    id: generateId(),
    type, // 'quick' ou 'detailed'
    startTime: new Date(),
    endTime: null,
    initialSilver,
    finalSilver: null,
    profit: null,
    details: type === 'detailed' ? details : null
  };

  sessions.unshift(newSession); // Adiciona no início
  saveSessions(sessions);

  return newSession;
}

// Atualiza sessão existente
export function updateSession(id, updates) {
  const sessions = getSessions();
  const index = sessions.findIndex(s => s.id === id);

  if (index === -1) return null;

  sessions[index] = { ...sessions[index], ...updates };
  saveSessions(sessions);

  return sessions[index];
}

// Finaliza sessão
export function finishSession(id, finalSilver) {
  const sessions = getSessions();
  const index = sessions.findIndex(s => s.id === id);

  if (index === -1) return null;

  const session = sessions[index];
  const profit = finalSilver - session.initialSilver;

  sessions[index] = {
    ...session,
    endTime: new Date(),
    finalSilver,
    profit
  };

  saveSessions(sessions);
  return sessions[index];
}

// Deleta sessão
export function deleteSession(id) {
  const sessions = getSessions();
  const filtered = sessions.filter(s => s.id !== id);
  saveSessions(filtered);
}

// Retorna sessão ativa (sem endTime)
export function getActiveSession() {
  const sessions = getSessions();
  return sessions.find(s => !s.endTime) || null;
}

// Retorna todas as sessões ativas
export function getActiveSessions() {
  const sessions = getSessions();
  return sessions.filter(s => !s.endTime);
}

// Retorna sessões finalizadas
export function getCompletedSessions() {
  const sessions = getSessions();
  return sessions.filter(s => s.endTime !== null);
}

// Calcula estatísticas
export function getSessionStats() {
  const sessions = getCompletedSessions();

  if (sessions.length === 0) {
    return {
      totalSessions: 0,
      totalProfit: 0,
      avgProfit: 0,
      bestSession: null,
      worstSession: null,
      profitByResource: {},
      profitByDay: [],
      winRate: 0
    };
  }

  const totalProfit = sessions.reduce((sum, s) => sum + (s.profit || 0), 0);
  const avgProfit = Math.round(totalProfit / sessions.length);

  const sortedByProfit = [...sessions].sort((a, b) => (b.profit || 0) - (a.profit || 0));
  const bestSession = sortedByProfit[0];
  const worstSession = sortedByProfit[sortedByProfit.length - 1];

  // Lucro por recurso (apenas sessões detalhadas)
  const profitByResource = {};
  sessions.forEach(s => {
    if (s.type === 'detailed' && s.details?.resourceType) {
      const resource = s.details.resourceType;
      profitByResource[resource] = (profitByResource[resource] || 0) + (s.profit || 0);
    }
  });

  // Lucro por dia
  const profitByDayMap = {};
  sessions.forEach(s => {
    const date = new Date(s.endTime).toLocaleDateString('pt-BR');
    profitByDayMap[date] = (profitByDayMap[date] || 0) + (s.profit || 0);
  });

  const profitByDay = Object.entries(profitByDayMap)
    .map(([date, profit]) => ({ date, profit }))
    .slice(-30); // Últimos 30 dias

  // Win rate
  const wins = sessions.filter(s => (s.profit || 0) > 0).length;
  const winRate = Math.round((wins / sessions.length) * 100);

  return {
    totalSessions: sessions.length,
    totalProfit,
    avgProfit,
    bestSession,
    worstSession,
    profitByResource,
    profitByDay,
    winRate
  };
}

// Exporta para CSV
export function exportToCSV() {
  const sessions = getCompletedSessions();

  const headers = [
    'Data',
    'Tipo',
    'Prata Inicial',
    'Prata Final',
    'Lucro',
    'Recurso',
    'Tier',
    'Encantamento',
    'Quantidade',
    'Notas'
  ];

  const rows = sessions.map(s => [
    s.endTime ? new Date(s.endTime).toLocaleString('pt-BR') : '',
    s.type === 'quick' ? 'Rápida' : 'Detalhada',
    s.initialSilver,
    s.finalSilver || '',
    s.profit || '',
    s.details?.resourceType || '',
    s.details?.tier || '',
    s.details?.enchantment || '',
    s.details?.quantity || '',
    s.details?.notes || ''
  ]);

  const csv = [
    headers.join(','),
    ...rows.map(r => r.map(v => `"${v}"`).join(','))
  ].join('\n');

  return csv;
}

// Download CSV
export function downloadCSV() {
  const csv = exportToCSV();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `albion-sessions-${new Date().toISOString().split('T')[0]}.csv`;
  link.click();

  URL.revokeObjectURL(url);
}

// Limpa todas as sessões
export function clearAllSessions() {
  localStorage.removeItem(STORAGE_KEY);
}

// Formata valor de prata para exibição
export function formatSilver(value) {
  if (value === null || value === undefined) return '-';
  const absValue = Math.abs(value);

  if (absValue >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (absValue >= 1000) {
    return `${(value / 1000).toFixed(0)}K`;
  }
  return value.toLocaleString('pt-BR');
}

// Formata tempo decorrido
export function formatTimeAgo(date) {
  if (!date) return '';

  const now = new Date();
  const diff = now - new Date(date);
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return 'agora';
  if (minutes < 60) return `há ${minutes}min`;
  if (hours < 24) return `há ${hours}h`;
  if (days < 7) return `há ${days}d`;
  return new Date(date).toLocaleDateString('pt-BR');
}

// Formata duração da sessão
export function formatDuration(startTime, endTime) {
  if (!startTime || !endTime) return '-';

  const diff = new Date(endTime) - new Date(startTime);
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours > 0) {
    return `${hours}h ${mins}min`;
  }
  return `${mins}min`;
}

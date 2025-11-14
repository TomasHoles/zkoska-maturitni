import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import Icon from './Icon';
import { GoalsSkeleton } from './SkeletonLoaders';
import '../styles/Goals.css';

interface Goal {
  id: number;
  name: string;
  description: string;
  goal_type: string;
  target_amount: string;
  current_amount: string;
  target_date: string | null;
  status: 'ACTIVE' | 'COMPLETED' | 'PAUSED' | 'CANCELLED';
  icon: string;
  color: string;
  progress_percentage: number;
  remaining_amount: string;
  is_achieved: boolean;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

interface Contribution {
  amount: string;
  date: string;
  note: string;
}

interface GoalFormData {
  name: string;
  description: string;
  goal_type: string;
  target_amount: string;
  current_amount: string;
  target_date: string;
  icon: string;
  color: string;
}

const Goals: React.FC = () => {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showContributionModal, setShowContributionModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  
  const [formData, setFormData] = useState<GoalFormData>({
    name: '',
    description: '',
    goal_type: 'SAVINGS',
    target_amount: '',
    current_amount: '0',
    target_date: '',
    icon: 'target',
    color: '#FF4742'
  });

  const [contributionData, setContributionData] = useState<Contribution>({
    amount: '',
    date: new Date().toISOString().split('T')[0],
    note: ''
  });

  const goalTypes = [
    { value: 'SAVINGS', label: 'Úspory', icon: 'piggy-bank' },
    { value: 'DEBT_PAYMENT', label: 'Splacení dluhu', icon: 'credit-card' },
    { value: 'PURCHASE', label: 'Nákup', icon: 'shopping-cart' },
    { value: 'EMERGENCY_FUND', label: 'Nouzový fond', icon: 'shield' },
    { value: 'INVESTMENT', label: 'Investice', icon: 'trending-up' },
    { value: 'OTHER', label: 'Jiné', icon: 'target' }
  ];

  const iconOptions = [
    'target', 'piggy-bank', 'home', 'car', 'plane', 'briefcase',
    'graduation-cap', 'heart', 'gift', 'umbrella', 'shield', 'trophy'
  ];

  const colorOptions = [
    '#FF4742', '#10B981', '#3B82F6', '#F59E0B', '#8B5CF6',
    '#EC4899', '#14B8A6', '#F97316', '#6366F1', '#EF4444'
  ];

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const response = await api.get('/goals/goals/');
      setGoals(response.data || []);
    } catch (error) {
      console.error('Chyba při načítání cílů:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (goal?: Goal) => {
    if (goal) {
      setEditingGoal(goal);
      setFormData({
        name: goal.name,
        description: goal.description,
        goal_type: goal.goal_type,
        target_amount: goal.target_amount,
        current_amount: goal.current_amount,
        target_date: goal.target_date || '',
        icon: goal.icon,
        color: goal.color
      });
    } else {
      setEditingGoal(null);
      setFormData({
        name: '',
        description: '',
        goal_type: 'SAVINGS',
        target_amount: '',
        current_amount: '0',
        target_date: '',
        icon: 'target',
        color: '#FF4742'
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingGoal(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const dataToSend = {
        ...formData,
        target_date: formData.target_date || null
      };

      if (editingGoal) {
        await api.put(`/goals/goals/${editingGoal.id}/`, dataToSend);
      } else {
        await api.post('/goals/goals/', dataToSend);
      }
      
      handleCloseModal();
      fetchGoals();
    } catch (error) {
      console.error('Chyba při ukládání cíle:', error);
      alert('Nepodařilo se uložit cíl');
    }
  };

  const handleDelete = async (goalId: number) => {
    if (!window.confirm('Opravdu chcete odstranit tento cíl?')) return;
    
    try {
      await api.delete(`/goals/goals/${goalId}/`);
      fetchGoals();
    } catch (error) {
      console.error('Chyba při mazání cíle:', error);
      alert('Nepodařilo se odstranit cíl');
    }
  };

  const handleOpenContributionModal = (goal: Goal) => {
    setSelectedGoal(goal);
    setContributionData({
      amount: '',
      date: new Date().toISOString().split('T')[0],
      note: ''
    });
    setShowContributionModal(true);
  };

  const handleContributionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedGoal) return;
    
    try {
      await api.post(`/goals/goals/${selectedGoal.id}/add_contribution/`, contributionData);
      setShowContributionModal(false);
      setSelectedGoal(null);
      fetchGoals();
    } catch (error) {
      console.error('Chyba při přidávání příspěvku:', error);
      alert('Nepodařilo se přidat příspěvek');
    }
  };

  const formatCurrency = (amount: string | number) => {
    return new Intl.NumberFormat('cs-CZ', {
      style: 'currency',
      currency: 'CZK',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Number(amount));
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Bez termínu';
    return new Date(dateString).toLocaleDateString('cs-CZ');
  };

  const getDaysRemaining = (targetDate: string | null) => {
    if (!targetDate) return null;
    const today = new Date();
    const target = new Date(targetDate);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return '#10B981';
      case 'ACTIVE': return '#3B82F6';
      case 'PAUSED': return '#F59E0B';
      case 'CANCELLED': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'Dokončeno';
      case 'ACTIVE': return 'Aktivní';
      case 'PAUSED': return 'Pozastaveno';
      case 'CANCELLED': return 'Zrušeno';
      default: return status;
    }
  };

  if (loading) {
    return (
      <div className="goals-page">
        <GoalsSkeleton />
      </div>
    );
  }

  const activeGoals = goals.filter(g => g.status === 'ACTIVE');
  const completedGoals = goals.filter(g => g.status === 'COMPLETED');

  return (
    <div className="goals-page">
      <div className="goals-header">
        <div>
          <h1>Finanční cíle</h1>
          <p>Plánujte a sledujte své finanční cíle</p>
        </div>
        <button onClick={() => handleOpenModal()} className="btn-add-goal">
          <Icon name="plus" size={20} />
          Přidat cíl
        </button>
      </div>

      {/* Summary Cards */}
      {activeGoals.length > 0 && (
        <div className="goals-summary">
          <div className="summary-card">
            <Icon name="target" size={32} color="var(--accent-primary)" />
            <div className="summary-info">
              <div className="summary-value">{activeGoals.length}</div>
              <div className="summary-label">Aktivních cílů</div>
            </div>
          </div>
          <div className="summary-card">
            <Icon name="trophy" size={32} color="#10B981" />
            <div className="summary-info">
              <div className="summary-value">{completedGoals.length}</div>
              <div className="summary-label">Dokončeno</div>
            </div>
          </div>
          <div className="summary-card">
            <Icon name="piggy-bank" size={32} color="#3B82F6" />
            <div className="summary-info">
              <div className="summary-value">
                {formatCurrency(activeGoals.reduce((sum, g) => sum + Number(g.current_amount), 0))}
              </div>
              <div className="summary-label">Celková úspora</div>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {goals.length === 0 && (
        <div className="empty-state">
          <Icon name="target" size={80} color="var(--text-secondary)" />
          <h3>Zatím nemáte žádné cíle</h3>
          <p>Začněte plánovat svou finanční budoucnost vytvořením prvního cíle</p>
          <button onClick={() => handleOpenModal()} className="btn-primary">
            <Icon name="plus" size={20} />
            Vytvořit první cíl
          </button>
        </div>
      )}

      {/* Active Goals */}
      {activeGoals.length > 0 && (
        <div className="goals-section">
          <h2>Aktivní cíle</h2>
          <div className="goals-grid">
            {activeGoals.map(goal => {
              const daysRemaining = getDaysRemaining(goal.target_date);
              return (
                <div key={goal.id} className="goal-card" style={{ borderTopColor: goal.color }}>
                  <div className="goal-header">
                    <div className="goal-icon" style={{ backgroundColor: `${goal.color}20` }}>
                      <Icon name={goal.icon} size={28} color={goal.color} />
                    </div>
                    <div className="goal-actions">
                      <button onClick={() => handleOpenModal(goal)} className="btn-icon">
                        <Icon name="edit" size={18} />
                      </button>
                      <button onClick={() => handleDelete(goal.id)} className="btn-icon btn-delete">
                        <Icon name="trash" size={18} />
                      </button>
                    </div>
                  </div>

                  <h3>{goal.name}</h3>
                  {goal.description && <p className="goal-description">{goal.description}</p>}

                  <div className="goal-progress">
                    <div className="progress-header">
                      <span>{formatCurrency(goal.current_amount)}</span>
                      <span>{formatCurrency(goal.target_amount)}</span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ 
                          width: `${Math.min(goal.progress_percentage, 100)}%`,
                          backgroundColor: goal.color
                        }}
                      />
                    </div>
                    <div className="progress-percentage">{goal.progress_percentage.toFixed(1)}%</div>
                  </div>

                  <div className="goal-details">
                    <div className="detail-item">
                      <Icon name="calendar" size={16} color="var(--text-secondary)" />
                      <span>{formatDate(goal.target_date)}</span>
                    </div>
                    {daysRemaining !== null && daysRemaining > 0 && (
                      <div className="detail-item">
                        <Icon name="clock" size={16} color="var(--text-secondary)" />
                        <span>{daysRemaining} dní zbývá</span>
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={() => handleOpenContributionModal(goal)} 
                    className="btn-contribute"
                    style={{ backgroundColor: goal.color }}
                  >
                    <Icon name="plus" size={18} />
                    Přidat příspěvek
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <div className="goals-section">
          <h2>Dokončené cíle</h2>
          <div className="goals-grid">
            {completedGoals.map(goal => (
              <div key={goal.id} className="goal-card completed" style={{ borderTopColor: '#10B981' }}>
                <div className="goal-header">
                  <div className="goal-icon" style={{ backgroundColor: '#10B98120' }}>
                    <Icon name="check-circle" size={28} color="#10B981" />
                  </div>
                  <div className="goal-actions">
                    <button onClick={() => handleDelete(goal.id)} className="btn-icon btn-delete">
                      <Icon name="trash" size={18} />
                    </button>
                  </div>
                </div>

                <h3>{goal.name}</h3>
                <p className="goal-completed-date">
                  Dokončeno {formatDate(goal.completed_at)}
                </p>

                <div className="goal-completed-amount">
                  {formatCurrency(goal.current_amount)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add/Edit Goal Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingGoal ? 'Upravit cíl' : 'Nový cíl'}</h2>
              <button onClick={handleCloseModal} className="btn-close">
                <Icon name="x" size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Název cíle *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="např. Dovolená v Itálii"
                />
              </div>

              <div className="form-group">
                <label>Popis</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Krátký popis vašeho cíle"
                  rows={3}
                />
              </div>

              <div className="form-group">
                <label>Typ cíle *</label>
                <select
                  value={formData.goal_type}
                  onChange={(e) => setFormData({ ...formData, goal_type: e.target.value })}
                  required
                >
                  {goalTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Cílová částka *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.target_amount}
                    onChange={(e) => setFormData({ ...formData, target_amount: e.target.value })}
                    required
                    placeholder="0"
                  />
                </div>

                <div className="form-group">
                  <label>Aktuální částka</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.current_amount}
                    onChange={(e) => setFormData({ ...formData, current_amount: e.target.value })}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Cílové datum</label>
                <input
                  type="date"
                  value={formData.target_date}
                  onChange={(e) => setFormData({ ...formData, target_date: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Ikona</label>
                <div className="icon-selector">
                  {iconOptions.map(icon => (
                    <button
                      key={icon}
                      type="button"
                      className={`icon-option ${formData.icon === icon ? 'selected' : ''}`}
                      onClick={() => setFormData({ ...formData, icon })}
                    >
                      <Icon name={icon} size={24} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Barva</label>
                <div className="color-selector">
                  {colorOptions.map(color => (
                    <button
                      key={color}
                      type="button"
                      className={`color-option ${formData.color === color ? 'selected' : ''}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setFormData({ ...formData, color })}
                    />
                  ))}
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" onClick={handleCloseModal} className="btn-secondary">
                  Zrušit
                </button>
                <button type="submit" className="btn-primary">
                  {editingGoal ? 'Uložit změny' : 'Vytvořit cíl'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Contribution Modal */}
      {showContributionModal && selectedGoal && (
        <div className="modal-overlay" onClick={() => setShowContributionModal(false)}>
          <div className="modal-content modal-small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Přidat příspěvek</h2>
              <button onClick={() => setShowContributionModal(false)} className="btn-close">
                <Icon name="x" size={24} />
              </button>
            </div>

            <div className="contribution-goal-info">
              <div className="goal-icon" style={{ backgroundColor: `${selectedGoal.color}20` }}>
                <Icon name={selectedGoal.icon} size={24} color={selectedGoal.color} />
              </div>
              <div>
                <h4>{selectedGoal.name}</h4>
                <p>Zbývá: {formatCurrency(selectedGoal.remaining_amount)}</p>
              </div>
            </div>

            <form onSubmit={handleContributionSubmit}>
              <div className="form-group">
                <label>Částka *</label>
                <input
                  type="number"
                  step="0.01"
                  value={contributionData.amount}
                  onChange={(e) => setContributionData({ ...contributionData, amount: e.target.value })}
                  required
                  placeholder="0"
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label>Datum</label>
                <input
                  type="date"
                  value={contributionData.date}
                  onChange={(e) => setContributionData({ ...contributionData, date: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Poznámka</label>
                <input
                  type="text"
                  value={contributionData.note}
                  onChange={(e) => setContributionData({ ...contributionData, note: e.target.value })}
                  placeholder="Volitelná poznámka"
                />
              </div>

              <div className="modal-actions">
                <button type="button" onClick={() => setShowContributionModal(false)} className="btn-secondary">
                  Zrušit
                </button>
                <button type="submit" className="btn-primary">
                  Přidat příspěvek
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Goals;

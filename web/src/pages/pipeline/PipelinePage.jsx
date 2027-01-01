import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { customerApi, opportunityApi } from '../../api/crm.api';
import { propertyApi } from '../../api/property.api';
import { userApi } from '../../api/user.api';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/common/Modal';
import OpportunityForm from '../../components/pipeline/OpportunityForm';
import LostReasonModal from '../../components/pipeline/LostReasonModal';
import { FINAL_STAGES, LOST_REASON_LABELS, ROLES, STAGE_LABELS, STAGES } from '../../utils/constants';
import { formatPrice } from '../../utils/format';
import '../../styles/pipeline.css';

// Cột thu gọn mặc định để không kéo dài trang (cột Mất thường có nhiều thẻ nhất)
const COLLAPSED_BY_DEFAULT = ['lost'];

export default function PipelinePage() {
  const { user } = useAuth();
  const isManager = user.role === ROLES.MANAGER;

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [agentFilter, setAgentFilter] = useState('');
  const [agents, setAgents] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [lostTarget, setLostTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    let active = true;
    Promise.all([
      customerApi.list({ limit: 50 }),
      propertyApi.list({ limit: 50 }),
      isManager ? userApi.agents() : Promise.resolve(null),
    ])
      .then(([c, p, a]) => {
        if (!active) return;
        setCustomers(c.data.data.items);
        setProperties(p.data.data.items.filter((x) => x.status !== 'sold'));
        if (a) setAgents(a.data.data.agents);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isManager]);

  useEffect(() => {
    let active = true;
    const query = { limit: 50 };
    if (agentFilter) query.agent = agentFilter;

    setLoading(true);
    setError('');
    opportunityApi
      .list(query)
      .then((res) => {
        if (!active) return;
        setItems(res.data.data.items);
        setTotal(res.data.data.total);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [agentFilter, reloadKey]);

  const isOpen = (stage) => (stage in expanded ? expanded[stage] : !COLLAPSED_BY_DEFAULT.includes(stage));
  const toggleStage = (stage) => setExpanded((e) => ({ ...e, [stage]: !isOpen(stage) }));

  const moveTo = async (opp, stage, lostReason = '') => {
    setSaving(true);
    setError('');
    try {
      const res = await opportunityApi.setStage(opp.id, { stage, lostReason });
      const updated = res.data.data.opportunity;
      setItems((list) => list.map((o) => (o.id === updated.id ? updated : o)));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
      setLostTarget(null);
    }
  };

  const onStageSelect = (opp, stage) => {
    if (stage === 'lost') setLostTarget(opp);
    else moveTo(opp, stage);
  };

  return (
    <>
      <div className="page-head pipeline-head">
        <div>
          <h1 className="page-title">Pipeline giao dịch</h1>
          <p className="page-lead">
            Chuyển cơ hội qua các giai đoạn. Chốt được khi căn đã đặt cọc.
          </p>
        </div>
        <div className="head-actions">
          {isManager && (
            <select
              className="form-input toolbar-select"
              value={agentFilter}
              onChange={(e) => setAgentFilter(e.target.value)}
              aria-label="Lọc theo môi giới"
            >
              <option value="">Tất cả môi giới</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          )}
          <button className="btn" onClick={() => setCreating(true)}>Tạo cơ hội</button>
        </div>
      </div>

      {error && <div className="form-error" role="alert">{error}</div>}
      {total > items.length && (
        <p className="muted">Đang hiển thị {items.length} trên {total} cơ hội mới nhất.</p>
      )}

      {loading ? (
        <p className="muted">Đang tải...</p>
      ) : (
        <div className="board">
          {STAGES.map((stage) => {
            const list = items.filter((o) => o.stage === stage);
            const sum = list.reduce((s, o) => s + (o.expectedPrice || 0), 0);
            const isFinal = FINAL_STAGES.includes(stage);
            const open = isOpen(stage);

            return (
              <section key={stage} className={`board-col stage-${stage}`} aria-label={STAGE_LABELS[stage]}>
                <header className="board-head">
                  <h2>{STAGE_LABELS[stage]}</h2>
                  <span className="muted num">{list.length} cơ hội</span>
                  {sum > 0 && <span className="muted num">Tổng dự kiến {formatPrice(sum)}</span>}
                </header>

                <div className="board-body">
                  {list.length === 0 && <p className="board-empty">Chưa có cơ hội</p>}
                  {list.length > 0 && !open && <p className="board-empty">Đã thu gọn</p>}

                  {open && list.map((opp) => (
                    <article key={opp.id} className="opp-card">
                      <Link to={`/customers/${opp.customer?.id}`} className="prop-title">
                        {opp.customer?.name || 'Khách'}
                      </Link>
                      <div className="opp-meta">
                        {[opp.property?.code, opp.property?.title].filter(Boolean).join('  ') || 'Chưa chọn căn'}
                      </div>
                      {opp.expectedPrice > 0 && (
                        <div className="price-line num">{formatPrice(opp.expectedPrice)}</div>
                      )}
                      {isManager && opp.agent && <div className="opp-meta">{opp.agent.name}</div>}
                      {opp.stage === 'lost' && (
                        <div className="lost-note">{LOST_REASON_LABELS[opp.lostReason] || 'Không rõ lý do'}</div>
                      )}

                      {!isFinal && (
                        <select
                          className="form-input opp-move"
                          aria-label="Chuyển giai đoạn"
                          value=""
                          disabled={saving}
                          onChange={(e) => e.target.value && onStageSelect(opp, e.target.value)}
                        >
                          <option value="">Chuyển đến</option>
                          {STAGES.filter((s) => s !== stage).map((s) => (
                            <option key={s} value={s}>{STAGE_LABELS[s]}</option>
                          ))}
                        </select>
                      )}
                    </article>
                  ))}
                </div>

                {list.length > 0 && (
                  <footer className="board-foot">
                    <button
                      type="button"
                      className="btn btn-ghost small-btn"
                      onClick={() => toggleStage(stage)}
                    >
                      {open ? 'Thu gọn' : `Xem ${list.length} cơ hội`}
                    </button>
                  </footer>
                )}
              </section>
            );
          })}
        </div>
      )}

      {lostTarget && (
        <LostReasonModal
          saving={saving}
          onCancel={() => setLostTarget(null)}
          onConfirm={(reason) => moveTo(lostTarget, 'lost', reason)}
        />
      )}

      {creating && (
        <Modal title="Tạo cơ hội giao dịch" onClose={() => setCreating(false)}>
          <OpportunityForm
            customers={customers}
            properties={properties}
            agents={agents}
            isManager={isManager}
            onCancel={() => setCreating(false)}
            onSaved={() => {
              setCreating(false);
              setReloadKey((k) => k + 1);
            }}
          />
        </Modal>
      )}
    </>
  );
}
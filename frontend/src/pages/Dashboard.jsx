import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import TaskForm from '../components/TaskForm.jsx';
import TaskItem from '../components/TaskItem.jsx';

const VIEWS = [
  { key: 'all', label: 'All tasks', empty: 'No tasks yet. Add your first one.' },
  { key: 'pending', label: 'Pending', empty: 'Nothing pending.' },
  { key: 'upcoming', label: 'Upcoming', empty: 'No upcoming tasks with a due date.' },
  { key: 'overdue', label: 'Overdue', empty: 'Nothing is overdue.' },
  { key: 'completed', label: 'Completed', empty: 'No completed tasks yet.' },
];

export default function Dashboard() {
  const [view, setView] = useState('all');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [priority, setPriority] = useState('');
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({});
  const [editing, setEditing] = useState(null); // null | 'new' | a task
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  // wait 300 ms after typing stops before searching
  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
  // search and priority apply to both the list and the counts
  const filters = new URLSearchParams();
  if (priority) filters.set('priority', priority);
  if (debounced) filters.set('search', debounced);

  
  const listParams = new URLSearchParams(filters);
  if (view !== 'all') listParams.set('status', view);

  try {
    const [list, counts] = await Promise.all([
      api(`/tasks?${listParams}`),
      api(`/tasks/stats?${filters}`),
    ]);
    setTasks(list);
    setStats(counts);
    setError('');
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}, [view, priority, debounced]);

  useEffect(() => { load(); }, [load]);

  async function save(data) {
    if (editing === 'new') await api('/tasks', { method: 'POST', body: data });
    else await api(`/tasks/${editing._id}`, { method: 'PUT', body: data });
    setEditing(null);
    load();
  }

  async function run(fn) {
    try { await fn(); load(); } catch (err) { setError(err.message); }
  }
  const toggle = (t) => run(() => api(`/tasks/${t._id}/toggle`, { method: 'PATCH' }));
  const remove = (t) => window.confirm(`Delete "${t.title}"?`) && run(() => api(`/tasks/${t._id}`, { method: 'DELETE' }));

  const current = VIEWS.find((v) => v.key === view);

  return (
    <div className="dash">
      <aside className="views">
        {VIEWS.map((v) => (
          <button key={v.key} className={view === v.key ? 'view active' : 'view'} onClick={() => setView(v.key)}>
            <span>{v.label}</span>
            <span className={`count ${v.key === 'overdue' && stats.overdue ? 'alert' : ''}`}>{stats[v.key] ?? 0}</span>
          </button>
        ))}
      </aside>

      <section className="list">
        <div className="toolbar">
          <input type="search" placeholder="Search title or description" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="">Any priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <button className="btn primary" onClick={() => setEditing('new')}>Add task</button>
        </div>

        <h1>{current.label}</h1>
        {error && <p className="error">{error}</p>}

        {loading ? (
          <p className="muted">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="empty">{debounced || priority ? 'No tasks match your search or filter.' : current.empty}</p>
        ) : (
          <ul>
            {tasks.map((t) => (
              <TaskItem key={t._id} task={t} onToggle={toggle} onEdit={setEditing} onDelete={remove} />
            ))}
          </ul>
        )}
      </section>

      {editing && <TaskForm task={editing === 'new' ? null : editing} onSave={save} onCancel={() => setEditing(null)} />}
    </div>
  );
}
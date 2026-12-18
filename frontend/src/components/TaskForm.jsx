import { useState } from 'react';

const pad = (n) => String(n).padStart(2, '0');

// Break a saved ISO date into the pieces the form uses (in the user's local time)
function splitDate(iso) {
  if (!iso) return { date: '', hour: '9', minute: '00', ampm: 'AM' };
  const d = new Date(iso);
  const h = d.getHours();
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    hour: String(h % 12 === 0 ? 12 : h % 12),
    minute: pad(d.getMinutes()),
    ampm: h >= 12 ? 'PM' : 'AM',
  };
}

// Join the pieces back into an ISO string for the API
function joinDate({ date, hour, minute, ampm }) {
  if (!date) return null;
  let h = Number(hour) % 12;
  if (ampm === 'PM') h += 12;
  return new Date(`${date}T${pad(h)}:${minute}:00`).toISOString();
}

export default function TaskForm({ task, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'medium',
  });
  const [due, setDue] = useState(splitDate(task?.dueDate));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const setD = (key) => (e) => setDue({ ...due, [key]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onSave({ ...form, dueDate: joinDate(due) });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <form className="modal" onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()}>
        <h2>{task ? 'Edit task' : 'New task'}</h2>

        <label>Title
          <input value={form.title} onChange={set('title')} maxLength={120} required autoFocus />
        </label>
        <label>Description
          <textarea rows={3} value={form.description} onChange={set('description')} maxLength={1000} />
        </label>
        <label>Priority
          <select value={form.priority} onChange={set('priority')}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>

        <div className="due-block">
          <span className="due-label">Due date and time (optional)</span>
          <div className="due-row">
            <input type="date" value={due.date} onChange={setD('date')} aria-label="Due date" />
            <select value={due.hour} onChange={setD('hour')} disabled={!due.date} aria-label="Hour">
              {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
            <select value={due.minute} onChange={setD('minute')} disabled={!due.date} aria-label="Minute">
              {Array.from({ length: 60 }, (_, i) => pad(i)).map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <select value={due.ampm} onChange={setD('ampm')} disabled={!due.date} aria-label="AM or PM">
              <option value="AM">AM</option>
              <option value="PM">PM</option>
            </select>
          </div>
          {due.date && (
            <button type="button" className="btn ghost" onClick={() => setDue(splitDate(null))}>
              Clear due date
            </button>
          )}
        </div>

        {error && <p className="error">{error}</p>}
        <div className="actions">
          <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
          <button className="btn primary" disabled={busy}>{task ? 'Save changes' : 'Add task'}</button>
        </div>
      </form>
    </div>
  );
}
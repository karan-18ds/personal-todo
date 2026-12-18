const fmt = (iso) =>
  new Date(iso).toLocaleString([], { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const overdue = !task.completed && task.dueDate && new Date(task.dueDate) < new Date();

  return (
    <li className={`task ${task.completed ? 'done' : ''} p-${task.priority}`}>
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task)}
        aria-label={task.completed ? 'Reopen task' : 'Complete task'}
      />
      <div className="task-body">
        <h3>{task.title}</h3>
        {task.description && <p>{task.description}</p>}
        <div className="meta">
          <span className={`tag ${task.priority}`}>{task.priority} priority</span>
          {task.dueDate && (
            <span className={overdue ? 'due overdue' : 'due'}>
              {overdue ? 'Overdue: ' : 'Due '}{fmt(task.dueDate)}
            </span>
          )}
        </div>
      </div>
      <div className="task-actions">
        <button className="btn ghost" onClick={() => onEdit(task)}>Edit</button>
        <button className="btn ghost danger" onClick={() => onDelete(task)}>Delete</button>
      </div>
    </li>
  );
}
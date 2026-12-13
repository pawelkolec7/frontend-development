import { useState, useEffect } from 'react';

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [currentFilter, setCurrentFilter] = useState('all');

  const apiUrl = 'http://127.0.0.1:8000/tasks/';

  // Uruchamia się raz przy załadowaniu strony
  useEffect(() => {
    loadTasks();
  }, []);

  // Pobieranie zadań
  const loadTasks = () => {
    fetch(apiUrl)
      .then((res) => res.json())
      .then((data) => setTasks(data))
      .catch((err) => console.error('Błąd pobierania zadań:', err));
  };

  // Dodawanie zadania
  const addTask = () => {
    if (!newTaskTitle.trim()) return;

    fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newTaskTitle }),
    })
      .then(() => {
        setNewTaskTitle('');
        loadTasks(); // Odśwież listę po dodaniu
      });
  };

  // Obsługa Entera
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      addTask();
    }
  };

  // Zmiana statusu
  const toggleCompletion = (task) => {
    const updatedStatus = !task.completed;
    fetch(`${apiUrl}${task.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: updatedStatus }),
    })
      .then(() => loadTasks()); // Odśwież listę po zmianie statusu
  };

  // Usuwanie zadania
  const deleteTask = (id) => {
    fetch(`${apiUrl}${id}`, {
      method: 'DELETE',
    })
      .then(() => loadTasks()); // Odśwież listę po usunięciu
  };

  // Filtrowanie zadań
  const filteredTasks = tasks.filter((task) => {
    if (currentFilter === 'todo') return !task.completed;
    if (currentFilter === 'done') return task.completed;
    return true; // dla 'all'
  });

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="text-center mb-4 text-primary">
                <i className="bi bi-card-checklist"></i> Moje Zadania (React)
              </h2>

              {/* Input Area */}
              <div className="input-group mb-4">
                <input
                  type="text"
                  className="form-control form-control-lg"
                  placeholder="Co jest do zrobienia?"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
                <button className="btn btn-primary px-4" onClick={addTask}>
                  Dodaj
                </button>
              </div>

              {/* View Mode Filters */}
              <div className="d-flex justify-content-center gap-2 mb-4">
                <button
                  className={`btn btn-sm ${currentFilter === 'all' ? 'btn-dark' : 'btn-outline-dark'}`}
                  onClick={() => setCurrentFilter('all')}
                >
                  Wszystkie
                </button>
                <button
                  className={`btn btn-sm ${currentFilter === 'todo' ? 'btn-dark' : 'btn-outline-dark'}`}
                  onClick={() => setCurrentFilter('todo')}
                >
                  Do zrobienia
                </button>
                <button
                  className={`btn btn-sm ${currentFilter === 'done' ? 'btn-dark' : 'btn-outline-dark'}`}
                  onClick={() => setCurrentFilter('done')}
                >
                  Zrobione
                </button>
              </div>

              {/* Task List */}
              <ul className="list-group">
                {filteredTasks.map((task) => (
                  <li
                    key={task.id}
                    className="list-group-item d-flex justify-content-between align-items-center"
                  >
                    <div
                      className="d-flex align-items-center gap-3"
                      style={{ cursor: 'pointer' }}
                      onClick={() => toggleCompletion(task)}
                    >
                      <input
                        className="form-check-input mt-0"
                        type="checkbox"
                        checked={task.completed}
                        readOnly
                      />
                      <span
                        className={task.completed ? 'text-decoration-line-through text-muted' : ''}
                      >
                        {task.title}
                      </span>
                    </div>

                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => deleteTask(task.id)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </li>
                ))}
              </ul>

              {/* Empty State */}
              {filteredTasks.length === 0 && (
                <div className="text-center text-muted mt-4">
                  <p>Brak zadań w tym widoku.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
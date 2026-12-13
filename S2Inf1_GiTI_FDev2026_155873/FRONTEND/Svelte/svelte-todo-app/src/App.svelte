<script>
  import { onMount } from 'svelte';

  /** @type {Array<{id: number, title: string, completed: boolean}>} */
  let tasks = [];
  let newTaskTitle = '';
  let currentFilter = 'all';
  const apiUrl = 'http://127.0.0.1:8000/tasks/';

  onMount(() => {
    loadTasks();
  });

  async function loadTasks() {
    try {
      const res = await fetch(apiUrl);
      tasks = await res.json();
    } catch (err) {
      console.error('Błąd pobierania zadań:', err);
    }
  }

  async function addTask() {
    if (!newTaskTitle.trim()) return;
    
    await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newTaskTitle })
    });
    
    newTaskTitle = '';
    loadTasks();
  }

  /** @param {{id: number, title: string, completed: boolean}} task */
  async function toggleCompletion(task) {
    const updatedStatus = !task.completed;
    await fetch(`${apiUrl}${task.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: updatedStatus })
    });
    loadTasks();
  }

  /** @param {number} id */
  async function deleteTask(id) {
    await fetch(`${apiUrl}${id}`, {
      method: 'DELETE'
    });
    loadTasks();
  }

  /** @param {KeyboardEvent} event */
  function handleKeydown(event) {
    if (event.key === 'Enter') {
      addTask();
    }
  }

  $: filteredTasks = tasks.filter(/** @param {any} task */ (task) => {
    if (currentFilter === 'todo') return !task.completed;
    if (currentFilter === 'done') return task.completed;
    return true;
  });
</script>

<div class="container py-5">
  <div class="row justify-content-center">
    <div class="col-md-8 col-lg-6">
      <div class="card shadow-sm">
        <div class="card-body">
          <h2 class="text-center mb-4 text-primary">
            <i class="bi bi-card-checklist"></i> Moje Zadania (Svelte)
          </h2>

          <div class="input-group mb-4">
            <input
              type="text"
              class="form-control form-control-lg"
              placeholder="Co jest do zrobienia?"
              bind:value={newTaskTitle}
              on:keydown={handleKeydown}
            />
            <button class="btn btn-primary px-4" on:click={addTask}>Dodaj</button>
          </div>

          <div class="d-flex justify-content-center gap-2 mb-4">
            <button
              class="btn btn-sm {currentFilter === 'all' ? 'btn-dark' : 'btn-outline-dark'}"
              on:click={() => currentFilter = 'all'}
            >Wszystkie</button>
            <button
              class="btn btn-sm {currentFilter === 'todo' ? 'btn-dark' : 'btn-outline-dark'}"
              on:click={() => currentFilter = 'todo'}
            >Do zrobienia</button>
            <button
              class="btn btn-sm {currentFilter === 'done' ? 'btn-dark' : 'btn-outline-dark'}"
              on:click={() => currentFilter = 'done'}
            >Zrobione</button>
          </div>

          <ul class="list-group">
            {#each filteredTasks as task (task.id)}
              <li class="list-group-item d-flex justify-content-between align-items-center">
                
                <div 
                  class="d-flex align-items-center gap-3" 
                  style="cursor: pointer;" 
                  role="button" 
                  tabindex="0" 
                  on:click={() => toggleCompletion(task)}
                  on:keydown={(e) => e.key === 'Enter' && toggleCompletion(task)}
                >
                  <input class="form-check-input mt-0" type="checkbox" checked={task.completed} readonly />
                  <span class="{task.completed ? 'text-decoration-line-through text-muted' : ''}">
                    {task.title}
                  </span>
                </div>

                <button class="btn btn-sm btn-danger" aria-label="Usuń zadanie" on:click={() => deleteTask(task.id)}>
                  <i class="bi bi-trash"></i>
                </button>
              </li>
            {/each}
          </ul>

          {#if filteredTasks.length === 0}
            <div class="text-center text-muted mt-4">
              <p>Brak zadań w tym widoku.</p>
            </div>
          {/if}

        </div>
      </div>
    </div>
  </div>
</div>
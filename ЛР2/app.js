const mapWith = (fn, array) => array.map(fn);

const createTask = (id, title) => ({ id, title, completed: false, createdAt: Date.now() });

const addTask = (tasks, task) => tasks.concat([task]);

const toggleTaskCompleted = (tasks, id) =>
  mapWith((t) => (t.id === id ? { ...t, completed: !t.completed } : t), tasks);

const removeTask = (tasks, id) => tasks.filter((t) => t.id !== id);

const filterByStatus = (tasks, status) => {
  if (status === "active") return tasks.filter((t) => !t.completed);
  if (status === "completed") return tasks.filter((t) => t.completed);
  return tasks; // all
};

const reduceTasks = (state, action) => {
  switch (action.type) {
    case "add": {
      const trimmed = action.title.trim();
      if (!trimmed) return state;
      const newTask = createTask(action.id, trimmed);
      return { ...state, tasks: addTask(state.tasks, newTask) };
    }
    case "toggle": {
      return { ...state, tasks: toggleTaskCompleted(state.tasks, action.id) };
    }
    case "remove": {
      return { ...state, tasks: removeTask(state.tasks, action.id) };
    }
    case "filter": {
      return { ...state, filter: action.filter };
    }
    default:
      return state;
  }
};


(() => {
  /** @type {{ tasks: Array<{id:number,title:string,completed:boolean,createdAt:number}>, filter: 'all'|'active'|'completed' }} */
  let state = { tasks: [], filter: "all" };

  let nextId = 1;

  const $tasks = document.getElementById("tasks");
  const $input = document.getElementById("new-task");
  const $addBtn = document.getElementById("add-btn");
  const $filters = document.querySelectorAll(".filters .filter");

  const dispatch = (action) => {
    state = reduceTasks(state, action);
    render();
  };

  const onAdd = () => {
    dispatch({ type: "add", id: nextId++, title: $input.value || "" });
    $input.value = "";
    $input.focus();
  };

  $addBtn.addEventListener("click", onAdd);
  $input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") onAdd();
  });

  $filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.getAttribute("data-filter");
      dispatch({ type: "filter", filter });
      document.querySelectorAll(".filters .filter").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  const render = () => {
    
    while ($tasks.firstChild) $tasks.removeChild($tasks.firstChild);

    const visible = filterByStatus(state.tasks, state.filter);

    visible.forEach((t) => {
      const li = document.createElement("li");
      li.className = `task${t.completed ? " completed" : ""}`;

      const left = document.createElement("div");
      left.className = "title";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = t.completed;
      checkbox.addEventListener("change", () => dispatch({ type: "toggle", id: t.id }));

      const span = document.createElement("span");
      span.className = "name";
      span.textContent = t.title;

      left.appendChild(checkbox);
      left.appendChild(span);

      const actions = document.createElement("div");
      actions.className = "actions";

      const del = document.createElement("button");
      del.className = "btn btn-danger";
      del.textContent = "Удалить";
      del.addEventListener("click", () => dispatch({ type: "remove", id: t.id }));

      actions.appendChild(del);

      li.appendChild(left);
      li.appendChild(actions);

      $tasks.appendChild(li);
    });
  };

  render();
})();



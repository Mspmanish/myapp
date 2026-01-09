export const toISODate = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const todayISO = () => {
  const now = new Date();
  return toISODate(now);
};

export const isOverdue = (dueDateISO, status) => {
  if (!dueDateISO) return false;
  if (status === "completed") return false;
  return dueDateISO < todayISO();
};

export const sortTasks = (list, sortKey) => {
  const tasks = [...list];
  const priorityRank = { High: 3, Medium: 2, Low: 1 };

  if (sortKey === "priority_hl") {
    tasks.sort((a, b) => (priorityRank[b.priority] || 0) - (priorityRank[a.priority] || 0));
    return tasks;
  }

  if (sortKey === "title_az") {
    tasks.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    return tasks;
  }

  if (sortKey === "title_za") {
    tasks.sort((a, b) => (b.title || "").localeCompare(a.title || ""));
    return tasks;
  }

  if (sortKey === "due_upcoming") {
    tasks.sort((a, b) => {
      const ao = isOverdue(a.dueDate, a.status);
      const bo = isOverdue(b.dueDate, b.status);
      if (ao !== bo) return ao ? 1 : -1; // overdue goes down
      return (a.dueDate || "").localeCompare(b.dueDate || "");
    });
    return tasks;
  }

  if (sortKey === "due_overdue") {
    tasks.sort((a, b) => {
      const ao = isOverdue(a.dueDate, a.status);
      const bo = isOverdue(b.dueDate, b.status);
      if (ao !== bo) return ao ? -1 : 1; // overdue goes up
      return (a.dueDate || "").localeCompare(b.dueDate || "");
    });
    return tasks;
  }

  return tasks;
};

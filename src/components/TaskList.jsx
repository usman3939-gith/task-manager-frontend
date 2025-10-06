import { useState, useEffect } from "react";
import api from "../api";
import { toast } from "react-toastify";
import TaskForm from "./TaskForm";

export default function TaskList({ user }) {
  const [tasks, setTasks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");

  // Fetch tasks on mount
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await api.get("/tasks", {
          headers: { "x-auth-token": localStorage.getItem("token") },
        });
        setTasks(res.data);
      } catch {
        toast.error("Failed to fetch tasks");
      }
    };
    if (user) fetchTasks();
  }, [user]);

  // Add task
  const handleAdd = (newTask) => {
    setTasks((prev) => [...prev, newTask]);
    toast.success("Task added!");
  };

  // Delete task with Undo
  const handleDelete = (task) => {
    setTasks((prev) => prev.filter((t) => t._id !== task._id));

    const undoId = toast(
      <div>
        Task deleted!{" "}
        <button
          style={styles.undoBtn}
          onClick={() => {
            setTasks((prev) => [...prev, task]);
            toast.dismiss(undoId);
          }}
        >
          Undo
        </button>
      </div>,
      { autoClose: 2500 }
    );

    setTimeout(async () => {
      try {
        await api.delete(`/tasks/${task._id}`, {
          headers: { "x-auth-token": localStorage.getItem("token") },
        });
      } catch {
        toast.error("Failed to delete task from server");
      }
    }, 2500);
  };

  // Edit task
  const handleEdit = (task) => {
    setEditingId(task._id);
    setEditingText(task.text);
  };

  // Update task
  const handleUpdate = async (id, updatedFields) => {
    try {
      const res = await api.put(`/tasks/${id}`, updatedFields, {
        headers: { "x-auth-token": localStorage.getItem("token") },
      });
      setTasks((prev) => prev.map((t) => (t._id === id ? res.data : t)));
      setEditingId(null);
      toast.success("Task updated!");
    } catch {
      toast.error("Failed to update task");
    }
  };

  // Toggle complete
  const toggleComplete = (task) => {
    handleUpdate(task._id, { completed: !task.completed });
  };

  const styles = {
    container: { maxWidth: 500, margin: "20px auto" },
    list: { listStyle: "none", padding: 0 },
    listItem: { marginBottom: 10, display: "flex", alignItems: "center" },
    undoBtn: {
      background: "none",
      border: "none",
      color: "#fff",
      textDecoration: "underline",
      cursor: "pointer",
      marginLeft: "0.5rem",
    },
    taskText: (completed) => ({
      flex: 1,
      marginLeft: 10,
      textDecoration: completed ? "line-through" : "none",
    }),
    editingInput: { flex: 1, marginLeft: 10 },
    counters: { marginTop: 20 },
  };

  return (
    <div style={styles.container}>
      <h2>{user.username}'s Tasks</h2>

      {/* Task Form */}
      <TaskForm onAdd={handleAdd} />

      {/* Task List */}
      <ul style={styles.list}>
        {tasks.map((task) => (
          <li key={task._id} style={styles.listItem}>
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => toggleComplete(task)}
            />

            {editingId === task._id ? (
              <input
                style={styles.editingInput}
                value={editingText}
                onChange={(e) => setEditingText(e.target.value)}
              />
            ) : (
              <span style={styles.taskText(task.completed)}>{task.text}</span>
            )}

            {editingId === task._id ? (
              <>
                <button
                  className="save-btn"
                  onClick={() => handleUpdate(task._id, { text: editingText })}
                  disabled={!editingText.trim()}
                >
                  Save
                </button>
                <button
                  className="cancel-btn"
                  onClick={() => setEditingId(null)}
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <button className="edit-btn" onClick={() => handleEdit(task)}>
                  Edit
                </button>
                <button
                  className="delete-btn"
                  onClick={() => handleDelete(task)}
                >
                  Delete
                </button>
              </>
            )}
          </li>
        ))}
      </ul>

      {/* Task Counters */}
      <div style={styles.counters}>
        <strong>Total:</strong> {tasks.length} | <strong>Completed:</strong>{" "}
        {tasks.filter((t) => t.completed).length} | <strong>Pending:</strong>{" "}
        {tasks.filter((t) => !t.completed).length}
      </div>
    </div>
  );
}

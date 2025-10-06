import { useState } from "react";
import api from "../api";

export default function TaskForm({ onAdd }) {
  const [text, setText] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      const res = await api.post("/tasks", { text });
      onAdd(res.data);
      setText("");
    } catch (err) {
      console.error("Error creating task:", err);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Add a new task..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button className="add-btn" type="submit" disabled={!text.trim()}>
        Add
      </button>
    </form>
  );
}

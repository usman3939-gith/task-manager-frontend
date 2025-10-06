import { useState, useEffect } from "react";
import AuthForm from "./components/AuthForm";
import TaskList from "./components/TaskList";
import ToastProvider from "./components/ToastProvider";

export default function App() {
  const [user, setUser] = useState(null);

  // Load user from localStorage on mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const styles = {
    container: {
      padding: "2rem",
      maxWidth: 600,
      margin: "auto",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 20,
    },
  };

  return (
    <div style={styles.container}>
      <h1>Task Manager</h1>

      {!user ? (
        <AuthForm setUser={handleLogin} />
      ) : (
        <>
          <div style={styles.header}>
            <span>Welcome, {user.username}!</span>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
          <TaskList user={user} />
        </>
      )}

      <ToastProvider />
    </div>
  );
}

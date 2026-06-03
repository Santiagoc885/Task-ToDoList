"use client";

import { Card } from "@/components/Card";
import {
  createTodoList,
  getTodoList,
  type TodoItem,
} from "@/services/todolist";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Home() {
  const [valor, setValor] = useState("");
  const [todoList, setTodoList] = useState<TodoItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      const info = await getTodoList();
      if (cancelled) return;

      if (!info.ok) {
        setError(info.message ?? "No se pudo conectar con la base de datos");
        setTodoList([]);
        return;
      }

      setTodoList(info.data);
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, []);

  const addTask = async () => {
    const title = valor.trim();
    if (title === "") return;

    setLoading(true);
    setError("");

    const result = await createTodoList(title);

    if (!result.ok || !result.data) {
      setError(result.message ?? "No se pudo guardar la tarea");
      setLoading(false);
      return;
    }

    setValor("");
    setTodoList((prev) => [...prev, result.data!]);
    setLoading(false);
  };

  const startTask = (id: string) => {
    setTodoList((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, state: "inProgress", startDate: Date.now() }
          : task
      )
    );
  };

  const endTask = (id: string) => {
    setTodoList((prev) =>
      prev.map((task) =>
        task.id === id
          ? { ...task, state: "done", endDate: Date.now() }
          : task
      )
    );
  };

  const deleteTask = (id: string) => {
    setTodoList((prev) => prev.filter((task) => task.id !== id));
  };

  const goToAdmin = () => {
    router.push("/admin/users");
  };

  const pendingCount = todoList.filter((t) => t.state === "pending").length;
  const inProgressCount = todoList.filter(
    (t) => t.state === "inProgress"
  ).length;
  const doneCount = todoList.filter((t) => t.state === "done").length;

  return (
    <div className="page-wrap">
      <div className="todo-app">
        <header className="todo-header">
          <h1>Mis tareas</h1>
          <p>Organiza lo que tienes pendiente</p>
        </header>

        {error && <p className="todo-error">{error}</p>}

        {todoList.length > 0 && (
          <div className="todo-stats">
            <span className="stat-pill">{pendingCount} pendientes</span>
            <span className="stat-pill stat-pill--progress">
              {inProgressCount} en curso
            </span>
            <span className="stat-pill stat-pill--done">{doneCount} hechas</span>
          </div>
        )}

        <div className="todo-input">
          <div className="todo-input-row">
            <input
              placeholder="Escribe una tarea nueva..."
              onChange={(e) => setValor(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !loading && addTask()}
              value={valor}
              disabled={loading}
            />
          </div>
          <div className="todo-actions">
            <button
              className="btn-add"
              type="button"
              onClick={addTask}
              disabled={loading}
            >
              {loading ? "Guardando..." : "Agregar"}
            </button>
            <button className="btn-secondary" type="button" onClick={goToAdmin}>
              Admin
            </button>
          </div>
        </div>

        <div className="todo-list">
          {todoList.length === 0 ? (
            <div className="todo-empty">
              <span>📋</span>
              No hay tareas todavía.
              <br />
              Agrega la primera arriba.
            </div>
          ) : (
            todoList.map((task) => (
              <Card
                key={task.id}
                description={task.title}
                state={task.state}
                startDate={task.startDate}
                endDate={task.endDate}
                id={task.id}
                handleStart={startTask}
                handleEnd={endTask}
                handleDelete={deleteTask}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

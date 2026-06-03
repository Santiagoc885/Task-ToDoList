"use client";

import { useEffect, useState } from "react";

interface CardProps {
  description: string;
  state: "pending" | "inProgress" | "done";
  startDate: number | undefined;
  endDate: number | undefined;
  id: string;
  handleStart: (id: string) => void;
  handleEnd: (id: string) => void;
  handleDelete: (id: string) => void;
}

const stateLabel = {
  pending: "Pendiente",
  inProgress: "En progreso",
  done: "Completado",
};

export const Card = ({
  description,
  state,
  startDate,
  endDate,
  id,
  handleStart,
  handleEnd,
  handleDelete,
}: CardProps) => {
  const [TimeInProgress, setTimeInProgress] = useState("");

  useEffect(() => {
    if (!startDate) {
      return;
    }

    const interval = setInterval(() => {
      const diffTime = Date.now() - startDate;
      const diffFormated = new Date(diffTime).toISOString();
      setTimeInProgress(diffFormated.slice(11, 19));
    }, 1000);

    return () => clearInterval(interval);
  }, [startDate]);

  const totalTime = startDate && endDate && endDate - startDate;
  const totalTimeFormated =
    totalTime && new Date(totalTime).toISOString().slice(11, 19);

  return (
    <div
      className={`card2 ${state == "inProgress" ? "card-ip" : ""} ${state == "done" ? "card-done" : ""}`}
    >
      <div className="card-top">
        <div className="card-description">{description}</div>
        <div className="card-state-badge">{stateLabel[state]}</div>
      </div>

      <div className="card-timer">
        {state == "pending" && "Sin empezar"}
        {TimeInProgress && state == "inProgress" && `⏱ ${TimeInProgress}`}
        {state == "done" && totalTimeFormated && `✓ Terminó en ${totalTimeFormated}`}
      </div>

      {state == "pending" && (
        <button
          className="btn-start"
          type="button"
          onClick={() => handleStart(id)}
        >
          Iniciar
        </button>
      )}

      {state == "inProgress" && (
        <button className="btn-end" type="button" onClick={() => handleEnd(id)}>
          Finalizar
        </button>
      )}

      {state == "done" && (
        <button
          className="btn-delete"
          type="button"
          onClick={() => handleDelete(id)}
        >
          Eliminar
        </button>
      )}
    </div>
  );
};

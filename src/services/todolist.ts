export type TodoItem = {
  id: string;
  title: string;
  state: "pending" | "inProgress" | "done";
  startDate?: number;
  endDate?: number;
};

type ApiResponse = {
  data?: TodoItem | TodoItem[];
  code?: number;
  message?: string;
};

export const getTodoList = async (): Promise<{ ok: boolean; data: TodoItem[]; message?: string }> => {
  try {
    const res = await fetch("/api/todolist");
    const json: ApiResponse = await res.json();
    const list = Array.isArray(json.data) ? json.data : [];

    return {
      ok: res.ok,
      data: list,
      message: json.message,
    };
  } catch (err) {
    console.error(err);
    return { ok: false, data: [], message: "No se pudo cargar la lista" };
  }
};

export const createTodoList = async (
  title: string
): Promise<{ ok: boolean; data?: TodoItem; message?: string }> => {
  try {
    const res = await fetch("/api/todolist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    const json: ApiResponse = await res.json();

    return {
      ok: res.ok,
      data: !Array.isArray(json.data) ? json.data : undefined,
      message: json.message,
    };
  } catch (err) {
    console.error(err);
    return { ok: false, message: "Error de red al guardar" };
  }
};

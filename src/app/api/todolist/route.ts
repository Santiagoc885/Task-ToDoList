import Todolist from "@/database/models/todolist";
import connectDB from "@/lib/database";

function mapTodoDoc(doc: {
  _id: unknown;
  title: string;
  state: string;
  startDate?: Date | null;
  endDate?: Date | null;
}) {
  return {
    id: String(doc._id),
    title: doc.title,
    state: doc.state,
    startDate: doc.startDate
      ? new Date(doc.startDate).getTime()
      : undefined,
    endDate: doc.endDate ? new Date(doc.endDate).getTime() : undefined,
  };
}

export async function GET() {
  try {
    await connectDB();

    const docs = await Todolist.find({}).lean();
    const data = docs.map(mapTodoDoc);

    return Response.json({
      data,
      code: 200,
      message: "el servicio contesto",
    });
  } catch (err) {
    console.error(err);
    return Response.json(
      {
        data: [],
        code: 500,
        message: "Error al conectar con MongoDB",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await connectDB();

    const body = await request.json();
    const title = typeof body?.title === "string" ? body.title.trim() : "";

    if (!title) {
      return Response.json(
        { code: 400, message: "El título es obligatorio" },
        { status: 400 }
      );
    }

    const doc = await Todolist.create({
      title,
      state: "pending",
    });

    const plain = doc.toObject();

    return Response.json(
      {
        data: mapTodoDoc(plain),
        code: 201,
        message: "Tarea creada",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return Response.json(
      { code: 500, message: "Error al guardar la tarea" },
      { status: 500 }
    );
  }
}

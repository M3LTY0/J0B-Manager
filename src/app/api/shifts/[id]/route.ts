import { supabaseAs } from "@/lib/supabase";
import { addedSchema, shiftSchema } from "@/schemas/shifts";

interface RouteProps {
  params: Promise<{ id: string }>;
}

export const PATCH = async (request: Request, { params }: RouteProps) => {
  const { id } = await params;

  const authHeader = request.headers.get("Authorization");
  if (!authHeader) {
    return Response.json({ error: "Log in to edit shifts" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { error: "The request body must be JSON" },
      { status: 400 },
    );
  }

  const addedResult = addedSchema.safeParse(body);
  const shiftResult = shiftSchema.safeParse(body);

  let updates:
    | { Added: boolean }
    | {
        employeeName: string;
        date: string;
        startTime: string;
        endTime: string;
        task: string;
      };

  if (addedResult.success) {
    updates = { Added: addedResult.data.Added };
  } else if (shiftResult.success) {
    updates = shiftResult.data;
  } else {
    return Response.json(
      { error: shiftResult.error.issues[0].message },
      { status: 400 },
    );
  }

  const { data, error } = await supabaseAs(authHeader)
    .from("shifts")
    .update(updates)
    .eq("id", id)
    .select();

  if (error) {
    const status = error.code === "42501" ? 403 : 500;
    return Response.json({ error: error.message }, { status });
  }

  if (data.length === 0) {
    return Response.json(
      { error: "No shift with that id that you can change" },
      { status: 404 },
    );
  }

  return Response.json(data[0]);
};

export const DELETE = async (request: Request, { params }: RouteProps) => {
  const { id } = await params;

  const authHeader = request.headers.get("Authorization");
  if (!authHeader) {
    return Response.json({ error: "Log in to delete shifts" }, { status: 401 });
  }

  const { data, error } = await supabaseAs(authHeader)
    .from("shifts")
    .delete()
    .eq("id", id)
    .select();

  if (error) {
    const status = error.code === "42501" ? 403 : 500;
    return Response.json({ error: error.message }, { status });
  }

  if (data.length === 0) {
    return Response.json(
      { error: "No shift with that id that you can delete" },
      { status: 404 },
    );
  }

  return Response.json({ message: "Deleted" });
};

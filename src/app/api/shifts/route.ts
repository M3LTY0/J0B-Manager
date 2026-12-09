import { supabaseAs } from "@/lib/supabase";
import { shiftSchema } from "@/schemas/shifts";

export const GET = async (request: Request) => {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader) {
    return Response.json({ error: "Log in to see shifts" }, { status: 401 });
  }

  const { data, error } = await supabaseAs(authHeader)
    .from("shifts")
    .select("*")
    .order("id");

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
  return Response.json(data, { status: 200 });
};

export const POST = async (request: Request) => {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader) {
    return Response.json({ error: "Log in to add a shift" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "The request body must be JSON" }, { status: 400 });
  }

  const result = shiftSchema.safeParse(body);

  if (!result.success) {
    return Response.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  const { data, error } = await supabaseAs(authHeader)
    .from("shifts")
    .insert(result.data)
    .select()
    .single();

  if (error) {
    const status = error.code === "42501" ? 403 : 500;
    return Response.json({ error: error.message }, { status });
  }
  return Response.json(data, { status: 201 });
};

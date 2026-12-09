import { z } from "zod";

// ---- New shift schema: what a manager must fill in to add a shift ----
export const shiftSchema = z.object({
  employeeName: z.string().trim().min(2, { error: "Enter the employee's name." }),
  // A date like "2026-12-08"
  date: z.iso.date({ error: "Enter the date as YYYY-MM-DD." }),
  // Times like "9:00 AM"
  startTime: z.string().trim().min(1, { error: "Enter a start time." }),
  endTime: z.string().trim().min(1, { error: "Enter an end time." }),
  // The task is optional, so it can be left empty
  task: z.string().trim(),
});

// ---- Types: a submitted shift, and a shift once saved in the database ----
export type Shift = z.infer<typeof shiftSchema>;
export type SavedShift = Shift & { id: number };

export const addedSchema = z.object({
  Added: z.boolean({ error: "Added must be true or false." }),
});
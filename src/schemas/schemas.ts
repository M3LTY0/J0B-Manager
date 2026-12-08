import {z} from 'zod';

export const logInSchema = z.object({
    email: z.string().email({ message: 'Invalid email address' }),
    password: z.string().min(1, { message: 'Password is required' }),
});

export const signUpSchema = z.object({
    fullName: z.string().min(1, { message: 'Full name is required' }),
    email: z.string().email({ message: 'Invalid email address' }),
    password: z.string().min(8, { message: 'Password must be at least 8 characters' }),
    confirmPassword: z.string().min(1, { message: 'Please confirm your password' }),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'], // path of the error
});

// Used by admins editing a shift. Dates are 'YYYY-MM-DD', times are 24h 'HH:MM'.
// Rejects dates like 2026-02-31, which JavaScript would otherwise roll over to March.
function isRealDate(value: string): boolean {
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

const TIME_24H = /^([01]\d|2[0-3]):[0-5]\d$/;
const time24h = z.string().regex(TIME_24H, { message: 'Use 24-hour time, e.g. 09:00' });

export const shiftSchema = z.object({
    date: z.string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, { message: 'Use the format YYYY-MM-DD' })
        .refine(isRealDate, { message: 'Not a real date' }),
    startTime: time24h,
    endTime: time24h,
    role: z.string().trim().min(1, { message: 'Role is required' }),
    location: z.string().trim().min(1, { message: 'Location is required' }),
    status: z.enum(['upcoming', 'completed']),
}).refine((data) =>
    // Only compare once both times are valid, so a bad start time isn't also reported on End.
    !TIME_24H.test(data.startTime) || !TIME_24H.test(data.endTime) || data.endTime > data.startTime, {
    message: 'End time must be after start time',
    path: ['endTime'],
});

export type ShiftFormValues = z.infer<typeof shiftSchema>;
export type loginInput = z.infer<typeof logInSchema>
export type signUpInput = z.infer<typeof signUpSchema>
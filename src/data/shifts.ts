// Placeholder shift data.
// Replace this with the real employee/shift data once that part of the app is built.

export type Shift = {
  id: string;
  employeeName: string;
  date: string; // "2026-12-08"
  startTime: string; //  "9:00 AM"
  endTime: string; // "5:00 PM"
  task: string;
};

export const sampleShifts: Shift[] = [
  {
    id: '1',
    employeeName: 'Alex Smith',
    date: '2026-12-08',
    startTime: '9:00 AM',
    endTime: '5:00 PM',
    task: 'Front counter',
  },
  {
    id: '2',
    employeeName: 'Jordan Lee',
    date: '2026-12-08',
    startTime: '12:00 PM',
    endTime: '8:00 PM',
    task: 'Stock room',
  },
];

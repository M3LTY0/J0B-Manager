'use client';

import { useRouter } from 'next/navigation';
import { Fragment, useContext, useEffect, useState } from 'react';

import { AuthContext } from '@/lib/AuthProvider';
import { SavedShift } from '@/schemas/shifts';

const headingClass = 'text-xl font-semibold text-slate-900';
const cardClass = 'flex flex-col gap-2 rounded-xl bg-slate-100 p-4';
const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-slate-900 focus:border-blue-500 focus:outline-none';
const mutedClass = 'text-slate-500';
const primaryButtonClass =
  'rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 cursor-pointer';
const secondaryButtonClass =
  'rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer';
const deleteButtonClass =
  'rounded-lg border border-rose-600 px-4 py-2 font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer';
const toggleButtonClass = 'px-3.5 font-semibold cursor-pointer';

// Two buttons for picking AM or PM. The selected one is filled in blue.
function AmPmToggle(props: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="flex overflow-hidden rounded-lg border border-blue-600">
      <button
        type="button"
        aria-pressed={props.value === 'AM'}
        className={props.value === 'AM'
            ? `${toggleButtonClass} bg-blue-600 text-white`
            : `${toggleButtonClass} bg-white text-blue-600`}
        onClick={() => props.onChange('AM')}>
        AM
      </button>
      <button
        type="button"
        aria-pressed={props.value === 'PM'}
        className={props.value === 'PM'
            ? `${toggleButtonClass} bg-blue-600 text-white`
            : `${toggleButtonClass} bg-white text-blue-600`}
        onClick={() => props.onChange('PM')}>
        PM
      </button>
    </div>
  );
}

// The database stores times as 24-hour "17:00:00". This turns it into "5:00 PM".
function formatTime(databaseTime: string) {
  const parts = databaseTime.split(':');
  const hour = Number(parts[0]);
  const minutes = parts[1];
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return hour12 + ':' + minutes + ' ' + period;
}

// Splits "9:00 AM" into the time ("9:00") and AM/PM ("AM")
function splitTime(fullTime: string) {
  const parts = fullTime.split(' ');
  const time = parts[0];
  const period = parts[1] === 'PM' ? 'PM' : 'AM';
  return { time, period };
}

export default function ManagerPage() {
  // Only managers can see this page. Logged-out users go to /login, employees go to /employee.
  const { session, loading, manager } = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (loading) {
      return;
    }
    if (session === null) {
      router.replace('/login');
    } else if (!manager) {
      router.replace('/employee');
    }
  }, [loading, session, manager, router]);

  // All the shifts shown on the screen
  const [shifts, setShifts] = useState<SavedShift[]>([]);

  // Load the shifts from the API once the user is logged in
  useEffect(() => {
    if (session === null) {
      return;
    }

    fetch('/api/shifts', {
      headers: { Authorization: `Bearer ${session.access_token}` },
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          alert(data.error);
          return;
        }
        setShifts(data);
      })
      .catch(() => alert('Could not load shifts.'));
  }, [session]);

  // The headers every request needs, so the API knows who is logged in
  const headers = {
    Authorization: `Bearer ${session?.access_token}`,
    'Content-Type': 'application/json',
  };

  // The values typed into the form
  const [employeeName, setEmployeeName] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [startPeriod, setStartPeriod] = useState('AM');
  const [endTime, setEndTime] = useState('');
  const [endPeriod, setEndPeriod] = useState('PM');
  const [task, setTask] = useState('');

  // The id of the shift being edited, or null when adding a new shift
  const [editingId, setEditingId] = useState<number | null>(null);

  // The most recently deleted shift and where it was in the list, so it can be undone
  const [deletedShift, setDeletedShift] = useState<SavedShift | null>(null);
  const [deletedIndex, setDeletedIndex] = useState(0);

  // Hide the undo bar 5 seconds after a shift is deleted.
  // If another shift is deleted first, the old timer is cancelled and a new one starts.
  useEffect(() => {
    if (deletedShift === null) {
      return;
    }

    const timer = setTimeout(() => {
      setDeletedShift(null);
    }, 5000);

    return () => clearTimeout(timer);
  }, [deletedShift]);

  function clearForm() {
    setEmployeeName('');
    setDate('');
    setStartTime('');
    setStartPeriod('AM');
    setEndTime('');
    setEndPeriod('PM');
    setTask('');
    setEditingId(null);
  }

  async function handleSave() {
    if (employeeName === '' || date === '' || startTime === '' || endTime === '') {
      alert('Please fill in the employee, date, start time and end time.');
      return;
    }

    // Join the time and AM/PM together, e.g. "9:00" + "AM" = "9:00 AM"
    const shiftData = {
      employeeName: employeeName,
      date: date,
      startTime: startTime + ' ' + startPeriod,
      endTime: endTime + ' ' + endPeriod,
      task: task,
    };

    if (editingId === null) {
      // Add a new shift
      const response = await fetch('/api/shifts', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(shiftData),
      });
      const data = await response.json();
      if (!response.ok) {
        alert(data.error);
        return;
      }
      setShifts([...shifts, data]);
    } else {
      // Update the shift that is being edited
      const response = await fetch(`/api/shifts/${editingId}`, {
        method: 'PATCH',
        headers: headers,
        body: JSON.stringify(shiftData),
      });
      const data = await response.json();
      if (!response.ok) {
        alert(data.error);
        return;
      }
      const updatedShifts = shifts.map((shift) => {
        if (shift.id === editingId) {
          return data;
        }
        return shift;
      });
      setShifts(updatedShifts);
    }

    clearForm();
  }

  function handleEdit(shift: SavedShift) {
    const start = splitTime(formatTime(shift.startTime));
    const end = splitTime(formatTime(shift.endTime));

    setEmployeeName(shift.employeeName);
    setDate(shift.date);
    setStartTime(start.time);
    setStartPeriod(start.period);
    setEndTime(end.time);
    setEndPeriod(end.period);
    setTask(shift.task);
    setEditingId(shift.id);
  }

  async function handleDelete(id: number) {
    const response = await fetch(`/api/shifts/${id}`, {
      method: 'DELETE',
      headers: headers,
    });
    if (!response.ok) {
      const data = await response.json();
      alert(data.error);
      return;
    }

    // Remember the shift and its position so it can be put back
    const index = shifts.findIndex((shift) => shift.id === id);
    setDeletedShift(shifts[index]);
    setDeletedIndex(index);

    // Keep every shift except the one being deleted
    const remainingShifts = shifts.filter((shift) => shift.id !== id);
    setShifts(remainingShifts);

    // If the deleted shift was open in the form, clear the form
    if (editingId === id) {
      clearForm();
    }
  }

  async function handleUndo() {
    if (deletedShift === null) {
      return;
    }

    // The shift is already deleted from the database, so add it back (it gets a new id)
    const response = await fetch('/api/shifts', {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        employeeName: deletedShift.employeeName,
        date: deletedShift.date,
        startTime: deletedShift.startTime,
        endTime: deletedShift.endTime,
        task: deletedShift.task,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      alert(data.error);
      return;
    }

    // Put the shift back where it was
    const restoredShifts = [...shifts];
    restoredShifts.splice(deletedIndex, 0, data);
    setShifts(restoredShifts);

    setDeletedShift(null);
  }

  // The undo bar, shown in the list where the deleted shift used to be
  let undoBar = null;
  if (deletedShift !== null) {
    undoBar = (
      <div className="flex items-center justify-between rounded-lg bg-slate-800 p-3" role="status">
        <span className="text-white">Deleted {deletedShift.employeeName}&apos;s shift</span>
        <button type="button" className="font-bold text-blue-300 cursor-pointer" onClick={handleUndo}>
          Undo
        </button>
      </div>
    );
  }

  // Don't flash the page while checking the session or redirecting
  if (loading || session === null || !manager) {
    return null;
  }

  return (
    <main className="flex-1 bg-white">
      <div className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
        <h1 className="text-3xl font-bold text-slate-900">Manager</h1>

        {/* Form for adding or editing a shift */}
        <section className={cardClass}>
          <h2 className={headingClass}>{editingId === null ? 'Add a shift' : 'Edit shift'}</h2>

          <input
            className={inputClass}
            placeholder="Employee name"
            aria-label="Employee name"
            value={employeeName}
            onChange={(event) => setEmployeeName(event.target.value)}
          />
          <input
            className={inputClass}
            placeholder="Date (YYYY-MM-DD)"
            aria-label="Date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
          <div className="flex gap-2">
            <input
              className={`${inputClass} flex-1 min-w-0`}
              placeholder="Start (9:00)"
              aria-label="Start time"
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
            />
            <AmPmToggle value={startPeriod} onChange={setStartPeriod} />
          </div>
          <div className="flex gap-2">
            <input
              className={`${inputClass} flex-1 min-w-0`}
              placeholder="End (5:00)"
              aria-label="End time"
              value={endTime}
              onChange={(event) => setEndTime(event.target.value)}
            />
            <AmPmToggle value={endPeriod} onChange={setEndPeriod} />
          </div>
          <input
            className={inputClass}
            placeholder="Task (optional)"
            aria-label="Task"
            value={task}
            onChange={(event) => setTask(event.target.value)}
          />

          <button type="button" className={primaryButtonClass} onClick={handleSave}>
            {editingId === null ? 'Add shift' : 'Save changes'}
          </button>

          {editingId !== null && (
            <button type="button" className={secondaryButtonClass} onClick={clearForm}>
              Cancel
            </button>
          )}
        </section>

        {/* List of shifts */}
        <h2 className={headingClass}>Shifts</h2>

        {shifts.length === 0 && <p className={mutedClass}>No shifts yet.</p>}

        {shifts.map((shift, index) => (
          <Fragment key={shift.id}>
            {/* Show the undo bar above the shift that moved into the deleted shift's spot */}
            {index === deletedIndex && undoBar}

            <article className={cardClass}>
              <p className="text-lg font-semibold text-slate-900">{shift.employeeName}</p>
              <p className={mutedClass}>
                {shift.date} · {formatTime(shift.startTime)} – {formatTime(shift.endTime)}
              </p>
              {shift.task !== '' && <p>Task: {shift.task}</p>}

              <div className="flex gap-2">
                <button
                  type="button"
                  className={`${secondaryButtonClass} flex-1`}
                  onClick={() => handleEdit(shift)}>
                  Edit
                </button>
                <button
                  type="button"
                  className={`${deleteButtonClass} flex-1`}
                  onClick={() => handleDelete(shift.id)}>
                  Delete
                </button>
              </div>
            </article>
          </Fragment>
        ))}

        {/* If the deleted shift was at the bottom of the list, show the undo bar at the bottom */}
        {deletedIndex >= shifts.length && undoBar}
      </div>
    </main>
  );
}

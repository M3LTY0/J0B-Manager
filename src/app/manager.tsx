import { Fragment, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { sampleShifts, Shift } from '@/data/shifts';

// Two buttons for picking AM or PM. The selected one is filled in blue.
function AmPmToggle(props: { value: string; onChange: (value: string) => void }) {
  return (
    <View style={styles.toggle}>
      <Pressable
        style={[styles.toggleButton, props.value === 'AM' && styles.toggleButtonSelected]}
        onPress={() => props.onChange('AM')}>
        <Text style={props.value === 'AM' ? styles.toggleTextSelected : styles.toggleText}>AM</Text>
      </Pressable>
      <Pressable
        style={[styles.toggleButton, props.value === 'PM' && styles.toggleButtonSelected]}
        onPress={() => props.onChange('PM')}>
        <Text style={props.value === 'PM' ? styles.toggleTextSelected : styles.toggleText}>PM</Text>
      </Pressable>
    </View>
  );
}

// Splits "9:00 AM" into the time ("9:00") and AM/PM ("AM")
function splitTime(fullTime: string) {
  const parts = fullTime.split(' ');
  const time = parts[0];
  const period = parts[1] === 'PM' ? 'PM' : 'AM';
  return { time, period };
}

export default function ManagerScreen() {
  // All the shifts shown on the screen
  const [shifts, setShifts] = useState<Shift[]>(sampleShifts);

  // The values typed into the form
  const [employeeName, setEmployeeName] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [startPeriod, setStartPeriod] = useState('AM');
  const [endTime, setEndTime] = useState('');
  const [endPeriod, setEndPeriod] = useState('PM');
  const [task, setTask] = useState('');

  // The id of the shift being edited, or null when adding a new shift
  const [editingId, setEditingId] = useState<string | null>(null);

  // The most recently deleted shift and where it was in the list, so it can be undone
  const [deletedShift, setDeletedShift] = useState<Shift | null>(null);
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

  function handleSave() {
    if (employeeName === '' || date === '' || startTime === '' || endTime === '') {
      alert('Please fill in the employee, date, start time and end time.');
      return;
    }

    // Join the time and AM/PM together, e.g. "9:00" + "AM" = "9:00 AM"
    const fullStartTime = startTime + ' ' + startPeriod;
    const fullEndTime = endTime + ' ' + endPeriod;

    if (editingId === null) {
      //Add a new shift
      const newShift: Shift = {
        id: Date.now().toString(),
        employeeName: employeeName,
        date: date,
        startTime: fullStartTime,
        endTime: fullEndTime,
        task: task,
      };
      setShifts([...shifts, newShift]);
    } else {
      // Update the shift that is being edited
      const updatedShifts = shifts.map((shift) => {
        if (shift.id === editingId) {
          return {
            id: shift.id,
            employeeName: employeeName,
            date: date,
            startTime: fullStartTime,
            endTime: fullEndTime,
            task: task,
          };
        }
        return shift;
      });
      setShifts(updatedShifts);
    }

    clearForm();
  }

  function handleEdit(shift: Shift) {
    const start = splitTime(shift.startTime);
    const end = splitTime(shift.endTime);

    setEmployeeName(shift.employeeName);
    setDate(shift.date);
    setStartTime(start.time);
    setStartPeriod(start.period);
    setEndTime(end.time);
    setEndPeriod(end.period);
    setTask(shift.task);
    setEditingId(shift.id);
  }

  function handleDelete(id: string) {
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

  function handleUndo() {
    if (deletedShift === null) {
      return;
    }

    // Put the deleted shift back where it was
    const restoredShifts = [...shifts];
    restoredShifts.splice(deletedIndex, 0, deletedShift);
    setShifts(restoredShifts);

    setDeletedShift(null);
  }

  // The undo bar, shown in the list where the deleted shift used to be
  let undoBar = null;
  if (deletedShift !== null) {
    undoBar = (
      <View style={styles.undoBar}>
        <Text style={styles.undoText}>Deleted {deletedShift.employeeName}&apos;s shift</Text>
        <Pressable onPress={handleUndo}>
          <Text style={styles.undoButtonText}>Undo</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Manager</Text>

        {/* Form for adding or editing a shift */}
        <View style={styles.card}>
          <Text style={styles.heading}>{editingId === null ? 'Add a shift' : 'Edit shift'}</Text>

          <TextInput
            style={styles.input}
            placeholder="Employee name"
            value={employeeName}
            onChangeText={setEmployeeName} />
          <TextInput
            style={styles.input}
            placeholder="Date (YYYY-MM-DD)"
            value={date}
            onChangeText={setDate} />
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.grow]}
              placeholder="Start (9:00)"
              value={startTime}
              onChangeText={setStartTime} />
            <AmPmToggle value={startPeriod} onChange={setStartPeriod} />
          </View>
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.grow]}
              placeholder="End (5:00)"
              value={endTime}
              onChangeText={setEndTime} />
            <AmPmToggle value={endPeriod} onChange={setEndPeriod} />
          </View>
          <TextInput
            style={styles.input}
            placeholder="Task (optional)"
            value={task}
            onChangeText={setTask} />

          <Pressable style={styles.button} onPress={handleSave}>
            <Text style={styles.buttonText}>{editingId === null ? 'Add shift' : 'Save changes'}</Text>
          </Pressable>

          {editingId !== null && (
            <Pressable style={styles.secondaryButton} onPress={clearForm}>
              <Text style={styles.secondaryButtonText}>Cancel</Text>
            </Pressable>
          )}
        </View>

        {/* List of shifts */}
        <Text style={styles.heading}>Shifts</Text>

        {shifts.length === 0 && <Text style={styles.muted}>No shifts yet.</Text>}

        {shifts.map((shift, index) => (
          <Fragment key={shift.id}>
            {/* Show the undo bar above the shift that moved into the deleted shift's spot */}
            {index === deletedIndex && undoBar}

            <View style={styles.card}>
              <Text style={styles.shiftName}>{shift.employeeName}</Text>
              <Text style={styles.muted}>
                {shift.date} · {shift.startTime} – {shift.endTime}
              </Text>
              {shift.task !== '' && <Text>Task: {shift.task}</Text>}

              <View style={styles.row}>
                <Pressable style={[styles.secondaryButton, styles.grow]} onPress={() => handleEdit(shift)}>
                  <Text style={styles.secondaryButtonText}>Edit</Text>
                </Pressable>
                <Pressable style={[styles.deleteButton, styles.grow]} onPress={() => handleDelete(shift.id)}>
                  <Text style={styles.deleteButtonText}>Delete</Text>
                </Pressable>
              </View>
            </View>
          </Fragment>
        ))}

        {/* If the deleted shift was at the bottom of the list, show the undo bar at the bottom */}
        {deletedIndex >= shifts.length && undoBar}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    padding: 24,
    gap: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  heading: {
    fontSize: 20,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#F0F0F3',
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#D0D0D5',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  grow: {
    flex: 1,
  },
  toggle: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#208AEF',
    borderRadius: 8,
    overflow: 'hidden',
  },
  toggleButton: {
    paddingHorizontal: 14,
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  toggleButtonSelected: {
    backgroundColor: '#208AEF',
  },
  toggleText: {
    color: '#208AEF',
    fontWeight: '600',
  },
  toggleTextSelected: {
    color: '#ffffff',
    fontWeight: '600',
  },
  button: {
    backgroundColor: '#208AEF',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#208AEF',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#208AEF',
    fontWeight: '600',
  },
  deleteButton: {
    borderWidth: 1,
    borderColor: '#D93025',
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#D93025',
    fontWeight: '600',
  },
  undoBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#323232',
    borderRadius: 8,
    padding: 12,
  },
  undoText: {
    color: '#ffffff',
  },
  undoButtonText: {
    color: '#8AB4F8',
    fontWeight: 'bold',
  },
  shiftName: {
    fontSize: 18,
    fontWeight: '600',
  },
  muted: {
    color: '#60646C',
  },
});

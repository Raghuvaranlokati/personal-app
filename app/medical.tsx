import React, { useEffect, useState } from 'react';

// Types
interface BMIRecord {
  id: string;
  date: string;
  height: number;
  weight: number;
  age: number;
  gender?: string;
  bmi: number;
  category: string;
}

interface BloodGroupRecord {
  id: string;
  date: string;
  bloodType: string;
}

interface JournalNote {
  id: string;
  date: string;
  content: string;
  image?: string;
}

interface DoctorAppointment {
  id: string;
  doctorName: string;
  dateTime: string;
  reason: string;
  hospital: string;
  notes: string;
  reminderEnabled: boolean;
}

interface MedicineReminder {
  id: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  foodTiming: string;
  startDate: string;
  endDate: string;
  alertTime: string;
  reminderEnabled: boolean;
}

interface WorkoutExercise {
  id: string;
  category: string;
  exerciseName: string;
  sets: number;
  reps: number;
  restTime: string;
  description: string;
  videoLink: string;
}

interface Supplement {
  id: string;
  name: string;
  purpose: string;
  worksOn: string;
  dosage: string;
  timing: string;
  infoLink: string;
  purchaseLink: string;
}

const MedicalTracker: React.FC = () => {
  // State for all sections
  const [bmiRecords, setBmiRecords] = useState<BMIRecord[]>([]);
  const [bloodGroupRecords, setBloodGroupRecords] = useState<BloodGroupRecord[]>([]);
  const [journalNotes, setJournalNotes] = useState<JournalNote[]>([]);
  const [appointments, setAppointments] = useState<DoctorAppointment[]>([]);
  const [medicines, setMedicines] = useState<MedicineReminder[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutExercise[]>([]);
  const [supplements, setSupplements] = useState<Supplement[]>([]);

  // BMI Calculator State
  const [bmiInput, setBmiInput] = useState({
    height: '',
    weight: '',
    age: '',
    gender: ''
  });
  const [bmiResult, setBmiResult] = useState<{ value: number; category: string } | null>(null);

  // Form States
  const [bloodType, setBloodType] = useState('');
  const [journalContent, setJournalContent] = useState('');
  const [appointmentForm, setAppointmentForm] = useState({
    doctorName: '',
    dateTime: '',
    reason: '',
    hospital: '',
    notes: ''
  });
  const [medicineForm, setMedicineForm] = useState({
    medicineName: '',
    dosage: '',
    frequency: '',
    foodTiming: '',
    startDate: '',
    endDate: '',
    alertTime: ''
  });
  const [workoutForm, setWorkoutForm] = useState({
    category: '',
    exerciseName: '',
    sets: '',
    reps: '',
    restTime: '',
    description: '',
    videoLink: ''
  });
  const [supplementForm, setSupplementForm] = useState({
    name: '',
    purpose: '',
    worksOn: '',
    dosage: '',
    timing: '',
    infoLink: '',
    purchaseLink: ''
  });

  // Load data from localStorage on component mount
  useEffect(() => {
    const loadData = () => {
      const savedBmiRecords = localStorage.getItem('bmiRecords');
      const savedBloodGroups = localStorage.getItem('bloodGroupRecords');
      const savedJournalNotes = localStorage.getItem('journalNotes');
      const savedAppointments = localStorage.getItem('appointments');
      const savedMedicines = localStorage.getItem('medicines');
      const savedWorkouts = localStorage.getItem('workouts');
      const savedSupplements = localStorage.getItem('supplements');

      if (savedBmiRecords) setBmiRecords(JSON.parse(savedBmiRecords));
      if (savedBloodGroups) setBloodGroupRecords(JSON.parse(savedBloodGroups));
      if (savedJournalNotes) setJournalNotes(JSON.parse(savedJournalNotes));
      if (savedAppointments) setAppointments(JSON.parse(savedAppointments));
      if (savedMedicines) setMedicines(JSON.parse(savedMedicines));
      if (savedWorkouts) setWorkouts(JSON.parse(savedWorkouts));
      if (savedSupplements) setSupplements(JSON.parse(savedSupplements));
    };

    loadData();
  }, []);

  // Save data to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('bmiRecords', JSON.stringify(bmiRecords));
  }, [bmiRecords]);

  useEffect(() => {
    localStorage.setItem('bloodGroupRecords', JSON.stringify(bloodGroupRecords));
  }, [bloodGroupRecords]);

  useEffect(() => {
    localStorage.setItem('journalNotes', JSON.stringify(journalNotes));
  }, [journalNotes]);

  useEffect(() => {
    localStorage.setItem('appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('medicines', JSON.stringify(medicines));
  }, [medicines]);

  useEffect(() => {
    localStorage.setItem('workouts', JSON.stringify(workouts));
  }, [workouts]);

  useEffect(() => {
    localStorage.setItem('supplements', JSON.stringify(supplements));
  }, [supplements]);

  // BMI Calculator Functions
  const calculateBMI = () => {
    const height = parseFloat(bmiInput.height);
    const weight = parseFloat(bmiInput.weight);
    
    if (height > 0 && weight > 0) {
      const bmiValue = weight / ((height / 100) ** 2);
      let category = '';
      
      if (bmiValue < 18.5) category = 'Underweight';
      else if (bmiValue < 25) category = 'Normal';
      else if (bmiValue < 30) category = 'Overweight';
      else category = 'Obese';
      
      setBmiResult({ value: parseFloat(bmiValue.toFixed(2)), category });
    }
  };

  const saveBMIResult = () => {
    if (bmiResult) {
      const newRecord: BMIRecord = {
        id: Date.now().toString(),
        date: new Date().toLocaleDateString(),
        height: parseFloat(bmiInput.height),
        weight: parseFloat(bmiInput.weight),
        age: parseInt(bmiInput.age) || 0,
        gender: bmiInput.gender,
        bmi: bmiResult.value,
        category: bmiResult.category
      };
      setBmiRecords([...bmiRecords, newRecord]);
      setBmiResult(null);
      setBmiInput({ height: '', weight: '', age: '', gender: '' });
    }
  };

  const deleteBMIRecord = (id: string) => {
    setBmiRecords(bmiRecords.filter(record => record.id !== id));
  };

  // Blood Group Functions
  const saveBloodGroup = () => {
    if (bloodType) {
      const newRecord: BloodGroupRecord = {
        id: Date.now().toString(),
        date: new Date().toLocaleDateString(),
        bloodType
      };
      setBloodGroupRecords([...bloodGroupRecords, newRecord]);
      setBloodType('');
    }
  };

  const deleteBloodGroup = (id: string) => {
    setBloodGroupRecords(bloodGroupRecords.filter(record => record.id !== id));
  };

  // Journal Functions
  const saveJournalNote = () => {
    if (journalContent.trim()) {
      const newNote: JournalNote = {
        id: Date.now().toString(),
        date: new Date().toLocaleString(),
        content: journalContent
      };
      setJournalNotes([...journalNotes, newNote]);
      setJournalContent('');
    }
  };

  const deleteJournalNote = (id: string) => {
    setJournalNotes(journalNotes.filter(note => note.id !== id));
  };

  // Appointment Functions
  const saveAppointment = () => {
    if (appointmentForm.doctorName && appointmentForm.dateTime) {
      const newAppointment: DoctorAppointment = {
        id: Date.now().toString(),
        doctorName: appointmentForm.doctorName,
        dateTime: appointmentForm.dateTime,
        reason: appointmentForm.reason,
        hospital: appointmentForm.hospital,
        notes: appointmentForm.notes,
        reminderEnabled: true
      };
      setAppointments([...appointments, newAppointment]);
      setAppointmentForm({ doctorName: '', dateTime: '', reason: '', hospital: '', notes: '' });
    }
  };

  const toggleAppointmentReminder = (id: string) => {
    setAppointments(appointments.map(apt => 
      apt.id === id ? { ...apt, reminderEnabled: !apt.reminderEnabled } : apt
    ));
  };

  const deleteAppointment = (id: string) => {
    setAppointments(appointments.filter(apt => apt.id !== id));
  };

  // Medicine Functions
  const saveMedicine = () => {
    if (medicineForm.medicineName && medicineForm.dosage) {
      const newMedicine: MedicineReminder = {
        id: Date.now().toString(),
        medicineName: medicineForm.medicineName,
        dosage: medicineForm.dosage,
        frequency: medicineForm.frequency,
        foodTiming: medicineForm.foodTiming,
        startDate: medicineForm.startDate,
        endDate: medicineForm.endDate,
        alertTime: medicineForm.alertTime,
        reminderEnabled: true
      };
      setMedicines([...medicines, newMedicine]);
      setMedicineForm({
        medicineName: '', dosage: '', frequency: '', foodTiming: '',
        startDate: '', endDate: '', alertTime: ''
      });
    }
  };

  const toggleMedicineReminder = (id: string) => {
    setMedicines(medicines.map(med => 
      med.id === id ? { ...med, reminderEnabled: !med.reminderEnabled } : med
    ));
  };

  const deleteMedicine = (id: string) => {
    setMedicines(medicines.filter(med => med.id !== id));
  };

  // Workout Functions
  const saveWorkout = () => {
    if (workoutForm.exerciseName && workoutForm.category) {
      const newWorkout: WorkoutExercise = {
        id: Date.now().toString(),
        category: workoutForm.category,
        exerciseName: workoutForm.exerciseName,
        sets: parseInt(workoutForm.sets) || 0,
        reps: parseInt(workoutForm.reps) || 0,
        restTime: workoutForm.restTime,
        description: workoutForm.description,
        videoLink: workoutForm.videoLink
      };
      setWorkouts([...workouts, newWorkout]);
      setWorkoutForm({
        category: '', exerciseName: '', sets: '', reps: '', 
        restTime: '', description: '', videoLink: ''
      });
    }
  };

  const deleteWorkout = (id: string) => {
    setWorkouts(workouts.filter(workout => workout.id !== id));
  };

  // Supplement Functions
  const saveSupplement = () => {
    if (supplementForm.name && supplementForm.purpose) {
      const newSupplement: Supplement = {
        id: Date.now().toString(),
        name: supplementForm.name,
        purpose: supplementForm.purpose,
        worksOn: supplementForm.worksOn,
        dosage: supplementForm.dosage,
        timing: supplementForm.timing,
        infoLink: supplementForm.infoLink,
        purchaseLink: supplementForm.purchaseLink
      };
      setSupplements([...supplements, newSupplement]);
      setSupplementForm({
        name: '', purpose: '', worksOn: '', dosage: '', 
        timing: '', infoLink: '', purchaseLink: ''
      });
    }
  };

  const deleteSupplement = (id: string) => {
    setSupplements(supplements.filter(supp => supp.id !== id));
  };

  return (
    <div style={styles.medicalTracker}>
      <style>
        {`
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          .medical-section {
            animation: fadeIn 0.5s ease-out;
          }
          
          @media (max-width: 768px) {
            .form-row {
              grid-template-columns: 1fr !important;
            }
            
            .bmi-inputs {
              grid-template-columns: 1fr !important;
            }
            
            .blood-group-input {
              flex-direction: column !important;
              align-items: stretch !important;
            }
            
            .bmi-value {
              flex-direction: column !important;
              gap: 10px !important;
            }
            
            .data-table {
              font-size: 12px !important;
            }
            
            .data-table th,
            .data-table td {
              padding: 8px 6px !important;
            }
          }
          
          @media (max-width: 480px) {
            .medical-header h1 {
              font-size: 1.8rem !important;
            }
            
            .subtitle {
              font-size: 1rem !important;
            }
            
            .medical-section h2 {
              font-size: 1.5rem !important;
            }
            
            .bmi-number {
              font-size: 2.5rem !important;
            }
          }
        `}
      </style>

      <header style={styles.medicalHeader}>
        <h1 style={styles.mainTitle}>Health & Fitness Tracker</h1>
        <p style={styles.subtitle}>Your comprehensive health management system</p>
      </header>

      {/* BMI Calculator Section */}
      <section style={styles.medicalSection}>
        <h2 style={styles.sectionTitle}>BMI Calculator</h2>
        <div style={styles.bmiInputs}>
          <input
            type="number"
            placeholder="Height (cm)"
            value={bmiInput.height}
            onChange={(e) => setBmiInput({...bmiInput, height: e.target.value})}
            style={styles.inputField}
          />
          <input
            type="number"
            placeholder="Weight (kg)"
            value={bmiInput.weight}
            onChange={(e) => setBmiInput({...bmiInput, weight: e.target.value})}
            style={styles.inputField}
          />
          <input
            type="number"
            placeholder="Age"
            value={bmiInput.age}
            onChange={(e) => setBmiInput({...bmiInput, age: e.target.value})}
            style={styles.inputField}
          />
          <select
            value={bmiInput.gender}
            onChange={(e) => setBmiInput({...bmiInput, gender: e.target.value})}
            style={styles.selectField}
          >
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
          <button onClick={calculateBMI} style={styles.primaryButton}>Calculate BMI</button>
        </div>

        {bmiResult && (
          <div style={styles.bmiResult}>
            <h3 style={styles.resultTitle}>Your BMI Result</h3>
            <div style={styles.bmiValue}>
              <span style={styles.bmiNumber}>{bmiResult.value}</span>
              <span style={{
                ...styles.bmiCategory,
                ...getBMICategoryStyle(bmiResult.category)
              }}>
                {bmiResult.category}
              </span>
            </div>
            <button onClick={saveBMIResult} style={styles.successButton}>Save Result</button>
          </div>
        )}

        <div style={styles.bmiHistory}>
          <h3 style={styles.subsectionTitle}>BMI History</h3>
          {bmiRecords.length > 0 ? (
            <div style={styles.tableContainer}>
              <table style={styles.dataTable}>
                <thead>
                  <tr>
                    <th style={styles.tableHeader}>Date</th>
                    <th style={styles.tableHeader}>Height</th>
                    <th style={styles.tableHeader}>Weight</th>
                    <th style={styles.tableHeader}>Age</th>
                    <th style={styles.tableHeader}>BMI</th>
                    <th style={styles.tableHeader}>Category</th>
                    <th style={styles.tableHeader}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bmiRecords.map(record => (
                    <tr key={record.id} style={styles.tableRow}>
                      <td style={styles.tableCell}>{record.date}</td>
                      <td style={styles.tableCell}>{record.height}cm</td>
                      <td style={styles.tableCell}>{record.weight}kg</td>
                      <td style={styles.tableCell}>{record.age}</td>
                      <td style={styles.tableCell}>{record.bmi}</td>
                      <td style={styles.tableCell}>
                        <span style={{
                          ...styles.bmiBadge,
                          ...getBMICategoryStyle(record.category)
                        }}>
                          {record.category}
                        </span>
                      </td>
                      <td style={styles.tableCell}>
                        <button 
                          onClick={() => deleteBMIRecord(record.id)}
                          style={styles.dangerButtonSmall}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={styles.noData}>No BMI records yet</p>
          )}
        </div>
      </section>

      {/* Blood Group Section */}
      <section style={styles.medicalSection}>
        <h2 style={styles.sectionTitle}>Blood Group</h2>
        <div style={styles.bloodGroupInput}>
          <select 
            value={bloodType} 
            onChange={(e) => setBloodType(e.target.value)}
            style={styles.selectField}
          >
            <option value="">Select Blood Type</option>
            <option value="A+">A+</option>
            <option value="A-">A-</option>
            <option value="B+">B+</option>
            <option value="B-">B-</option>
            <option value="O+">O+</option>
            <option value="O-">O-</option>
            <option value="AB+">AB+</option>
            <option value="AB-">AB-</option>
          </select>
          <button onClick={saveBloodGroup} style={styles.primaryButton}>Save Blood Group</button>
        </div>

        <div style={styles.bloodGroupHistory}>
          <h3 style={styles.subsectionTitle}>Blood Group History</h3>
          {bloodGroupRecords.length > 0 ? (
            <div style={styles.tableContainer}>
              <table style={styles.dataTable}>
                <thead>
                  <tr>
                    <th style={styles.tableHeader}>Date</th>
                    <th style={styles.tableHeader}>Blood Type</th>
                    <th style={styles.tableHeader}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bloodGroupRecords.map(record => (
                    <tr key={record.id} style={styles.tableRow}>
                      <td style={styles.tableCell}>{record.date}</td>
                      <td style={styles.tableCell}>
                        <span style={styles.bloodTypeBadge}>{record.bloodType}</span>
                      </td>
                      <td style={styles.tableCell}>
                        <button 
                          onClick={() => deleteBloodGroup(record.id)}
                          style={styles.dangerButtonSmall}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={styles.noData}>No blood group records yet</p>
          )}
        </div>
      </section>

      {/* Journal Section */}
      <section style={styles.medicalSection}>
        <h2 style={styles.sectionTitle}>Daily Journal</h2>
        <div style={styles.journalInput}>
          <textarea
            placeholder="Write your notes, symptoms, or daily health observations here..."
            value={journalContent}
            onChange={(e) => setJournalContent(e.target.value)}
            rows={6}
            style={styles.textareaField}
          />
          <button onClick={saveJournalNote} style={styles.primaryButton}>Save Note</button>
        </div>

        <div style={styles.journalNotes}>
          <h3 style={styles.subsectionTitle}>Journal History</h3>
          {journalNotes.length > 0 ? (
            <div style={styles.notesList}>
              {journalNotes.map(note => (
                <div key={note.id} style={styles.journalNote}>
                  <div style={styles.noteHeader}>
                    <span style={styles.noteDate}>{note.date}</span>
                    <button 
                      onClick={() => deleteJournalNote(note.id)}
                      style={styles.dangerButtonSmall}
                    >
                      Delete
                    </button>
                  </div>
                  <div style={styles.noteContent}>
                    {note.content}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={styles.noData}>No journal entries yet</p>
          )}
        </div>
      </section>

      {/* Doctor Appointment Section */}
      <section style={styles.medicalSection}>
        <h2 style={styles.sectionTitle}>Doctor Appointment Reminder</h2>
        <div style={styles.appointmentForm}>
          <div style={styles.formRow}>
            <input
              type="text"
              placeholder="Doctor Name"
              value={appointmentForm.doctorName}
              onChange={(e) => setAppointmentForm({...appointmentForm, doctorName: e.target.value})}
              style={styles.inputField}
            />
            <input
              type="datetime-local"
              value={appointmentForm.dateTime}
              onChange={(e) => setAppointmentForm({...appointmentForm, dateTime: e.target.value})}
              style={styles.inputField}
            />
          </div>
          <div style={styles.formRow}>
            <input
              type="text"
              placeholder="Reason for visit"
              value={appointmentForm.reason}
              onChange={(e) => setAppointmentForm({...appointmentForm, reason: e.target.value})}
              style={styles.inputField}
            />
            <input
              type="text"
              placeholder="Hospital/Clinic"
              value={appointmentForm.hospital}
              onChange={(e) => setAppointmentForm({...appointmentForm, hospital: e.target.value})}
              style={styles.inputField}
            />
          </div>
          <textarea
            placeholder="Additional notes"
            value={appointmentForm.notes}
            onChange={(e) => setAppointmentForm({...appointmentForm, notes: e.target.value})}
            style={styles.textareaField}
            rows={3}
          />
          <button onClick={saveAppointment} style={styles.primaryButton}>Add Reminder</button>
        </div>

        <div style={styles.appointmentsList}>
          <h3 style={styles.subsectionTitle}>Upcoming Appointments</h3>
          {appointments.length > 0 ? (
            <div style={styles.tableContainer}>
              <table style={styles.dataTable}>
                <thead>
                  <tr>
                    <th style={styles.tableHeader}>Doctor</th>
                    <th style={styles.tableHeader}>Date/Time</th>
                    <th style={styles.tableHeader}>Reason</th>
                    <th style={styles.tableHeader}>Hospital</th>
                    <th style={styles.tableHeader}>Reminder</th>
                    <th style={styles.tableHeader}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map(apt => (
                    <tr key={apt.id} style={styles.tableRow}>
                      <td style={styles.tableCell}>{apt.doctorName}</td>
                      <td style={styles.tableCell}>{new Date(apt.dateTime).toLocaleString()}</td>
                      <td style={styles.tableCell}>{apt.reason}</td>
                      <td style={styles.tableCell}>{apt.hospital}</td>
                      <td style={styles.tableCell}>
                        <button 
                          onClick={() => toggleAppointmentReminder(apt.id)}
                          style={apt.reminderEnabled ? styles.successButtonSmall : styles.secondaryButtonSmall}
                        >
                          {apt.reminderEnabled ? 'ON' : 'OFF'}
                        </button>
                      </td>
                      <td style={styles.tableCell}>
                        <button 
                          onClick={() => deleteAppointment(apt.id)}
                          style={styles.dangerButtonSmall}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={styles.noData}>No appointments scheduled</p>
          )}
        </div>
      </section>

      {/* Medicine Reminder Section */}
      <section style={styles.medicalSection}>
        <h2 style={styles.sectionTitle}>Medicine Reminder</h2>
        <div style={styles.medicineForm}>
          <div style={styles.formRow}>
            <input
              type="text"
              placeholder="Medicine Name"
              value={medicineForm.medicineName}
              onChange={(e) => setMedicineForm({...medicineForm, medicineName: e.target.value})}
              style={styles.inputField}
            />
            <input
              type="text"
              placeholder="Dosage (mg/ml)"
              value={medicineForm.dosage}
              onChange={(e) => setMedicineForm({...medicineForm, dosage: e.target.value})}
              style={styles.inputField}
            />
          </div>
          <div style={styles.formRow}>
            <input
              type="text"
              placeholder="Frequency (times per day)"
              value={medicineForm.frequency}
              onChange={(e) => setMedicineForm({...medicineForm, frequency: e.target.value})}
              style={styles.inputField}
            />
            <select
              value={medicineForm.foodTiming}
              onChange={(e) => setMedicineForm({...medicineForm, foodTiming: e.target.value})}
              style={styles.selectField}
            >
              <option value="">Before/After Food</option>
              <option value="before">Before Food</option>
              <option value="after">After Food</option>
            </select>
          </div>
          <div style={styles.formRow}>
            <input
              type="date"
              placeholder="Start Date"
              value={medicineForm.startDate}
              onChange={(e) => setMedicineForm({...medicineForm, startDate: e.target.value})}
              style={styles.inputField}
            />
            <input
              type="date"
              placeholder="End Date"
              value={medicineForm.endDate}
              onChange={(e) => setMedicineForm({...medicineForm, endDate: e.target.value})}
              style={styles.inputField}
            />
            <input
              type="time"
              value={medicineForm.alertTime}
              onChange={(e) => setMedicineForm({...medicineForm, alertTime: e.target.value})}
              style={styles.inputField}
            />
          </div>
          <button onClick={saveMedicine} style={styles.primaryButton}>Save Medicine</button>
        </div>

        <div style={styles.medicinesList}>
          <h3 style={styles.subsectionTitle}>Medicine Reminders</h3>
          {medicines.length > 0 ? (
            <div style={styles.tableContainer}>
              <table style={styles.dataTable}>
                <thead>
                  <tr>
                    <th style={styles.tableHeader}>Medicine</th>
                    <th style={styles.tableHeader}>Dosage</th>
                    <th style={styles.tableHeader}>Timing</th>
                    <th style={styles.tableHeader}>Duration</th>
                    <th style={styles.tableHeader}>Reminder</th>
                    <th style={styles.tableHeader}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {medicines.map(med => (
                    <tr key={med.id} style={styles.tableRow}>
                      <td style={styles.tableCell}>{med.medicineName}</td>
                      <td style={styles.tableCell}>{med.dosage}</td>
                      <td style={styles.tableCell}>{med.foodTiming}</td>
                      <td style={styles.tableCell}>{med.startDate} to {med.endDate}</td>
                      <td style={styles.tableCell}>
                        <button 
                          onClick={() => toggleMedicineReminder(med.id)}
                          style={med.reminderEnabled ? styles.successButtonSmall : styles.secondaryButtonSmall}
                        >
                          {med.reminderEnabled ? 'ON' : 'OFF'}
                        </button>
                      </td>
                      <td style={styles.tableCell}>
                        <button 
                          onClick={() => deleteMedicine(med.id)}
                          style={styles.dangerButtonSmall}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={styles.noData}>No medicine reminders set</p>
          )}
        </div>
      </section>

      {/* Gym Workout Section */}
      <section style={styles.medicalSection}>
        <h2 style={styles.sectionTitle}>Gym Workout Manager</h2>
        <div style={styles.workoutForm}>
          <div style={styles.formRow}>
            <select
              value={workoutForm.category}
              onChange={(e) => setWorkoutForm({...workoutForm, category: e.target.value})}
              style={styles.selectField}
            >
              <option value="">Select Category</option>
              <option value="Chest">Chest</option>
              <option value="Back">Back</option>
              <option value="Arms">Arms</option>
              <option value="Legs">Legs</option>
              <option value="Shoulders">Shoulders</option>
              <option value="Abs">Abs</option>
              <option value="Cardio">Cardio</option>
            </select>
            <input
              type="text"
              placeholder="Exercise Name"
              value={workoutForm.exerciseName}
              onChange={(e) => setWorkoutForm({...workoutForm, exerciseName: e.target.value})}
              style={styles.inputField}
            />
          </div>
          <div style={styles.formRow}>
            <input
              type="number"
              placeholder="Sets"
              value={workoutForm.sets}
              onChange={(e) => setWorkoutForm({...workoutForm, sets: e.target.value})}
              style={styles.inputField}
            />
            <input
              type="number"
              placeholder="Reps"
              value={workoutForm.reps}
              onChange={(e) => setWorkoutForm({...workoutForm, reps: e.target.value})}
              style={styles.inputField}
            />
            <input
              type="text"
              placeholder="Rest Time"
              value={workoutForm.restTime}
              onChange={(e) => setWorkoutForm({...workoutForm, restTime: e.target.value})}
              style={styles.inputField}
            />
          </div>
          <textarea
            placeholder="Description"
            value={workoutForm.description}
            onChange={(e) => setWorkoutForm({...workoutForm, description: e.target.value})}
            style={styles.textareaField}
            rows={3}
          />
          <input
            type="url"
            placeholder="Video Link (YouTube, etc.)"
            value={workoutForm.videoLink}
            onChange={(e) => setWorkoutForm({...workoutForm, videoLink: e.target.value})}
            style={styles.inputField}
          />
          <button onClick={saveWorkout} style={styles.primaryButton}>Save Exercise</button>
        </div>

        <div style={styles.workoutsList}>
          <h3 style={styles.subsectionTitle}>Workout Exercises</h3>
          {workouts.length > 0 ? (
            <div style={styles.tableContainer}>
              <table style={styles.dataTable}>
                <thead>
                  <tr>
                    <th style={styles.tableHeader}>Category</th>
                    <th style={styles.tableHeader}>Exercise</th>
                    <th style={styles.tableHeader}>Sets×Reps</th>
                    <th style={styles.tableHeader}>Rest</th>
                    <th style={styles.tableHeader}>Link</th>
                    <th style={styles.tableHeader}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {workouts.map(workout => (
                    <tr key={workout.id} style={styles.tableRow}>
                      <td style={styles.tableCell}>
                        <span style={styles.categoryBadge}>{workout.category}</span>
                      </td>
                      <td style={styles.tableCell}>{workout.exerciseName}</td>
                      <td style={styles.tableCell}>{workout.sets}×{workout.reps}</td>
                      <td style={styles.tableCell}>{workout.restTime}</td>
                      <td style={styles.tableCell}>
                        {workout.videoLink && (
                          <a 
                            href={workout.videoLink} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            style={styles.linkButton}
                          >
                            Watch
                          </a>
                        )}
                      </td>
                      <td style={styles.tableCell}>
                        <button 
                          onClick={() => deleteWorkout(workout.id)}
                          style={styles.dangerButtonSmall}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={styles.noData}>No workout exercises added</p>
          )}
        </div>
      </section>

      {/* Supplements Section */}
      <section style={styles.medicalSection}>
        <h2 style={styles.sectionTitle}>Supplements Tracker</h2>
        <div style={styles.supplementForm}>
          <div style={styles.formRow}>
            <input
              type="text"
              placeholder="Supplement Name"
              value={supplementForm.name}
              onChange={(e) => setSupplementForm({...supplementForm, name: e.target.value})}
              style={styles.inputField}
            />
            <input
              type="text"
              placeholder="Purpose/Benefit"
              value={supplementForm.purpose}
              onChange={(e) => setSupplementForm({...supplementForm, purpose: e.target.value})}
              style={styles.inputField}
            />
          </div>
          <div style={styles.formRow}>
            <input
              type="text"
              placeholder="Works On (Muscle/Body Function)"
              value={supplementForm.worksOn}
              onChange={(e) => setSupplementForm({...supplementForm, worksOn: e.target.value})}
              style={styles.inputField}
            />
            <input
              type="text"
              placeholder="Dosage"
              value={supplementForm.dosage}
              onChange={(e) => setSupplementForm({...supplementForm, dosage: e.target.value})}
              style={styles.inputField}
            />
            <select
              value={supplementForm.timing}
              onChange={(e) => setSupplementForm({...supplementForm, timing: e.target.value})}
              style={styles.selectField}
            >
              <option value="">When to Take</option>
              <option value="morning">Morning</option>
              <option value="pre-workout">Pre-Workout</option>
              <option value="post-workout">Post-Workout</option>
              <option value="night">Night</option>
            </select>
          </div>
          <div style={styles.formRow}>
            <input
              type="url"
              placeholder="Info Link"
              value={supplementForm.infoLink}
              onChange={(e) => setSupplementForm({...supplementForm, infoLink: e.target.value})}
              style={styles.inputField}
            />
            <input
              type="url"
              placeholder="Purchase Link"
              value={supplementForm.purchaseLink}
              onChange={(e) => setSupplementForm({...supplementForm, purchaseLink: e.target.value})}
              style={styles.inputField}
            />
          </div>
          <button onClick={saveSupplement} style={styles.primaryButton}>Save Supplement</button>
        </div>

        <div style={styles.supplementsList}>
          <h3 style={styles.subsectionTitle}>Supplements</h3>
          {supplements.length > 0 ? (
            <div style={styles.tableContainer}>
              <table style={styles.dataTable}>
                <thead>
                  <tr>
                    <th style={styles.tableHeader}>Supplement</th>
                    <th style={styles.tableHeader}>Purpose</th>
                    <th style={styles.tableHeader}>Dosage</th>
                    <th style={styles.tableHeader}>Timing</th>
                    <th style={styles.tableHeader}>Info Link</th>
                    <th style={styles.tableHeader}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {supplements.map(supp => (
                    <tr key={supp.id} style={styles.tableRow}>
                      <td style={styles.tableCell}>{supp.name}</td>
                      <td style={styles.tableCell}>{supp.purpose}</td>
                      <td style={styles.tableCell}>{supp.dosage}</td>
                      <td style={styles.tableCell}>
                        <span style={styles.timingBadge}>{supp.timing}</span>
                      </td>
                      <td style={styles.tableCell}>
                        {supp.infoLink && (
                          <a 
                            href={supp.infoLink} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            style={styles.linkButton}
                          >
                            Info
                          </a>
                        )}
                      </td>
                      <td style={styles.tableCell}>
                        <button 
                          onClick={() => deleteSupplement(supp.id)}
                          style={styles.dangerButtonSmall}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={styles.noData}>No supplements added</p>
          )}
        </div>
      </section>
    </div>
  );
};

// Helper function for BMI category styles
const getBMICategoryStyle = (category: string) => {
  switch (category.toLowerCase()) {
    case 'underweight':
      return { background: 'linear-gradient(135deg, #3498db, #2980b9)', color: 'white' };
    case 'normal':
      return { background: 'linear-gradient(135deg, #27ae60, #229954)', color: 'white' };
    case 'overweight':
      return { background: 'linear-gradient(135deg, #f39c12, #e67e22)', color: 'white' };
    case 'obese':
      return { background: 'linear-gradient(135deg, #e74c3c, #c0392b)', color: 'white' };
    default:
      return { background: '#95a5a6', color: 'white' };
  }
};

// Styles object
const styles = {
  medicalTracker: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    backgroundColor: '#f5f7fa',
    color: '#333',
    lineHeight: 1.6,
  },
  
  medicalHeader: {
    textAlign: 'center' as const,
    marginBottom: '40px',
    padding: '30px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    borderRadius: '15px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
  },
  
  mainTitle: {
    margin: 0,
    fontSize: '2.8rem',
    fontWeight: 300,
    marginBottom: '10px',
  },
  
  subtitle: {
    fontSize: '1.2rem',
    opacity: 0.9,
    fontWeight: 300,
    margin: 0,
  },
  
  medicalSection: {
    background: 'white',
    marginBottom: '30px',
    padding: '30px',
    borderRadius: '15px',
    boxShadow: '0 5px 20px rgba(0,0,0,0.08)',
    border: '1px solid #e1e8ed',
  },
  
  sectionTitle: {
    color: '#2c3e50',
    borderBottom: '3px solid #3498db',
    paddingBottom: '15px',
    margin: '0 0 25px 0',
    fontSize: '1.8rem',
    fontWeight: 500,
  },
  
  subsectionTitle: {
    color: '#34495e',
    margin: '30px 0 20px 0',
    fontSize: '1.4rem',
    fontWeight: 500,
  },
  
  // Input Styles
  inputField: {
    width: '100%',
    padding: '12px 15px',
    border: '2px solid #e1e8ed',
    borderRadius: '8px',
    fontSize: '16px',
    transition: 'all 0.3s ease',
    backgroundColor: '#fff',
    boxSizing: 'border-box' as const,
  },
  
  selectField: {
    width: '100%',
    padding: '12px 15px',
    border: '2px solid #e1e8ed',
    borderRadius: '8px',
    fontSize: '16px',
    transition: 'all 0.3s ease',
    backgroundColor: '#fff',
    boxSizing: 'border-box' as const,
  },
  
  textareaField: {
    width: '100%',
    padding: '12px 15px',
    border: '2px solid #e1e8ed',
    borderRadius: '8px',
    fontSize: '16px',
    transition: 'all 0.3s ease',
    backgroundColor: '#fff',
    boxSizing: 'border-box' as const,
    resize: 'vertical' as const,
    minHeight: '100px',
    fontFamily: 'inherit',
  },
  
  formRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '15px',
    marginBottom: '15px',
  },
  
  // Button Styles
  primaryButton: {
    background: 'linear-gradient(135deg, #3498db, #2980b9)',
    color: 'white',
    padding: '12px 25px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    minWidth: '120px',
  },
  
  successButton: {
    background: 'linear-gradient(135deg, #27ae60, #229954)',
    color: 'white',
    padding: '12px 25px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    minWidth: '120px',
  },
  
  dangerButton: {
    background: 'linear-gradient(135deg, #e74c3c, #c0392b)',
    color: 'white',
    padding: '12px 25px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    minWidth: '120px',
  },
  
  dangerButtonSmall: {
    background: 'linear-gradient(135deg, #e74c3c, #c0392b)',
    color: 'white',
    padding: '8px 15px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    minWidth: '80px',
  },
  
  successButtonSmall: {
    background: 'linear-gradient(135deg, #27ae60, #229954)',
    color: 'white',
    padding: '8px 15px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    minWidth: '80px',
  },
  
  secondaryButtonSmall: {
    background: 'linear-gradient(135deg, #95a5a6, #7f8c8d)',
    color: 'white',
    padding: '8px 15px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    minWidth: '80px',
  },
  
  // BMI Section Styles
  bmiInputs: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '15px',
    marginBottom: '25px',
  },
  
  bmiResult: {
    background: 'linear-gradient(135deg, #f8f9fa, #e9ecef)',
    padding: '25px',
    borderRadius: '12px',
    textAlign: 'center' as const,
    marginBottom: '25px',
    border: '2px solid #e9ecef',
  },
  
  resultTitle: {
    margin: '0 0 20px 0',
    color: '#2c3e50',
    fontSize: '1.4rem',
  },
  
  bmiValue: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '20px',
    margin: '20px 0',
    flexWrap: 'wrap' as const,
  },
  
  bmiNumber: {
    fontSize: '3rem',
    fontWeight: 700,
    color: '#2c3e50',
  },
  
  bmiCategory: {
    padding: '10px 20px',
    borderRadius: '25px',
    fontWeight: 600,
    fontSize: '1.2rem',
  },
  
  bmiBadge: {
    padding: '4px 12px',
    borderRadius: '15px',
    fontSize: '12px',
    fontWeight: 600,
    color: 'white',
  },
  
  bmiHistory: {
    marginTop: '30px',
  },
  
  // Blood Group Styles
  bloodGroupInput: {
    display: 'flex',
    gap: '15px',
    alignItems: 'center',
    marginBottom: '25px',
    flexWrap: 'wrap' as const,
  },
  
  bloodTypeBadge: {
    background: 'linear-gradient(135deg, #9b59b6, #8e44ad)',
    color: 'white',
    padding: '8px 16px',
    borderRadius: '20px',
    fontWeight: 600,
    fontSize: '14px',
  },
  
  bloodGroupHistory: {
    marginTop: '30px',
  },
  
  // Journal Styles
  journalInput: {
    marginBottom: '25px',
  },
  
  notesList: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '20px',
  },
  
  journalNote: {
    background: '#f8f9fa',
    border: '1px solid #e9ecef',
    borderRadius: '12px',
    padding: '20px',
    transition: 'all 0.3s ease',
  },
  
  noteHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px',
    paddingBottom: '10px',
    borderBottom: '1px solid #e9ecef',
  },
  
  noteDate: {
    color: '#6c757d',
    fontWeight: 500,
    fontSize: '14px',
  },
  
  noteContent: {
    color: '#495057',
    lineHeight: 1.6,
    whiteSpace: 'pre-wrap' as const,
  },
  
  journalNotes: {
    marginTop: '30px',
  },
  
  // Appointment Styles
  appointmentForm: {
    marginBottom: '25px',
  },
  
  appointmentsList: {
    marginTop: '30px',
  },
  
  // Medicine Styles
  medicineForm: {
    marginBottom: '25px',
  },
  
  medicinesList: {
    marginTop: '30px',
  },
  
  // Workout Styles
  workoutForm: {
    marginBottom: '25px',
  },
  
  workoutsList: {
    marginTop: '30px',
  },
  
  categoryBadge: {
    background: 'linear-gradient(135deg, #e67e22, #d35400)',
    color: 'white',
    padding: '4px 12px',
    borderRadius: '15px',
    fontSize: '12px',
    fontWeight: 600,
  },
  
  // Supplement Styles
  supplementForm: {
    marginBottom: '25px',
  },
  
  supplementsList: {
    marginTop: '30px',
  },
  
  timingBadge: {
    background: 'linear-gradient(135deg, #1abc9c, #16a085)',
    color: 'white',
    padding: '4px 12px',
    borderRadius: '15px',
    fontSize: '12px',
    fontWeight: 600,
  },
  
  // Table Styles
  tableContainer: {
    overflowX: 'auto' as const,
    borderRadius: '10px',
    border: '1px solid #e1e8ed',
  },
  
  dataTable: {
    width: '100%',
    borderCollapse: 'collapse' as const,
    background: 'white',
    fontSize: '14px',
  },
  
  tableHeader: {
    background: 'linear-gradient(135deg, #34495e, #2c3e50)',
    color: 'white',
    padding: '15px 12px',
    textAlign: 'left' as const,
    fontWeight: 600,
    fontSize: '14px',
  },
  
  tableRow: {
    borderBottom: '1px solid #e1e8ed',
  },
  
  tableCell: {
    padding: '12px',
    borderBottom: '1px solid #e1e8ed',
  },
  
  // Link Button
  linkButton: {
    background: 'linear-gradient(135deg, #3498db, #2980b9)',
    color: 'white',
    padding: '6px 12px',
    borderRadius: '6px',
    textDecoration: 'none',
    fontSize: '12px',
    fontWeight: 500,
    transition: 'all 0.3s ease',
    display: 'inline-block',
  },
  
  // No Data Message
  noData: {
    textAlign: 'center' as const,
    color: '#6c757d',
    fontStyle: 'italic',
    padding: '40px 20px',
    background: '#f8f9fa',
    borderRadius: '10px',
    border: '2px dashed #dee2e6',
  },
};

export default MedicalTracker;
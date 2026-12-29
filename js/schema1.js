/* schema1.js — module definitions, part 1: Clinical group.
   The CRUD engine reads these definitions, so adding a module here
   automatically gives it list, search, filter, sort, detail, forms. */
window.SCHEMA = { modules: {} };
(function(){
  const M = SCHEMA.modules;
  const ref = (k, l, r, o = {}) => Object.assign({ k, l, t: 'ref', ref: r }, o);
  const sel = (k, l, opts, o = {}) => Object.assign({ k, l, t: 'select', opts }, o);

  M.patients = { key: 'patients', title: 'Patients', group: 'Clinical', labelKey: 'name',
    desc: 'Patient files with contact and medical notes.',
    fields: [
      { k: 'name', l: 'Full name', t: 'text', req: 1 },
      { k: 'phone', l: 'Phone', t: 'tel', req: 1 },
      { k: 'cnic', l: 'CNIC', t: 'text' },
      { k: 'dob', l: 'Date of birth', t: 'date' },
      sel('gender', 'Gender', ['Male', 'Female', 'Other']),
      sel('blood', 'Blood group', ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']),
      { k: 'city', l: 'City', t: 'text' },
      { k: 'address', l: 'Address', t: 'textarea' },
      { k: 'notes', l: 'Medical notes (allergies, history)', t: 'textarea' },
      sel('status', 'Status', ['Active', 'Inactive'], { def: 'Active', flt: 1 })
    ],
    cols: ['name', 'phone', 'city', 'status'], search: ['name', 'phone', 'cnic', 'city'] };

  M.doctors = { key: 'doctors', title: 'Doctors', group: 'Clinical', labelKey: 'name',
    desc: 'Specialists and their consultation fees.',
    fields: [
      { k: 'name', l: 'Doctor name', t: 'text', req: 1 },
      { k: 'specialty', l: 'Specialty', t: 'text', req: 1 },
      { k: 'phone', l: 'Phone', t: 'tel' },
      { k: 'email', l: 'Email', t: 'email' },
      { k: 'fee', l: 'Consultation fee (PKR)', t: 'money', req: 1 },
      sel('status', 'Status', ['Active', 'On leave', 'Inactive'], { def: 'Active', flt: 1 })
    ],
    cols: ['name', 'specialty', 'phone', 'fee', 'status'], search: ['name', 'specialty'] };

  M.schedules = { key: 'schedules', title: 'Doctor schedules', group: 'Clinical',
    desc: 'Weekly duty hours for each doctor.',
    fields: [
      ref('doctorId', 'Doctor', 'doctors', { req: 1, flt: 1 }),
      sel('day', 'Day', ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], { req: 1, flt: 1 }),
      { k: 'startTime', l: 'Start time', t: 'time', req: 1 },
      { k: 'endTime', l: 'End time', t: 'time', req: 1 },
      ref('branchId', 'Branch', 'branches'),
      sel('status', 'Status', ['Active', 'Paused'], { def: 'Active', flt: 1 })
    ],
    cols: ['doctorId', 'day', 'startTime', 'endTime', 'branchId', 'status'], search: ['day'] };

  M.appointments = { key: 'appointments', title: 'Appointments', group: 'Clinical',
    desc: 'Bookings. One doctor can never be double-booked in the same time slot.',
    fields: [
      ref('patientId', 'Patient', 'patients', { req: 1, flt: 1 }),
      ref('doctorId', 'Doctor', 'doctors', { req: 1, flt: 1 }),
      { k: 'date', l: 'Date', t: 'date', req: 1 },
      { k: 'time', l: 'Time', t: 'time', req: 1 },
      { k: 'reason', l: 'Reason for visit', t: 'text' },
      sel('status', 'Status', ['Scheduled', 'Completed', 'Cancelled', 'No-show'], { def: 'Scheduled', flt: 1 })
    ],
    cols: ['date', 'time', 'patientId', 'doctorId', 'status'], search: ['reason', 'date'],
    /* Hard rule: the same doctor + date + time can only be booked once. */
    beforeSave(v, id){
      const clash = DB.list('appointments').find(a =>
        String(a.doctorId) === String(v.doctorId) && a.date === v.date && a.time === v.time &&
        a.status !== 'Cancelled' && String(a.id) !== String(id || ''));
      return clash ? 'That time slot is already booked for this doctor. Please choose another time.' : null;
    } };

  M.tokens = { key: 'tokens', title: 'Tokens', group: 'Clinical',
    desc: 'Waiting-room token numbers for the day.',
    fields: [
      { k: 'tokenNo', l: 'Token number', t: 'number', req: 1 },
      ref('patientId', 'Patient', 'patients', { req: 1, flt: 1 }),
      ref('doctorId', 'Doctor', 'doctors', { req: 1, flt: 1 }),
      { k: 'date', l: 'Date', t: 'date', req: 1 },
      sel('status', 'Status', ['Waiting', 'Called', 'Done'], { def: 'Waiting', flt: 1 })
    ],
    cols: ['tokenNo', 'patientId', 'doctorId', 'date', 'status'], search: ['date'] };

  M.visits = { key: 'visits', title: 'Visits', group: 'Clinical',
    desc: 'One record per time the patient was seen.',
    fields: [
      ref('patientId', 'Patient', 'patients', { req: 1, flt: 1 }),
      ref('doctorId', 'Doctor', 'doctors', { req: 1 }),
      { k: 'date', l: 'Visit date', t: 'date', req: 1 },
      { k: 'complaint', l: 'Chief complaint', t: 'text', req: 1 },
      { k: 'notes', l: 'Clinical notes', t: 'textarea' },
      sel('status', 'Status', ['Open', 'Closed'], { def: 'Open', flt: 1 })
    ],
    cols: ['date', 'patientId', 'doctorId', 'complaint', 'status'], search: ['complaint', 'date'] };

  M.vitals = { key: 'vitals', title: 'Vitals', group: 'Clinical',
    desc: 'Temperature, blood pressure, pulse and body measurements.',
    fields: [
      ref('patientId', 'Patient', 'patients', { req: 1, flt: 1 }),
      ref('visitId', 'Visit', 'visits'),
      { k: 'date', l: 'Date', t: 'date', req: 1 },
      { k: 'temperature', l: 'Temperature (°C)', t: 'number' },
      { k: 'bp', l: 'Blood pressure (e.g. 120/80)', t: 'text' },
      { k: 'pulse', l: 'Pulse (bpm)', t: 'number' },
      { k: 'weight', l: 'Weight (kg)', t: 'number' },
      { k: 'height', l: 'Height (cm)', t: 'number' }
    ],
    cols: ['date', 'patientId', 'temperature', 'bp', 'pulse'], search: ['date', 'bp'] };

  M.diagnoses = { key: 'diagnoses', title: 'Diagnoses', group: 'Clinical',
    desc: 'What the doctor concluded for each visit.',
    fields: [
      ref('patientId', 'Patient', 'patients', { req: 1, flt: 1 }),
      ref('visitId', 'Visit', 'visits'),
      { k: 'date', l: 'Date', t: 'date', req: 1 },
      { k: 'code', l: 'ICD code (optional)', t: 'text' },
      { k: 'description', l: 'Diagnosis', t: 'text', req: 1 },
      sel('severity', 'Severity', ['Mild', 'Moderate', 'Severe'], { flt: 1 }),
      sel('status', 'Status', ['Under treatment', 'Resolved', 'Referred'], { def: 'Under treatment', flt: 1 })
    ],
    cols: ['date', 'patientId', 'description', 'severity', 'status'], search: ['description', 'code'] };

  M.prescriptions = { key: 'prescriptions', title: 'Prescriptions', group: 'Clinical',
    desc: 'Medicines and advice given to the patient.',
    fields: [
      ref('patientId', 'Patient', 'patients', { req: 1, flt: 1 }),
      ref('doctorId', 'Doctor', 'doctors', { req: 1 }),
      ref('visitId', 'Visit', 'visits'),
      { k: 'date', l: 'Date', t: 'date', req: 1 },
      { k: 'medicines', l: 'Medicines and dosage (one per line)', t: 'textarea', req: 1 },
      { k: 'advice', l: 'Advice', t: 'textarea' },
      sel('status', 'Status', ['Given', 'Dispensed'], { def: 'Given', flt: 1 })
    ],
    cols: ['date', 'patientId', 'doctorId', 'status'], search: ['medicines', 'date'] };

  M.medicines = { key: 'medicines', title: 'Medicines list', group: 'Clinical',
    desc: 'The clinic formulary with prices and stock.',
    fields: [
      { k: 'name', l: 'Medicine name', t: 'text', req: 1 },
      sel('form', 'Form', ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Inhaler', 'Ointment', 'Sachet'], { flt: 1 }),
      { k: 'strength', l: 'Strength', t: 'text' },
      { k: 'manufacturer', l: 'Manufacturer', t: 'text' },
      { k: 'price', l: 'Price (PKR)', t: 'money', req: 1 },
      { k: 'stock', l: 'Stock quantity', t: 'number' },
      sel('status', 'Status', ['Available', 'Low stock', 'Out of stock'], { def: 'Available', flt: 1 })
    ],
    cols: ['name', 'form', 'strength', 'price', 'stock', 'status'], search: ['name', 'manufacturer'] };

  M.labRequests = { key: 'labRequests', title: 'Lab requests', group: 'Clinical',
    desc: 'Tests requested by doctors for patients.',
    fields: [
      ref('patientId', 'Patient', 'patients', { req: 1, flt: 1 }),
      ref('doctorId', 'Doctor', 'doctors', { req: 1 }),
      { k: 'date', l: 'Date', t: 'date', req: 1 },
      { k: 'test', l: 'Test name', t: 'text', req: 1 },
      { k: 'notes', l: 'Notes for the lab', t: 'textarea' },
      sel('status', 'Status', ['Requested', 'Sample collected', 'Completed'], { def: 'Requested', flt: 1 })
    ],
    cols: ['date', 'patientId', 'test', 'doctorId', 'status'], search: ['test', 'date'] };

  M.documents = { key: 'documents', title: 'Patient documents', group: 'Clinical',
    desc: 'References to reports and scans kept in the patient file.',
    fields: [
      ref('patientId', 'Patient', 'patients', { req: 1, flt: 1 }),
      { k: 'title', l: 'Document title', t: 'text', req: 1 },
      sel('type', 'Type', ['Lab report', 'Prescription scan', 'Radiology', 'Referral letter', 'Other'], { flt: 1 }),
      { k: 'fileRef', l: 'File name or link', t: 'text' },
      { k: 'date', l: 'Document date', t: 'date' },
      { k: 'notes', l: 'Notes', t: 'textarea' }
    ],
    cols: ['title', 'patientId', 'type', 'date'], search: ['title', 'fileRef'] };

  M.followups = { key: 'followups', title: 'Follow-ups', group: 'Clinical',
    desc: 'Reminders to see the patient again.',
    fields: [
      ref('patientId', 'Patient', 'patients', { req: 1, flt: 1 }),
      ref('doctorId', 'Doctor', 'doctors', { req: 1 }),
      { k: 'dueDate', l: 'Due date', t: 'date', req: 1 },
      { k: 'reason', l: 'Reason', t: 'text', req: 1 },
      sel('status', 'Status', ['Pending', 'Done', 'Missed'], { def: 'Pending', flt: 1 })
    ],
    cols: ['dueDate', 'patientId', 'doctorId', 'reason', 'status'], search: ['reason'] };

  M.certificates = { key: 'certificates', title: 'Certificates', group: 'Clinical',
    desc: 'Fitness, sick-leave and other certificates issued.',
    fields: [
      ref('patientId', 'Patient', 'patients', { req: 1, flt: 1 }),
      ref('doctorId', 'Doctor', 'doctors', { req: 1 }),
      sel('type', 'Type', ['Medical fitness', 'Sick leave', 'Birth', 'Other'], { flt: 1 }),
      { k: 'date', l: 'Issue date', t: 'date', req: 1 },
      { k: 'details', l: 'Certificate text', t: 'textarea', req: 1 },
      sel('status', 'Status', ['Issued', 'Revoked'], { def: 'Issued', flt: 1 })
    ],
    cols: ['date', 'patientId', 'type', 'doctorId', 'status'], search: ['details'] };
})();
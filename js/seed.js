/* seed.js — realistic demo data, created only when storage is empty.
   All dates are relative to today so "today's appointments" always works. */
const SEED = (() => {
  const day = off => { const d = new Date(); d.setDate(d.getDate() + off); return d.toISOString().slice(0, 10); };
  const now = new Date(Date.now() - 36e5 * 2).toISOString();
  function put(db, key, rows){
    db.modules[key] = rows.map((r, i) => Object.assign({ id: i + 1, createdAt: now }, r));
    db.seq[key] = rows.length;
  }
  function build(){
    const db = { modules: {}, seq: {}, settings: {
      clinicName: 'Sehat Family Clinic', tagline: 'Careful medicine for the whole family',
      phone: '042-111-222-333', email: 'hello@sehatclinic.example',
      address: '12-A Main Boulevard, Gulberg III, Lahore',
      currency: 'PKR', taxRate: 5, receiptFooter: 'Get well soon — from all of us at Sehat.'
    }};
    put(db, 'patients', [
      { name: 'Ayesha Khan', phone: '0300-1234567', cnic: '35202-1234567-1', dob: '1992-04-11', gender: 'Female', blood: 'A+', city: 'Lahore', address: 'House 21, Block C, Model Town', notes: 'Allergic to penicillin.', status: 'Active' },
      { name: 'Bilal Ahmed', phone: '0321-2345678', cnic: '42101-2345678-2', dob: '1985-09-02', gender: 'Male', blood: 'O+', city: 'Karachi', address: 'Flat 4B, Sea Breeze Apartments', notes: '', status: 'Active' },
      { name: 'Fatima Noor', phone: '0333-3456789', cnic: '61101-3456789-3', dob: '1978-01-25', gender: 'Female', blood: 'B+', city: 'Islamabad', address: 'Street 7, F-11/3', notes: 'Diabetic, on metformin.', status: 'Active' },
      { name: 'Hamza Sheikh', phone: '0345-4567890', cnic: '35201-4567890-4', dob: '2001-11-30', gender: 'Male', blood: 'AB+', city: 'Lahore', address: 'Hostel 2, LUMS', notes: '', status: 'Active' },
      { name: 'Zainab Malik', phone: '0301-5678901', cnic: '35202-5678901-5', dob: '1996-06-18', gender: 'Female', blood: 'O-', city: 'Lahore', address: 'House 9, Askari 10', notes: '', status: 'Inactive' },
      { name: 'Usman Tariq', phone: '0308-6789012', cnic: '33100-6789012-6', dob: '1969-02-08', gender: 'Male', blood: 'A+', city: 'Multan', address: 'Peoples Colony No.1', notes: 'Blood pressure patient.', status: 'Active' }
    ]);
    put(db, 'doctors', [
      { name: 'Dr. Imran Ali', specialty: 'Cardiology', phone: '0300-9000001', email: 'imran.ali@sehatclinic.example', fee: 2500, status: 'Active' },
      { name: 'Dr. Sana Malik', specialty: 'Dermatology', phone: '0300-9000002', email: 'sana.malik@sehatclinic.example', fee: 2000, status: 'Active' },
      { name: 'Dr. Bilal Hussain', specialty: 'General Physician', phone: '0300-9000003', email: 'bilal.h@sehatclinic.example', fee: 1500, status: 'On leave' }
    ]);
    put(db, 'branches', [
      { name: 'Gulberg Main', city: 'Lahore', address: '12-A Main Boulevard, Gulberg III', phone: '042-111-222-333', status: 'Active' },
      { name: 'DHA Phase 5 Branch', city: 'Lahore', address: 'Shop 4, Commercial Market, DHA Phase 5', phone: '042-111-222-344', status: 'Active' }
    ]);
    put(db, 'schedules', [
      { doctorId: 1, day: 'Monday', startTime: '09:00', endTime: '13:00', branchId: 1, status: 'Active' },
      { doctorId: 1, day: 'Wednesday', startTime: '09:00', endTime: '13:00', branchId: 1, status: 'Active' },
      { doctorId: 2, day: 'Tuesday', startTime: '10:00', endTime: '14:00', branchId: 2, status: 'Active' },
      { doctorId: 3, day: 'Monday', startTime: '14:00', endTime: '18:00', branchId: 1, status: 'Paused' }
    ]);
    put(db, 'appointments', [
      { patientId: 1, doctorId: 1, date: day(0), time: '09:00', reason: 'Chest pain follow-up', status: 'Scheduled' },
      { patientId: 2, doctorId: 3, date: day(0), time: '10:00', reason: 'Skin rash on arms', status: 'Scheduled' },
      { patientId: 3, doctorId: 2, date: day(1), time: '11:00', reason: 'Acne treatment review', status: 'Scheduled' },
      { patientId: 4, doctorId: 1, date: day(-2), time: '09:30', reason: 'Palpitations', status: 'Completed' },
      { patientId: 5, doctorId: 2, date: day(-2), time: '12:00', reason: 'Allergy patch test', status: 'Cancelled' },
      { patientId: 6, doctorId: 3, date: day(3), time: '15:00', reason: 'Blood pressure check', status: 'Scheduled' }
    ]);
    put(db, 'tokens', [
      { patientId: 1, doctorId: 1, date: day(0), tokenNo: 1, status: 'Waiting' },
      { patientId: 2, doctorId: 3, date: day(0), tokenNo: 2, status: 'Waiting' }
    ]);
    put(db, 'visits', [
      { patientId: 1, doctorId: 1, date: day(-2), complaint: 'Chest tightness while climbing stairs', notes: 'ECG normal. Advised stress test next month.', status: 'Closed' },
      { patientId: 2, doctorId: 3, date: day(0), complaint: 'Itchy rash both arms for 4 days', notes: '', status: 'Open' }
    ]);
    put(db, 'vitals', [
      { patientId: 1, visitId: 1, date: day(-2), temperature: 37.0, bp: '120/80', pulse: 78, weight: 62, height: 165 },
      { patientId: 2, visitId: 2, date: day(0), temperature: 36.8, bp: '118/76', pulse: 84, weight: 80, height: 174 }
    ]);
    put(db, 'diagnoses', [
      { patientId: 1, visitId: 1, date: day(-2), code: 'J11.1', description: 'Seasonal influenza', severity: 'Mild', status: 'Resolved' },
      { patientId: 2, visitId: 2, date: day(0), code: 'L30.9', description: 'Contact dermatitis, cause not yet confirmed', severity: 'Moderate', status: 'Under treatment' }
    ]);
    put(db, 'prescriptions', [
      { patientId: 1, doctorId: 1, visitId: 1, date: day(-2), medicines: 'Panadol 500mg — 1 tablet three times a day, 3 days\nVitamin C 500mg — 1 tablet daily, 5 days', advice: 'Rest, plenty of fluids, return if fever crosses 102F.', status: 'Given' },
      { patientId: 2, doctorId: 3, visitId: 2, date: day(0), medicines: 'Cetirizine 10mg — 1 tablet at night, 5 days\nFucidin cream — apply thinly twice a day', advice: 'Avoid scented soaps; come back in 5 days.', status: 'Given' }
    ]);
    put(db, 'medicines', [
      { name: 'Panadol 500mg', form: 'Tablet', strength: '500mg', manufacturer: 'GSK', price: 40, stock: 200, status: 'Available' },
      { name: 'Augmentin 625mg', form: 'Tablet', strength: '625mg', manufacturer: 'GSK', price: 145, stock: 80, status: 'Available' },
      { name: 'Brufen 400mg', form: 'Tablet', strength: '400mg', manufacturer: 'Abbott', price: 55, stock: 120, status: 'Available' },
      { name: 'Metformin 500mg', form: 'Tablet', strength: '500mg', manufacturer: 'Searle', price: 90, stock: 150, status: 'Available' },
      { name: 'Ventolin Inhaler', form: 'Inhaler', strength: '100mcg', manufacturer: 'GSK', price: 550, stock: 25, status: 'Low stock' },
      { name: 'Omeprazole 20mg', form: 'Capsule', strength: '20mg', manufacturer: 'Getz Pharma', price: 70, stock: 90, status: 'Available' },
      { name: 'Cetirizine 10mg', form: 'Tablet', strength: '10mg', manufacturer: 'Hilton Pharma', price: 35, stock: 100, status: 'Available' },
      { name: 'ORS Sachet', form: 'Sachet', strength: '—', manufacturer: 'National Foods', price: 20, stock: 300, status: 'Available' }
    ]);
    put(db, 'labRequests', [
      { patientId: 2, doctorId: 3, date: day(0), test: 'CBC (complete blood count)', notes: 'Fasting not required.', status: 'Requested' },
      { patientId: 1, doctorId: 1, date: day(-2), test: 'Blood sugar random', notes: '', status: 'Completed' }
    ]);
    put(db, 'documents', [
      { patientId: 1, title: 'CBC report — January visit', type: 'Lab report', fileRef: 'cbc-report-ayesha.pdf (attach the real file when the API is ready)', date: day(-2), notes: 'Haemoglobin 12.4 g/dL.' },
      { patientId: 3, title: 'Previous prescription scan', type: 'Prescription scan', fileRef: 'fatima-prescription.jpg', date: day(-30), notes: '' }
    ]);
    put(db, 'followups', [
      { patientId: 1, doctorId: 1, dueDate: day(7), reason: 'Review stress test results', status: 'Pending' },
      { patientId: 2, doctorId: 3, dueDate: day(1), reason: 'Check rash improvement', status: 'Pending' }
    ]);
    put(db, 'services', [
      { name: 'OPD Consultation', category: 'Consultation', price: 1500, duration: 20, status: 'Active' },
      { name: 'Follow-up Visit', category: 'Consultation', price: 800, duration: 10, status: 'Active' },
      { name: 'CBC Blood Test', category: 'Lab', price: 1200, duration: 15, status: 'Active' },
      { name: 'Chest X-Ray', category: 'Radiology', price: 2500, duration: 30, status: 'Active' },
      { name: 'ECG', category: 'Procedure', price: 2000, duration: 20, status: 'Active' },
      { name: 'Wound Dressing', category: 'Procedure', price: 700, duration: 15, status: 'Active' }
    ]);
    put(db, 'invoices', [
      { invoiceNo: 'INV-0001', patientId: 1, date: day(-2), description: 'OPD Consultation — Cardiology', amount: 1500, tax: 75, discount: 0, total: 1575, status: 'Paid' },
      { invoiceNo: 'INV-0002', patientId: 2, date: day(0), description: 'OPD Consultation + CBC test', amount: 2700, tax: 135, discount: 200, total: 2635, status: 'Pending' },
      { invoiceNo: 'INV-0003', patientId: 3, date: day(-6), description: 'Follow-up Visit', amount: 800, tax: 40, discount: 0, total: 840, status: 'Cancelled', cancelReason: 'Patient moved to another city before the visit.', cancelledAt: now }
    ]);
    put(db, 'payments', [
      { invoiceId: 1, patientId: 1, date: day(-2), amount: 1575, method: 'Cash', reference: 'Counter receipt 441', status: 'Completed' },
      { invoiceId: 2, patientId: 2, date: day(0), amount: 1500, method: 'Bank transfer', reference: 'HBL-88213', status: 'Completed' }
    ]);
    put(db, 'expenses', [
      { date: day(-5), category: 'Utilities', description: 'Electricity bill — Gulberg Main', amount: 42000, vendor: 'LESCO', status: 'Approved' },
      { date: day(-3), category: 'Supplies', description: 'Gloves, syringes, cotton', amount: 8500, vendor: 'MedPlus Traders', status: 'Approved' },
      { date: day(-1), category: 'Salaries', description: 'Front desk salary — October', amount: 45000, vendor: 'Hina Raza', status: 'Approved' }
    ]);
    put(db, 'certificates', [
      { patientId: 4, doctorId: 1, type: 'Sick leave', date: day(-2), details: 'Advised two days rest from ' + day(-2) + ' due to acute viral illness.', status: 'Issued' }
    ]);
    put(db, 'users', [
      { name: 'Hina Raza', email: 'hina@sehatclinic.example', role: 'Receptionist', phone: '0311-1111111', branchId: 1, status: 'Active' },
      { name: 'Dr. Imran Ali', email: 'imran.ali@sehatclinic.example', role: 'Doctor', phone: '0300-9000001', branchId: 1, status: 'Active' },
      { name: 'Omar Farooq', email: 'omar@sehatclinic.example', role: 'Super admin', phone: '0300-9000009', branchId: 1, status: 'Active' }
    ]);
    put(db, 'notifications', [
      { title: 'Low stock alert', message: 'Ventolin Inhaler has only 25 units left in store.', type: 'Warning', date: day(0), read: false },
      { title: 'Invoice pending', message: 'Invoice INV-0002 for Bilal Ahmed is still unpaid.', type: 'Info', date: day(0), read: false }
    ]);
    put(db, 'messages', [
      { name: 'Sara Iqbal', email: 'sara@example.com', phone: '0300-7777777', subject: 'Home sample collection', message: 'Do you collect lab samples from home in Gulberg?', status: 'New' },
      { name: 'Ahmed Raza', email: 'ahmed@example.com', phone: '0321-8888888', subject: 'Sunday timings', message: 'Is the DHA branch open on Sundays?', status: 'Replied' }
    ]);
    put(db, 'tenants', [
      { name: 'Sehat Family Clinic', ownerName: 'Omar Farooq', email: 'omar@sehatclinic.example', phone: '0300-9000009', city: 'Lahore', status: 'Active' },
      { name: 'Dental Care Studio', ownerName: 'Dr. Kiran Shah', email: 'kiran@dentalcare.example', phone: '021-3456789', city: 'Karachi', status: 'Trial' }
    ]);
    put(db, 'plans', [
      { name: 'Clinic OS Monthly', pricePKR: 6000, interval: 'Monthly', features: 'All 28 modules\n3 staff users\nEmail support\nData export', status: 'Active' },
      { name: 'Clinic OS Yearly', pricePKR: 60000, interval: 'Yearly', features: 'All 28 modules\n10 staff users\nPriority support\nData export', status: 'Active' }
    ]);
    put(db, 'subscriptions', [
      { tenantId: 1, planId: 1, startDate: day(-20), endDate: day(10), status: 'Active' },
      { tenantId: 2, planId: 2, startDate: day(-40), endDate: day(325), status: 'Active' }
    ]);
    put(db, 'subPayments', [
      { subscriptionId: 1, tenantId: 1, date: day(-20), amountPKR: 6000, method: 'Bank transfer', reference: 'TRX-99120', status: 'Completed' }
    ]);
    const al = [
      { ts: now, user: 'System (demo seed)', action: 'Create', module: 'patients', detail: 'Seeded 6 demo patients' },
      { ts: now, user: 'System (demo seed)', action: 'Create', module: 'appointments', detail: 'Seeded 6 demo appointments' },
      { ts: now, user: 'System (demo seed)', action: 'Cancel', module: 'invoices', detail: 'INV-0003 — reason: Patient moved to another city before the visit.' },
      { ts: now, user: 'System (demo seed)', action: 'Create', module: 'payments', detail: 'Seeded 2 demo payments' }
    ];
    db.modules.auditlog = al.map((r, i) => Object.assign({ id: i + 1, createdAt: now }, r));
    db.seq.auditlog = al.length;
    return db;
  }
  return { build };
})();
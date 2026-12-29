/* data.js — the ONLY file that touches localStorage.
   Every screen talks to DB.list/get/create/update/remove/cancel, so the
   storage can later be replaced by a real API without rewriting screens. */
const DB = (() => {
  const KEY = 'clinic_os_db_v1';
  let db = null;
  const listeners = [];
  let actorFn = () => 'System';

  function empty(){ return { modules: {}, seq: {}, settings: {} }; }
  function load(){
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch(e){ db = null; }
    if(!db || typeof db !== 'object' || !db.modules) db = empty();
  }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(db)); } catch(e){ console.warn('Storage full or blocked', e); } }
  function emit(){ listeners.forEach(fn => { try { fn(); } catch(e){ console.warn(e); } }); }
  function setActor(fn){ actorFn = fn; }
  function actor(){ return actorFn(); }

  function audit(action, module, detail){
    db.modules.auditlog = db.modules.auditlog || [];
    const id = (db.seq.auditlog = (db.seq.auditlog || 0) + 1);
    db.modules.auditlog.push({ id, createdAt: new Date().toISOString(), ts: new Date().toISOString(),
      user: actor(), action, module, detail: String(detail || '') });
  }

  function list(key){ return (db.modules[key] || []).slice(); }
  function get(key, id){ return list(key).find(r => String(r.id) === String(id)) || null; }
  function count(key){ return list(key).length; }

  function create(key, obj){
    const id = (db.seq[key] = (db.seq[key] || 0) + 1);
    const rec = Object.assign({ id, createdAt: new Date().toISOString() }, obj);
    db.modules[key] = db.modules[key] || [];
    db.modules[key].push(rec);
    audit('Create', key, describe(rec, key));
    save(); emit();
    return rec;
  }
  function update(key, id, patch){
    const rec = get(key, id); if(!rec) return null;
    Object.assign(rec, patch);
    audit('Update', key, describe(rec, key));
    save(); emit();
    return rec;
  }
  function remove(key, id){
    const rec = get(key, id); if(!rec) return false;
    db.modules[key] = db.modules[key].filter(r => String(r.id) !== String(id));
    audit('Delete', key, describe(rec, key));
    save(); emit();
    return true;
  }
  /* Financial and subscription records are never erased: they get a
     Cancelled/Reversed status plus a mandatory reason, and stay listed. */
  function cancel(key, id, reason, word){
    const rec = get(key, id); if(!rec) return null;
    rec.status = word; rec.cancelReason = reason; rec.cancelledAt = new Date().toISOString();
    audit(word === 'Reversed' ? 'Reverse' : 'Cancel', key, describe(rec, key) + ' — reason: ' + reason);
    save(); emit();
    return rec;
  }
  function describe(rec, key){
    const m = (window.SCHEMA && SCHEMA.modules[key]) || null;
    const label = m && m.labelKey && rec[m.labelKey] ? rec[m.labelKey] : (rec.name || rec.title || ('#' + rec.id));
    return label;
  }

  function settings(){ return Object.assign({}, db.settings); }
  function saveSettings(obj){
    db.settings = Object.assign({}, db.settings, obj);
    audit('Update', 'settings', 'Clinic settings saved');
    save(); emit();
  }

  function exportAll(){ return JSON.parse(JSON.stringify(db)); }
  function importData(data){
    if(!data || typeof data !== 'object' || !data.modules) throw new Error('That file is not a valid Clinic OS backup.');
    db = data; if(!db.seq) db.seq = {}; if(!db.settings) db.settings = {};
    audit('Import', 'system', 'Data restored from a JSON backup file');
    save(); emit();
  }
  function reset(){
    db = window.SEED ? SEED.build() : empty();
    audit('Reset', 'system', 'Demo data was reset');
    save(); emit();
  }
  function onChange(fn){ listeners.push(fn); }

  load();
  return { list, get, count, create, update, remove, cancel, settings, saveSettings,
           exportAll, importData, reset, onChange, setActor, audit };
})();
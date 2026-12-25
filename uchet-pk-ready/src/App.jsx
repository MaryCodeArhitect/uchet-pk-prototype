import React, { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "uchet_pk_data_v2";
const isAutoRemovable = (pc) => {
  if (pc.status !== "Списан" || !pc.writtenOffAt) return false;
  const days = (new Date() - new Date(pc.writtenOffAt)) / 86400000;
  return days > 30;
};

const INITIAL = [
  { id: "1", inv: "ПК-001", model: "Dell OptiPlex 7080", classroom: "301", status: "Исправен", lastMaintenance: "15.11.2026", cpu: "Intel Core i5-10400", ram: "16 ГБ", storage: "SSD 512 ГБ", os: "Windows 11 Pro", motherboard: "Dell 0K1TT4", psu: "Dell 300W", gpu: "Intel UHD 630", writtenOffAt: null, history: [{ id: 1, date: "15.11.2026", type: "Профилактика", problem: "Плановое ТО", actions: "Чистка от пыли", specialist: "Иванов И.И.", result: "Успешно" }] },
  { id: "2", inv: "ПК-002", model: "HP ProDesk 400 G6", classroom: "301", status: "Ремонт", lastMaintenance: "10.11.2026", cpu: "Intel Core i3-9100", ram: "8 ГБ", storage: "HDD 1 ТБ", os: "Windows 10 Pro", motherboard: "HP 859B", psu: "HP 180W", gpu: "Intel UHD 630", writtenOffAt: null, history: [] },
  { id: "3", inv: "ПК-003", model: "Lenovo ThinkCentre M720", classroom: "302", status: "Исправен", lastMaintenance: "12.11.2026", cpu: "Intel Core i5-9400", ram: "16 ГБ", storage: "SSD 256 ГБ", os: "Windows 11 Pro", motherboard: "Lenovo 3130", psu: "Lenovo 210W", gpu: "NVIDIA GT 730", writtenOffAt: null, history: [] },
  { id: "4", inv: "ПК-004", model: "Dell OptiPlex 5080", classroom: "302", status: "Обслуживание", lastMaintenance: "17.11.2026", cpu: "Intel Core i7-10700", ram: "32 ГБ", storage: "SSD 1 ТБ", os: "Windows 11 Pro", motherboard: "Dell 0P0F9N", psu: "Dell 300W", gpu: "Quadro P400", writtenOffAt: null, history: [] },
  { id: "5", inv: "ПК-005", model: "HP EliteDesk 800 G4", classroom: "303", status: "Исправен", lastMaintenance: "14.11.2026", cpu: "Intel Core i5-8500", ram: "16 ГБ", storage: "SSD 512 ГБ", os: "Windows 10 Pro", motherboard: "HP 83E1", psu: "HP 250W", gpu: "AMD R7 430", writtenOffAt: null, history: [] },
  { id: "6", inv: "ПК-006", model: "Acer Veriton X2660G", classroom: "303", status: "Исправен", lastMaintenance: "01.11.2026", cpu: "Intel Core i5-8400", ram: "8 ГБ", storage: "SSD 256 ГБ", os: "Windows 10 Pro", motherboard: "Acer H11H4", psu: "Acer 220W", gpu: "Intel UHD 630", writtenOffAt: null, history: [] },
  { id: "7", inv: "ПК-007", model: "ASUS ExpertCenter D500", classroom: "304", status: "Ремонт", lastMaintenance: "05.11.2026", cpu: "Intel Core i3-10100", ram: "8 ГБ", storage: "HDD 500 ГБ", os: "Windows 10 Pro", motherboard: "ASUS D500TA", psu: "ASUS 200W", gpu: "Intel UHD 630", writtenOffAt: null, history: [] },
  { id: "8", inv: "ПК-008", model: "Lenovo ThinkCentre M90t", classroom: "304", status: "Исправен", lastMaintenance: "20.11.2026", cpu: "Intel Core i7-10700", ram: "16 ГБ", storage: "SSD 512 ГБ", os: "Windows 11 Pro", motherboard: "Lenovo 3280", psu: "Lenovo 250W", gpu: "Intel UHD 630", writtenOffAt: null, history: [] },
  { id: "9", inv: "ПК-009", model: "Dell Vostro 3681", classroom: "305", status: "Обслуживание", lastMaintenance: "18.11.2026", cpu: "Intel Core i3-10105", ram: "8 ГБ", storage: "SSD 256 ГБ", os: "Windows 10 Pro", motherboard: "Dell 0X3D5H", psu: "Dell 200W", gpu: "Intel UHD 630", writtenOffAt: null, history: [] },
  { id: "10", inv: "ПК-010", model: "HP ProDesk 600 G5", classroom: "305", status: "Исправен", lastMaintenance: "19.11.2026", cpu: "Intel Core i5-9500", ram: "16 ГБ", storage: "SSD 512 ГБ", os: "Windows 11 Pro", motherboard: "HP 859B", psu: "HP 180W", gpu: "Intel UHD 630", writtenOffAt: null, history: [] },
  { id: "11", inv: "ПК-011", model: "Acer Veriton M4660G", classroom: "306", status: "Исправен", lastMaintenance: "21.11.2026", cpu: "Intel Core i5-9400", ram: "8 ГБ", storage: "SSD 512 ГБ", os: "Windows 11 Pro", motherboard: "Acer H11H4", psu: "Acer 250W", gpu: "GT 1030", writtenOffAt: null, history: [] },
  { id: "12", inv: "ПК-012", model: "Старый ПК (списан)", classroom: "306", status: "Списан", lastMaintenance: "01.10.2026", cpu: "Core 2 Duo", ram: "4 ГБ", storage: "HDD 250 ГБ", os: "Windows 7", motherboard: "Gigabyte G41", psu: "Noname 350W", gpu: "GMA X4500", writtenOffAt: "2026-10-01", history: [] }
];

export default function App() {
  const [computers, setComputers] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const arr = saved ? JSON.parse(saved) : INITIAL;
      return (Array.isArray(arr) ? arr : INITIAL).filter((c) => !isAutoRemovable(c));
    } catch { return INITIAL.filter((c) => !isAutoRemovable(c)); }
  });
  const [role, setRole] = useState("admin");
  const [screen, setScreen] = useState("main");
  const [selectedId, setSelectedId] = useState(null);
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [filters, setFilters] = useState({ q: "", classroom: "", status: "" });
  const [form, setForm] = useState({ date: new Date().toLocaleDateString("ru-RU"), type: "Профилактика", problem: "", actions: "", specialist: "", result: "Успешно выполнено" });
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(computers)); }
    catch { setToast({ type: "error", text: "Ошибка БД: не удалось сохранить" }); }
  }, [computers]);

  const selected = computers.find((c) => c.id === selectedId) || null;
  const classes = [...new Set(computers.map((c) => c.classroom))].sort();

  const filtered = useMemo(() => computers.filter((c) => {
    const q = filters.q.trim().toLowerCase();
    return (!q || c.inv.toLowerCase().includes(q) || c.model.toLowerCase().includes(q)) &&
      (!filters.classroom || c.classroom === filters.classroom) &&
      (!filters.status || c.status === filters.status);
  }), [computers, filters]);

  const stats = useMemo(() => ({
    total: computers.length,
    ok: computers.filter((c) => c.status === "Исправен").length,
    repair: computers.filter((c) => c.status === "Ремонт").length,
    service: computers.filter((c) => c.status === "Обслуживание").length
  }), [computers]);

  function openMaintenance(id) {
    setSelectedId(id);
    setForm({ date: new Date().toLocaleDateString("ru-RU"), type: "Профилактика", problem: "", actions: "", specialist: "", result: "Успешно выполнено" });
    setErrors([]);
    setModal(true);
  }

  function saveMaintenance() {
    const errs = [];
    if (!form.date.trim()) errs.push("Дата");
    if (!form.type.trim()) errs.push("Вид работ");
    if (!form.problem.trim()) errs.push("Описание проблемы");
    if (!form.actions.trim()) errs.push("Выполненные действия");
    if (!form.specialist.trim()) errs.push("Специалист");
    if (errs.length) return setErrors(errs);

    try {
      const rec = { id: Date.now(), ...form };
      setComputers((prev) => prev.map((c) => c.id === selectedId ? {
        ...c,
        lastMaintenance: form.date,
        history: [rec, ...c.history]
      } : c));
      setModal(false);
      setErrors([]);
      setToast({ type: "success", text: "Запись об обслуживании сохранена" });
    } catch (e) {
      setToast({ type: "error", text: "Ошибка БД: " + e.message });
    }
  }

  function deleteComputer(id) {
    if (role !== "admin") return;
    setComputers((prev) => prev.filter((c) => c.id !== id));
    if (selectedId === id) { setSelectedId(null); setScreen("main"); }
    setToast({ type: "success", text: "Компьютер удалён" });
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <aside style={{ width: 240, background: "#0F172A", color: "#fff", padding: 16, display: "flex", flexDirection: "column" }}>
        <b style={{ fontSize: 20 }}>УчетПК</b>
        <small style={{ color: "#94a3b8", marginBottom: 20 }}>Учет оборудования</small>
        {[["Компьютеры", "main"], ["Компьютерные классы", "search"], ["Обслуживание", "search"], ["Отчеты", "main"], ["Настройки", "main"]].map(([label, target]) => (
          <button key={label} onClick={() => setScreen(target)} style={{ textAlign: "left", padding: "8px 10px", marginBottom: 4, borderRadius: 8, border: 0, cursor: "pointer", background: label === "Компьютеры" ? "#2563eb" : "transparent", color: "#fff" }}>{label}</button>
        ))}
        <div style={{ marginTop: "auto", paddingTop: 16 }}>
          <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 4 }}>Роль</div>
          <select value={role} onChange={(e) => setRole(e.target.value)} style={{ width: "100%", padding: 6, borderRadius: 6 }}>
            <option value="admin">Системный администратор</option>
            <option value="engineer">Инженер</option>
          </select>
        </div>
      </aside>

      <main style={{ flex: 1, padding: 24 }}>
        {toast && (
          <div style={{ marginBottom: 12, padding: 10, borderRadius: 8, background: toast.type === "error" ? "#fee2e2" : "#dcfce7", color: toast.type === "error" ? "#991b1b" : "#166534" }}>
            {toast.text} <button onClick={() => setToast(null)} style={{ float: "right", border: 0, background: "transparent", cursor: "pointer" }}>×</button>
          </div>
        )}

        {screen === "main" && (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div><h1 style={{ margin: 0 }}>Компьютеры</h1><small style={{ color: "#64748b" }}>Управление компьютерным оборудованием</small></div>
              <input placeholder="Поиск по инвентарному номеру..." value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} style={{ padding: 8, borderRadius: 8, border: "1px solid #cbd5e1", width: 260 }} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 16 }}>
              <StatCard label="Всего компьютеров" value={stats.total} color="#2563eb" />
              <StatCard label="Исправны" value={stats.ok} color="#16a34a" />
              <StatCard label="Требуют ремонта" value={stats.repair} color="#ea580c" />
              <StatCard label="На обслуживании" value={stats.service} color="#2563eb" />
            </div>

            <div style={{ background: "#fff", padding: 16, borderRadius: 12 }}>
              <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
                <select value={filters.classroom} onChange={(e) => setFilters({ ...filters, classroom: e.target.value })} style={{ padding: 8, borderRadius: 8 }}>
                  <option value="">Все классы</option>
                  {classes.map((cl) => <option key={cl} value={cl}>{cl}</option>)}
                </select>
                <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} style={{ padding: 8, borderRadius: 8 }}>
                  <option value="">Все состояния</option>
                  {["Исправен", "Ремонт", "Обслуживание", "Списан"].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <button onClick={() => setFilters({ q: "", classroom: "", status: "" })} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #2563eb", background: "#fff", color: "#2563eb", cursor: "pointer" }}>Сбросить</button>
              </div>
              <ComputerTable rows={filtered} role={role} onDetails={(id) => { setSelectedId(id); setScreen("card"); }} onService={openMaintenance} onDelete={deleteComputer} />
            </div>
          </>
        )}

        {screen === "search" && (
          <div style={{ background: "#fff", padding: 16, borderRadius: 12 }}>
            <h1 style={{ marginTop: 0 }}>Поиск и фильтрация</h1>
            <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
              <input placeholder="ПК-00..." value={filters.q} onChange={(e) => setFilters({ ...filters, q: e.target.value })} style={{ padding: 8, borderRadius: 8, border: "1px solid #cbd5e1" }} />
              <select value={filters.classroom} onChange={(e) => setFilters({ ...filters, classroom: e.target.value })} style={{ padding: 8, borderRadius: 8 }}>
                <option value="">Все классы</option>
                {classes.map((cl) => <option key={cl} value={cl}>{cl}</option>)}
              </select>
              <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} style={{ padding: 8, borderRadius: 8 }}>
                <option value="">Все состояния</option>
                {["Исправен", "Ремонт", "Обслуживание", "Списан"].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <button onClick={() => setFilters({ q: "", classroom: "", status: "" })} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #2563eb", background: "#fff", color: "#2563eb" }}>Сбросить</button>
            </div>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>Результаты поиска — найдено {filtered.length} компьютера</div>
            <ComputerTable rows={filtered} role={role} onDetails={(id) => { setSelectedId(id); setScreen("card"); }} onService={openMaintenance} onDelete={deleteComputer} />
          </div>
        )}

        {screen === "card" && selected && (
          <div>
            <div style={{ marginBottom: 12 }}>
              <button onClick={() => setScreen("main")} style={{ border: 0, background: "transparent", color: "#2563eb", cursor: "pointer", marginRight: 12 }}>← Назад</button>
              <b>Компьютеры / {selected.inv}</b>
            </div>
            <h1 style={{ marginTop: 0 }}>{selected.inv} — {selected.model}</h1>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ background: "#fff", padding: 16, borderRadius: 12 }}>
                <h3>Основная информация</h3>
                <InfoRow label="Инвентарный номер" value={selected.inv} />
                <InfoRow label="Компьютерный класс" value={selected.classroom} />
                <InfoRow label="Процессор" value={selected.cpu} />
                <InfoRow label="Оперативная память" value={selected.ram} />
                <InfoRow label="Накопитель" value={selected.storage} />
                <InfoRow label="Операционная система" value={selected.os} />
                <InfoRow label="Материнская плата" value={selected.motherboard} />
                <InfoRow label="Блок питания" value={selected.psu} />
                <InfoRow label="Видеокарта" value={selected.gpu} />
                <InfoRow label="Состояние" value={selected.status} />
                <InfoRow label="Последнее обслуживание" value={selected.lastMaintenance} />
              </div>
              <div style={{ background: "#fff", padding: 16, borderRadius: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <h3 style={{ margin: 0 }}>История обслуживания</h3>
                  <button onClick={() => openMaintenance(selected.id)} style={{ background: "#2563eb", color: "#fff", border: 0, padding: "8px 12px", borderRadius: 8, cursor: "pointer" }}>+ Добавить обслуживание</button>
                </div>
                <table style={{ width: "100%", fontSize: 14 }}>
                  <thead><tr style={{ textAlign: "left", color: "#64748b" }}><th>Дата</th><th>Вид работ</th><th>Описание</th><th>Специалист</th></tr></thead>
                  <tbody>
                    {selected.history.length === 0 && <tr><td colSpan={4} style={{ padding: 12, color: "#94a3b8" }}>Нет записей</td></tr>}
                    {selected.history.map((h) => (
                      <tr key={h.id} style={{ borderTop: "1px solid #e2e8f0" }}>
                        <td style={{ padding: "6px 0" }}>{h.date}</td><td>{h.type}</td><td>{h.actions || h.problem}</td><td>{h.specialist}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {modal && selected && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, zIndex: 50 }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 24, width: "100%", maxWidth: 460 }}>
            <h3 style={{ marginTop: 0 }}>Добавление записи об обслуживании</h3>
            <div style={{ color: "#64748b", fontSize: 13, marginBottom: 12 }}>Компьютер: {selected.inv} — {selected.model}</div>
            {errors.length > 0 && <div style={{ background: "#fee2e2", color: "#991b1b", padding: 8, borderRadius: 8, marginBottom: 8, fontSize: 13 }}>Не заполнены поля: {errors.join(", ")}</div>}
            {[["date", "Дата обслуживания"], ["type", "Вид работ"], ["problem", "Описание проблемы"], ["actions", "Выполненные действия"], ["specialist", "Ответственный специалист"], ["result", "Результат обслуживания"]].map(([key, label]) => (
              <div key={key} style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 12, color: "#475569", marginBottom: 4 }}>{label}</div>
                <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} style={{ width: "100%", padding: 8, borderRadius: 8, border: "1px solid #cbd5e1", boxSizing: "border-box" }} />
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 12 }}>
              <button onClick={() => setModal(false)} style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer" }}>Отмена</button>
              <button onClick={saveMaintenance} style={{ padding: "8px 14px", borderRadius: 8, border: 0, background: "#2563eb", color: "#fff", cursor: "pointer" }}>Сохранить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div style={{ background: "#fff", padding: 16, borderRadius: 12 }}>
      <div style={{ fontSize: 12, color: "#64748b" }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 700, color }}>{value}</div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", padding: "6px 0", fontSize: 14 }}>
      <span style={{ color: "#64748b" }}>{label}</span>
      <b style={{ textAlign: "right" }}>{value}</b>
    </div>
  );
}

function ComputerTable({ rows, role, onDetails, onService, onDelete }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", fontSize: 14 }}>
        <thead>
          <tr style={{ textAlign: "left", color: "#64748b", borderBottom: "1px solid #e2e8f0" }}>
            <th style={{ padding: "8px 4px" }}>Инв. номер</th>
            <th>Компьютер</th>
            <th>Класс</th>
            <th>Состояние</th>
            <th>Последнее обслуживание</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
              <td style={{ padding: "8px 4px", fontWeight: 600 }}>{c.inv}</td>
              <td>{c.model}</td>
              <td>{c.classroom}</td>
              <td>{c.status}</td>
              <td>{c.lastMaintenance}</td>
              <td style={{ display: "flex", gap: 10, padding: "8px 0" }}>
                <button onClick={() => onDetails(c.id)} style={{ border: 0, background: "transparent", color: "#2563eb", cursor: "pointer" }}>Подробнее</button>
                <button onClick={() => onService(c.id)} style={{ border: 0, background: "transparent", color: "#4f46e5", cursor: "pointer" }}>Обслуживание</button>
                {role === "admin" && (
                  <button onClick={() => onDelete(c.id)} style={{ border: 0, background: "transparent", color: "#dc2626", cursor: "pointer" }}>Удалить</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
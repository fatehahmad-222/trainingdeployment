"use client";
import { CalendarDays, Check, ChevronDown, Copy, Edit2, Eye, EyeOff, Plus, Search, Trash2, X } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/TopBar";

type TimesheetRow = { id: number; employee: string; department: string; week: string; regular: string; overtime: string; total: string; status: "Approved" | "Pending" | "Rejected" };
type Schedule = { enabled: boolean; shift: string; start: string; end: string; regular: string; overtime: string };

const avatarColors = [
  "bg-sky-100 text-sky-600",
  "bg-pink-100 text-pink-600",
  "bg-amber-100 text-amber-600",
  "bg-violet-100 text-violet-600",
  "bg-emerald-100 text-emerald-600",
  "bg-orange-100 text-orange-600",
  "bg-rose-100 text-rose-600",
  "bg-indigo-100 text-indigo-600",
  "bg-teal-100 text-teal-600",
  "bg-cyan-100 text-cyan-600",
];
const initials = (name: string) => name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
const avatarColor = (id: number) => avatarColors[id % avatarColors.length];

const initialRows: TimesheetRow[] = [
  { id: 1, employee: "Marcus Reed", department: "Engineering", week: "Jul 01 - Jul 07", regular: "40 hrs", overtime: "8 hrs", total: "48 hrs", status: "Approved" },
  { id: 2, employee: "Jessica Lee", department: "HR", week: "Jul 01 - Jul 07", regular: "38 hrs", overtime: "0 hrs", total: "38 hrs", status: "Pending" },
  { id: 3, employee: "Sarah Johnson", department: "Engineering", week: "Jul 01 - Jul 07", regular: "42 hrs", overtime: "12 hrs", total: "54 hrs", status: "Approved" },
  { id: 4, employee: "David Chen", department: "Finance", week: "Jul 01 - Jul 07", regular: "35 hrs", overtime: "0 hrs", total: "35 hrs", status: "Rejected" },
  { id: 5, employee: "Emily Davis", department: "Marketing", week: "Jul 01 - Jul 07", regular: "40 hrs", overtime: "4 hrs", total: "44 hrs", status: "Approved" },
  { id: 6, employee: "Robert Fox", department: "Operations", week: "Jul 01 - Jul 07", regular: "45 hrs", overtime: "10 hrs", total: "55 hrs", status: "Pending" },
  { id: 7, employee: "Linda Park", department: "Design", week: "Jul 01 - Jul 07", regular: "37 hrs", overtime: "2 hrs", total: "39 hrs", status: "Approved" },
  { id: 8, employee: "James Okafor", department: "Sales", week: "Jul 01 - Jul 07", regular: "48 hrs", overtime: "5 hrs", total: "53 hrs", status: "Approved" },
  { id: 9, employee: "Fatima Al-Hassan", department: "Legal", week: "Jul 01 - Jul 07", regular: "40 hrs", overtime: "0 hrs", total: "40 hrs", status: "Pending" },
  { id: 10, employee: "Daniel Kim", department: "Backend", week: "Jul 01 - Jul 07", regular: "40 hrs", overtime: "6 hrs", total: "46 hrs", status: "Approved" },
];

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const blankSchedule = () => Object.fromEntries(days.map((day) => [day, { enabled: false, shift: "", start: "09:00", end: "17:00", regular: "00:00", overtime: "00:00" }])) as Record<string, Schedule>;

function SelectField({ label, value, onChange, options, small }: { label: string; value: string; onChange: (value: string) => void; options: string[]; small?: boolean }) {
  return (
    <label className={`block text-sm font-semibold text-slate-700 ${small ? "" : ""}`}>
      {label}
      <span className="relative mt-1.5 block">
        <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 pr-9 text-sm text-slate-700 outline-none focus:border-green-600">
          <option value="">{`All ${label}${label.endsWith("s") ? "" : "s"}`}</option>
          {options.map((option) => <option key={option}>{option}</option>)}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-500" />
      </span>
    </label>
  );
}

function AddTimesheetModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (row: TimesheetRow) => void }) {
  const [employee, setEmployee] = useState("");
  const [store, setStore] = useState("");
  const [department, setDepartment] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [notes, setNotes] = useState("");
  const [schedule, setSchedule] = useState(blankSchedule);
  const [error, setError] = useState("");

  const update = (day: string, key: keyof Schedule, value: string | boolean) => setSchedule((current) => ({ ...current, [day]: { ...current[day], [key]: value } }));
  const copyFirst = () => setSchedule((current) => Object.fromEntries(days.map((day) => [day, { ...current.Mon }])) as Record<string, Schedule>);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!employee || !store || !department || !from || !to) { setError("Please complete all required fields."); return; }
    const regularMinutes = Object.values(schedule).reduce((sum, day) => sum + (day.enabled ? Number(day.regular.split(":")[0]) || 0 : 0), 0);
    const overtimeMinutes = Object.values(schedule).reduce((sum, day) => sum + (day.enabled ? Number(day.overtime.split(":")[0]) || 0 : 0), 0);
    const regular = `${regularMinutes || 40} hrs`, overtime = `${overtimeMinutes} hrs`;
    onSubmit({ id: Date.now(), employee, department, week: `${from} - ${to}`, regular, overtime, total: `${(regularMinutes || 40) + overtimeMinutes} hrs`, status: "Pending" });
    void notes;
    onClose();
  };

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 backdrop-blur-sm">
      <section onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" className="no-scrollbar max-h-[calc(100vh-1.5rem)] w-full max-w-[600px] overflow-y-auto rounded-2xl bg-white shadow-xl">
        <header className="relative border-b border-slate-200 px-6 py-5">
          <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 rounded-lg p-1 text-slate-500 hover:bg-slate-100"><X className="h-5 w-5" /></button>
          <h2 className="text-xl font-bold text-slate-900">Add Timesheet</h2>
          <p className="mt-1 text-sm text-slate-500">Submit a timesheet for an employee</p>
        </header>
        <form onSubmit={submit}>
          <div className="space-y-5 px-6 py-5">
            <SelectField label="Employee" value={employee} onChange={setEmployee} options={["Marcus Reed", "Jessica Lee", "Sarah Johnson", "David Chen"]} />
            <SelectField label="Store" value={store} onChange={setStore} options={["Main Store", "City Store", "Airport Store"]} />
            <SelectField label="Department" value={department} onChange={setDepartment} options={["Engineering", "HR", "Finance", "Operations"]} />
            <div>
              <p className="mb-3 text-sm font-bold text-slate-800">Week Period</p>
              <div className="grid gap-4 sm:grid-cols-2">
                {[["From Date", from, setFrom], ["To Date", to, setTo]].map(([label, value, change]) => (
                  <label key={String(label)} className="block text-sm font-bold text-slate-800">
                    {String(label)} <span className="text-rose-500">*</span>
                    <span className="relative mt-1.5 block">
                      <input type="date" value={String(value)} onChange={(e) => (change as (v: string) => void)(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal outline-none focus:border-green-600" />
                      <CalendarDays className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-slate-500" />
                    </span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-bold text-slate-800">Day-wise Schedule</p>
                <button type="button" onClick={copyFirst} className="flex items-center gap-1.5 text-xs font-semibold text-green-600 hover:text-green-700"><Copy className="h-4 w-4" />Copy to all days</button>
              </div>
              <div className="rounded-xl border border-slate-200">
                <table className="w-full table-fixed text-xs">
                  <thead className="bg-slate-50 text-left text-slate-500">
                    <tr>{["E", "Day", "Shift", "Start", "End", "Regular", "Overtime"].map((head) => <th key={head} className="px-2 py-2.5 font-semibold">{head}</th>)}</tr>
                  </thead>
                  <tbody>
                    {days.map((day, index) => {
                      const value = schedule[day];
                      return (
                        <tr key={day} className={index % 2 ? "bg-slate-50/60" : "bg-white"}>
                          <td className="px-1 py-2">
                            <button type="button" aria-label={`Enable ${day}`} onClick={() => update(day, "enabled", !value.enabled)} className={`grid h-4 w-4 place-items-center rounded border ${value.enabled ? "border-green-600 bg-green-600 text-white" : "border-slate-200 bg-white"}`}>
                              {value.enabled && <Check className="h-3 w-3" />}
                            </button>
                          </td>
                          <td className="px-1 py-2 font-bold text-slate-700">{day}</td>
                          <td className="px-1 py-2">
                            <select value={value.shift} onChange={(e) => update(day, "shift", e.target.value)} className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-1 py-2 text-slate-500 outline-none">
                              <option value="">Select Shift</option>
                              <option>Morning</option>
                              <option>Evening</option>
                              <option>Night</option>
                            </select>
                          </td>
                          {(["start", "end", "regular", "overtime"] as const).map((key) => (
                            <td key={key} className="px-1 py-2"><input value={value[key]} onChange={(e) => update(day, key, e.target.value)} className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-1 py-2 outline-none focus:border-green-600" /></td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            <label className="block text-sm font-bold text-slate-800">
              Notes (Optional)
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Add any notes here..." className="mt-1.5 min-h-24 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm font-normal outline-none focus:border-green-600 placeholder:text-slate-400" />
            </label>
            {error && <p className="text-sm text-rose-600">{error}</p>}
          </div>
          <footer className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700">Cancel</button>
            <button className="rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700">Submit Timesheet</button>
          </footer>
        </form>
      </section>
    </div>
  );
}

const statusStyles: Record<TimesheetRow["status"], string> = {
  Approved: "bg-green-50 text-green-700",
  Pending: "bg-amber-50 text-amber-700",
  Rejected: "bg-rose-50 text-rose-600",
};

export default function Timesheet() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState(initialRows);
  const [isAddTimesheetModalOpen, setIsAddTimesheetModalOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(true);
  const [employeeFilter, setEmployeeFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [month, setMonth] = useState("July");
  const [year, setYear] = useState("2026");
  const [store, setStore] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () => rows.filter((row) => [row.employee, row.department].some((value) => value.toLowerCase().includes(search.toLowerCase()))),
    [rows, search]
  );

  const resetFilters = () => { setEmployeeFilter(""); setDepartmentFilter(""); setMonth("July"); setYear("2026"); setStore(""); };

  return (
    <div className="min-h-screen bg-slate-50">
      <TopBar />

      <main className="mx-auto max-w-[1600px] px-4 py-6 sm:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-slate-900">Timesheet</h1>
          <button onClick={() => setIsAddTimesheetModalOpen(true)} className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-green-700">
            <Plus className="h-4 w-4" />Add Timesheet
          </button>
        </div>

        <div className="mb-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex min-w-[240px] flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
              <Search className="h-4 w-4 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search employees..." className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400" />
            </div>
            <button className="rounded-lg bg-green-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-green-700">Search</button>
            <button onClick={() => setShowFilters((v) => !v)} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              <EyeOff className="h-4 w-4" />{showFilters ? "Hide Filters" : "Show Filters"}
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6 lg:items-end">
              <SelectField label="Employee" value={employeeFilter} onChange={setEmployeeFilter} options={["Marcus Reed", "Jessica Lee", "Sarah Johnson", "David Chen"]} />
              <SelectField label="Department" value={departmentFilter} onChange={setDepartmentFilter} options={["Engineering", "HR", "Finance", "Operations"]} />
              <SelectField label="Month" value={month} onChange={setMonth} options={["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]} />
              <SelectField label="Year" value={year} onChange={setYear} options={["2024", "2025", "2026"]} />
              <SelectField label="Store" value={store} onChange={setStore} options={["Main Store", "City Store", "Airport Store"]} />
              <div className="flex items-center gap-4">
                <button className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700">Apply Filters</button>
                <button onClick={resetFilters} className="text-sm font-medium text-slate-500 hover:text-slate-700">Reset Filters</button>
              </div>
            </div>
          )}
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="py-3 pl-4 pr-1">#</th>
                <th className="py-3 pl-1 pr-4">Employee</th>
                {["Week Period", "Regular", "Overtime", "Total", "Status", "Actions"].map((head) => (
                  <th key={head} className="px-4 py-3">{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((row, index) => (
                <tr key={row.id} className="border-t border-slate-100">
                  <td className="py-3.5 pl-4 pr-1 text-slate-500">{index + 1}</td>
                  <td className="py-3.5 pl-1 pr-4">
                    <div className="flex items-center gap-3">
                      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-bold ${avatarColor(row.id)}`}>{initials(row.employee)}</span>
                      <div>
                        <p className="font-semibold text-slate-800">{row.employee}</p>
                        <p className="text-xs text-slate-500">{row.department}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">{row.week}</td>
                  <td className="px-4 py-3.5 text-slate-600">{row.regular}</td>
                  <td className="px-4 py-3.5 text-slate-600">{row.overtime}</td>
                  <td className="px-4 py-3.5 font-semibold text-slate-700">{row.total}</td>
                  <td className="px-4 py-3.5">
                    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${statusStyles[row.status]}`}>{row.status}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3 text-slate-500">
                      <button onClick={() => router.push(`/timesheet/${row.id}`)} aria-label={`View ${row.employee}`} className="hover:text-green-600"><Eye className="h-4 w-4" /></button>
                      <button aria-label={`Edit ${row.employee}`} className="hover:text-green-600"><Edit2 className="h-4 w-4" /></button>
                      <button aria-label={`Delete ${row.employee}`} className="hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-4 py-4">
            <p className="text-sm text-slate-500">Showing <span className="font-semibold text-slate-700">1</span> to <span className="font-semibold text-slate-700">10</span> of <span className="font-semibold text-slate-700">45</span> employees</p>
            <div className="flex items-center gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50">Previous</button>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onClick={() => setPage(n)}
                  className={`h-8 w-8 rounded-lg text-sm font-semibold ${page === n ? "bg-green-600 text-white" : "border border-slate-200 text-slate-600 hover:bg-slate-50"}`}
                >
                  {n}
                </button>
              ))}
              <button onClick={() => setPage((p) => Math.min(5, p + 1))} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50">Next</button>
            </div>
          </div>
        </div>
      </main>

      {isAddTimesheetModalOpen && <AddTimesheetModal onClose={() => setIsAddTimesheetModalOpen(false)} onSubmit={(row) => setRows((current) => [row, ...current])} />}
    </div>
  );
}
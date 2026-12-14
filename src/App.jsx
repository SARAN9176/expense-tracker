
import { useEffect, useMemo, useState } from "react";
import {
  Wallet, TrendingUp, TrendingDown, Plus, Search, Bell,
  LayoutDashboard, ArrowUpRight, ArrowDownRight, Pencil,
  Trash2, X, CreditCard, CalendarDays, CircleDollarSign
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, Tooltip, XAxis, CartesianGrid
} from "recharts";
import "./App.css";

const initialTransactions = [
  { id: 1, title: "Monthly Salary", category: "Salary", type: "income", amount: 35000, date: "2026-12-02" },
  { id: 2, title: "Grocery Shopping", category: "Food", type: "expense", amount: 1850, date: "2026-12-04" },
  { id: 3, title: "Netflix Subscription", category: "Entertainment", type: "expense", amount: 499, date: "2026-12-06" },
  { id: 4, title: "Freelance Project", category: "Freelance", type: "income", amount: 8000, date: "2026-12-08" },
  { id: 5, title: "Electricity Bill", category: "Bills", type: "expense", amount: 1200, date: "2026-12-10" },
];

const money = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0
}).format(value);

const formatDate = (date) => new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
  day: "2-digit", month: "short", year: "numeric"
});

export default function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem("spendwise-transactions");
      return saved ? JSON.parse(saved) : initialTransactions;
    } catch {
      return initialTransactions;
    }
  });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: "", category: "Food", type: "expense", amount: "", date: new Date().toISOString().slice(0, 10)
  });

  useEffect(() => {
    localStorage.setItem("spendwise-transactions", JSON.stringify(transactions));
  }, [transactions]);

  const income = transactions.filter(t => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
  const expenses = transactions.filter(t => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);
  const balance = income - expenses;

  const filtered = useMemo(() => transactions
    .filter(t => filter === "All" || t.type === filter.toLowerCase())
    .filter(t => `${t.title} ${t.category}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date)), [transactions, filter, search]);

  const chartData = useMemo(() => {
    const days = ["01", "05", "10", "15", "20", "25", "30"];
    return days.map(day => {
      const total = transactions
        .filter(t => t.type === "expense" && t.date.slice(8, 10) <= day)
        .reduce((s, t) => s + Number(t.amount), 0);
      return { day: `${day} Dec`, spending: total };
    });
  }, [transactions]);

  const openNew = () => {
    setEditing(null);
    setForm({ title: "", category: "Food", type: "expense", amount: "", date: new Date().toISOString().slice(0, 10) });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditing(item.id);
    setForm({ ...item, amount: String(item.amount) });
    setShowModal(true);
  };

  const saveTransaction = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.amount || Number(form.amount) <= 0) return;
    const item = { ...form, id: editing || Date.now(), amount: Number(form.amount) };
    setTransactions(old => editing
      ? old.map(t => t.id === editing ? item : t)
      : [item, ...old]);
    setShowModal(false);
  };

  const deleteTransaction = (id) => {
    if (window.confirm("Delete this transaction?")) {
      setTransactions(old => old.filter(t => t.id !== id));
    }
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Wallet size={23} /></div>
          <span>Spend<span className="brand-light">Wise</span></span>
        </div>

        <div className="side-label">MENU</div>
        <button className="nav-item active"><LayoutDashboard size={19} /> Overview</button>
        <button className="nav-item" onClick={() => setFilter("All")}><CreditCard size={19} /> Transactions</button>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon"><CircleDollarSign size={22} /></div>
            <h3>Smart money habits.</h3>
            <p>Track every rupee. Build better financial habits.</p>
            <span>SPEND SMART ✦</span>
          </div>
          <div className="profile">
            <div className="avatar">S</div>
            <div><strong>Saran DP</strong><small>Personal Account</small></div>
            <span className="profile-dots">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Workspace <span>/</span> Overview</div>
            <h1>Good day, Saran <span className="wave">✦</span></h1>
            <p className="subheading">Here's your financial overview.</p>
          </div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Notifications"><Bell size={19} /></button>
            <button className="add-button" onClick={openNew}><Plus size={19} /> Add transaction</button>
          </div>
        </header>

        <section className="stats-grid">
          <div className="stat-card balance-card">
            <div className="stat-top"><span>Total balance</span><div className="stat-icon"><Wallet size={19}/></div></div>
            <h2>{money(balance)}</h2>
            <div className="stat-foot"><span className="positive"><TrendingUp size={15}/> Available balance</span><span className="stat-note">INR</span></div>
          </div>
          <div className="stat-card">
            <div className="stat-top"><span>Total income</span><div className="stat-icon green"><ArrowDownRight size={20}/></div></div>
            <h2>{money(income)}</h2>
            <div className="stat-foot"><span className="positive">↗ Money received</span><span className="stat-note">INR</span></div>
          </div>
          <div className="stat-card">
            <div className="stat-top"><span>Total expenses</span><div className="stat-icon pink"><ArrowUpRight size={20}/></div></div>
            <h2>{money(expenses)}</h2>
            <div className="stat-foot"><span className="negative">↗ Money spent</span><span className="stat-note">INR</span></div>
          </div>
        </section>

        <section className="content-grid">
          <div className="panel chart-panel">
            <div className="panel-heading">
              <div><h3>Spending overview</h3><p>Your cumulative expenses this month</p></div>
              <span className="period-tag"><CalendarDays size={14}/> December 2026</span>
            </div>
            <div className="chart-summary"><strong>{money(expenses)}</strong><span> Total expenses</span></div>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#9270ff" stopOpacity={0.3}/>
                      <stop offset="100%" stopColor="#9270ff" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#eeeeF4"/>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill:"#9995a8",fontSize:11}} />
                  <Tooltip formatter={(v) => money(v)} />
                  <Area type="monotone" dataKey="spending" stroke="#8060ef" strokeWidth={3} fill="url(#spendGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="panel insight-panel">
            <div className="insight-heading"><div className="insight-symbol">✦</div><span>MONTHLY INSIGHT</span></div>
            <h3>Stay on top of your money.</h3>
            <p>You have spent <strong>{money(expenses)}</strong> so far. Keep tracking your expenses to understand your spending habits.</p>
            <div className="insight-line"><span>Income</span><strong>{money(income)}</strong></div>
            <div className="insight-line"><span>Expenses</span><strong>{money(expenses)}</strong></div>
            <div className="insight-line total"><span>Remaining</span><strong>{money(balance)}</strong></div>
            <div className="insight-progress"><div style={{width: `${income > 0 ? Math.min(100, expenses / income * 100) : 0}%`}} /></div>
            <small>{income > 0 ? `${Math.round(expenses / income * 100)}% of income spent` : "Add income to see your spending ratio"}</small>
          </div>
        </section>

        <section className="panel transactions-panel">
          <div className="transactions-heading">
            <div><h3>Recent transactions</h3><p>Keep track of your latest activity</p></div>
            <button className="text-button" onClick={() => setFilter("All")}>View all <ArrowUpRight size={15}/></button>
          </div>
          <div className="table-controls">
            <div className="search-box"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search transactions..." /></div>
            <div className="filter-tabs">
              {["All", "Income", "Expense"].map(f => <button key={f} className={filter === f ? "selected" : ""} onClick={() => setFilter(f)}>{f}</button>)}
            </div>
          </div>
          <div className="transaction-list">
            <div className="table-head"><span>TRANSACTION</span><span>CATEGORY</span><span>DATE</span><span>AMOUNT</span><span>ACTION</span></div>
            {filtered.length ? filtered.map(t => (
              <div className="transaction-row" key={t.id}>
                <div className="transaction-name"><div className={`transaction-icon ${t.type}`}>{t.type === "income" ? <ArrowDownRight size={18}/> : <ArrowUpRight size={18}/>}</div><strong>{t.title}</strong></div>
                <span className="category-tag">{t.category}</span>
                <span className="date-text">{formatDate(t.date)}</span>
                <strong className={t.type === "income" ? "amount-income" : "amount-expense"}>{t.type === "income" ? "+" : "−"}{money(t.amount)}</strong>
                <div className="row-actions"><button aria-label="Edit" onClick={() => openEdit(t)}><Pencil size={15}/></button><button aria-label="Delete" onClick={() => deleteTransaction(t.id)}><Trash2 size={15}/></button></div>
              </div>
            )) : <div className="empty-state">No transactions found. Add your first transaction!</div>}
          </div>
        </section>
        <footer>© 2026 SpendWise · Made to manage money smarter.</footer>
      </main>

      {showModal && (
        <div className="modal-overlay" onMouseDown={e => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <form className="transaction-modal" onSubmit={saveTransaction}>
            <div className="modal-heading"><div><h2>{editing ? "Edit transaction" : "Add transaction"}</h2><p>Enter your transaction details below.</p></div><button type="button" className="close-button" onClick={() => setShowModal(false)}><X/></button></div>
            <label>Transaction name<input required value={form.title} onChange={e => setForm({...form,title:e.target.value})} placeholder="e.g. Grocery shopping"/></label>
            <label>Amount (₹)<input required type="number" min="1" value={form.amount} onChange={e => setForm({...form,amount:e.target.value})} placeholder="Enter amount"/></label>
            <label>Type<select value={form.type} onChange={e => setForm({...form,type:e.target.value})}><option value="expense">Expense</option><option value="income">Income</option></select></label>
            <label>Category<select value={form.category} onChange={e => setForm({...form,category:e.target.value})}>{["Food","Shopping","Transport","Bills","Entertainment","Salary","Freelance","Other"].map(c => <option key={c}>{c}</option>)}</select></label>
            <label>Date<input required type="date" value={form.date} onChange={e => setForm({...form,date:e.target.value})}/></label>
            <div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setShowModal(false)}>Cancel</button><button type="submit" className="add-button">{editing ? "Save changes" : "Add transaction"}</button></div>
          </form>
        </div>
      )}
    </div>
  );
}

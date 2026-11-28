import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard, ShoppingCart, Package, ChartNoAxesCombined, LogOut,
  Plus, Search, Download, Bell, Menu, X, Pencil, Trash2, Wallet,
  TrendingUp, Boxes, IndianRupee, CircleDollarSign, AlertTriangle,
  CalendarDays, ArrowUpRight, Store, LockKeyhole
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';
import './App.css';

const starterProducts = [
  { id: 1, name: 'Wireless Headphones', category: 'Electronics', price: 2500, cost: 1600, stock: 34 },
  { id: 2, name: 'Fast Charger', category: 'Accessories', price: 1200, cost: 650, stock: 52 },
  { id: 3, name: 'Phone Cover', category: 'Accessories', price: 650, cost: 250, stock: 81 },
  { id: 4, name: 'Bluetooth Speaker', category: 'Electronics', price: 3200, cost: 2200, stock: 18 },
  { id: 5, name: 'Screen Protector', category: 'Accessories', price: 350, cost: 100, stock: 120 },
  { id: 6, name: 'Power Bank', category: 'Electronics', price: 2800, cost: 1900, stock: 23 }
];
const starterSales = [
  { id: 101, productId: 1, product: 'Wireless Headphones', category: 'Electronics', quantity: 3, date: '2026-11-02', price: 2500, cost: 1600 },
  { id: 102, productId: 2, product: 'Fast Charger', category: 'Accessories', quantity: 8, date: '2026-11-04', price: 1200, cost: 650 },
  { id: 103, productId: 3, product: 'Phone Cover', category: 'Accessories', quantity: 12, date: '2026-11-08', price: 650, cost: 250 },
  { id: 104, productId: 4, product: 'Bluetooth Speaker', category: 'Electronics', quantity: 2, date: '2026-11-12', price: 3200, cost: 2200 },
  { id: 105, productId: 1, product: 'Wireless Headphones', category: 'Electronics', quantity: 4, date: '2026-11-16', price: 2500, cost: 1600 },
  { id: 106, productId: 5, product: 'Screen Protector', category: 'Accessories', quantity: 15, date: '2026-11-19', price: 350, cost: 100 },
  { id: 107, productId: 6, product: 'Power Bank', category: 'Electronics', quantity: 3, date: '2026-11-22', price: 2800, cost: 1900 }
];
const readStore = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch { return fallback; }
};
const money = value => `Rs. ${Math.round(Number(value) || 0).toLocaleString('en-PK')}`;
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const COLORS = ['#a855f7', '#e44754', '#f5ad4e', '#36c99a'];

function App() {
  const [loggedIn, setLoggedIn] = useState(() => localStorage.getItem('hm_logged_in') === 'yes');
  const [page, setPage] = useState('Overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [products, setProducts] = useState(() => readStore('hm_products', starterProducts));
  const [sales, setSales] = useState(() => readStore('hm_sales', starterSales));
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState('');
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  const [productForm, setProductForm] = useState({ name: '', category: 'Accessories', price: '', cost: '', stock: '' });
  const [saleForm, setSaleForm] = useState({ productId: '', quantity: '1', date: new Date().toISOString().slice(0, 10) });

  useEffect(() => { localStorage.setItem('hm_products', JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem('hm_sales', JSON.stringify(sales)); }, [sales]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 2600);
    return () => clearTimeout(timer);
  }, [notice]);

  const totalRevenue = sales.reduce((sum, sale) => sum + sale.quantity * sale.price, 0);
  const totalProfit = sales.reduce((sum, sale) => sum + sale.quantity * (sale.price - sale.cost), 0);
  const totalUnits = sales.reduce((sum, sale) => sum + sale.quantity, 0);
  const lowStock = products.filter(product => product.stock < 20).length;

  const monthly = useMemo(() => {
    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - (5 - index));
      return { key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`, month: monthNames[date.getMonth()], revenue: 0, profit: 0 };
    });
    sales.forEach(sale => {
      const month = months.find(item => item.key === sale.date.slice(0, 7));
      if (month) {
        month.revenue += sale.quantity * sale.price;
        month.profit += sale.quantity * (sale.price - sale.cost);
      }
    });
    return months;
  }, [sales]);

  const productPerformance = useMemo(() => {
    const totals = {};
    sales.forEach(sale => { totals[sale.product] = (totals[sale.product] || 0) + sale.quantity * sale.price; });
    return Object.entries(totals).map(([name, revenue]) => ({ name, revenue })).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [sales]);

  const categoryData = useMemo(() => {
    const totals = {};
    sales.forEach(sale => { totals[sale.category] = (totals[sale.category] || 0) + sale.quantity * sale.price; });
    return Object.entries(totals).map(([name, value]) => ({ name, value }));
  }, [sales]);

  const filteredProducts = products.filter(product => `${product.name} ${product.category}`.toLowerCase().includes(query.toLowerCase()));
  const filteredSales = sales.filter(sale => `${sale.product} ${sale.category}`.toLowerCase().includes(query.toLowerCase()));

  function notify(message) { setNotice(message); }
  function changePage(name) { setPage(name); setQuery(''); setMobileOpen(false); }
  function openProduct(product = null) {
    setEditing(product);
    setProductForm(product ? { ...product, price: String(product.price), cost: String(product.cost), stock: String(product.stock) } : { name: '', category: 'Accessories', price: '', cost: '', stock: '' });
    setModal('product');
  }
  function saveProduct(event) {
    event.preventDefault();
    const item = { id: editing?.id || Date.now(), name: productForm.name.trim(), category: productForm.category, price: Number(productForm.price), cost: Number(productForm.cost), stock: Number(productForm.stock) };
    if (!item.name || item.price <= 0 || item.cost < 0 || item.stock < 0) return notify('Please enter valid product details');
    setProducts(current => editing ? current.map(product => product.id === editing.id ? item : product) : [item, ...current]);
    setModal('');
    notify(editing ? 'Product updated' : 'Product added successfully');
  }
  function saveSale(event) {
    event.preventDefault();
    const product = products.find(item => item.id === Number(saleForm.productId));
    const quantity = Number(saleForm.quantity);
    if (!product || quantity < 1 || quantity > product.stock) return notify('Please check product and available stock');
    const sale = { id: Date.now(), productId: product.id, product: product.name, category: product.category, quantity, date: saleForm.date, price: product.price, cost: product.cost };
    setSales(current => [sale, ...current]);
    setProducts(current => current.map(item => item.id === product.id ? { ...item, stock: item.stock - quantity } : item));
    setModal('');
    setSaleForm({ productId: '', quantity: '1', date: new Date().toISOString().slice(0, 10) });
    notify('Sale recorded and stock updated');
  }
  function deleteProduct(id) {
    if (!window.confirm('Delete this product?')) return;
    setProducts(current => current.filter(product => product.id !== id));
    notify('Product deleted');
  }
  function exportCSV() {
    const rows = [['Date', 'Product', 'Category', 'Quantity', 'Unit Price', 'Revenue', 'Profit'], ...sales.map(sale => [sale.date, sale.product, sale.category, sale.quantity, sale.price, sale.quantity * sale.price, sale.quantity * (sale.price - sale.cost)])];
    const csv = rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    link.download = 'huzaifa-mart-sales-report.csv';
    link.click();
    URL.revokeObjectURL(link.href);
    notify('CSV report downloaded');
  }
  function logout() { localStorage.removeItem('hm_logged_in'); setLoggedIn(false); }

  if (!loggedIn) return <Login onLogin={() => { localStorage.setItem('hm_logged_in', 'yes'); setLoggedIn(true); }} />;

  const nav = [
    ['Overview', LayoutDashboard], ['Sales', ShoppingCart], ['Products', Package], ['Reports', ChartNoAxesCombined]
  ];

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand">
        <div className="brand-mark"><Store size={22} /></div>
        <div><b>PROFITIX</b><span>BUSINESS ANALYTICS</span></div>
        <button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={19} /></button>
      </div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{nav.map(([name, Icon]) => <button key={name} className={`nav-link ${page === name ? 'active' : ''}`} onClick={() => changePage(name)}><Icon size={18} /><span>{name}</span>{name === 'Sales' && <small>{sales.length}</small>}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon">✦</div><b>Business insights</b><p>Track shop performance, monitor stock and make smarter decisions.</p></div>
        <div className="profile"><div className="avatar">HM</div><div className="profile-copy"><b>Shop Admin</b><span>Administrator</span></div><button className="logout-mini" onClick={logout} title="Logout"><LogOut size={16} /></button></div>
      </div>
    </aside>
    {mobileOpen && <div className="scrim" onClick={() => setMobileOpen(false)} />}
    <main className="main-area">
      <header className="topbar">
        <button className="hamburger" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu /></button>
        <div className="crumb">Workspace <span>/</span> <b>{page}</b></div>
        <div className="top-actions">
          <div className="search-box"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search products or sales..." /></div>
          <button className="icon-btn" title="Notifications"><Bell size={18} /><i /></button>
          <div className="top-avatar">HM</div>
        </div>
      </header>
      <div className="content">
        <div className="page-heading">
          <div><div className="eyebrow">PROFITIX · SHOP PERFORMANCE</div><h1>{page === 'Overview' ? 'Good day, Admin' : page}</h1><p>{page === 'Overview' ? 'Here is what is happening with your shop.' : page === 'Products' ? 'Manage your product catalogue and stock levels.' : page === 'Sales' ? 'Review transactions and record new sales.' : 'Understand your revenue, profit and product performance.'}</p></div>
          <div className="heading-actions">
            {page !== 'Reports' && <button className="btn btn-primary" onClick={() => page === 'Products' ? openProduct() : setModal('sale')}><Plus size={17} />{page === 'Products' ? 'Add product' : 'Record sale'}</button>}
            <button className="btn btn-secondary" onClick={exportCSV}><Download size={16} />Export CSV</button>
          </div>
        </div>
        {page === 'Overview' && <Overview sales={sales} products={products} monthly={monthly} productPerformance={productPerformance} categoryData={categoryData} totalRevenue={totalRevenue} totalProfit={totalProfit} totalUnits={totalUnits} lowStock={lowStock} setPage={changePage} />}
        {page === 'Products' && <Products products={filteredProducts} onAdd={() => openProduct()} onEdit={openProduct} onDelete={deleteProduct} />}
        {page === 'Sales' && <Sales sales={filteredSales} onAdd={() => setModal('sale')} />}
        {page === 'Reports' && <Reports monthly={monthly} productPerformance={productPerformance} categoryData={categoryData} totalRevenue={totalRevenue} totalProfit={totalProfit} totalUnits={totalUnits} sales={sales} onExport={exportCSV} />}
      </div>
    </main>
    {modal === 'product' && <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && setModal('')}><form className="modal" onSubmit={saveProduct}>
      <div className="modal-head"><div><span className="eyebrow">PRODUCT CATALOGUE</span><h2>{editing ? 'Edit product' : 'Add new product'}</h2></div><button type="button" className="icon-btn" onClick={() => setModal('')}><X /></button></div>
      <label>Product name<input required value={productForm.name} onChange={event => setProductForm({ ...productForm, name: event.target.value })} placeholder="e.g. Wireless Mouse" /></label>
      <label>Category<select value={productForm.category} onChange={event => setProductForm({ ...productForm, category: event.target.value })}><option>Accessories</option><option>Electronics</option><option>Stationery</option><option>Other</option></select></label>
      <div className="form-grid"><label>Sale price (Rs.)<input required type="number" min="1" value={productForm.price} onChange={event => setProductForm({ ...productForm, price: event.target.value })} /></label><label>Cost price (Rs.)<input required type="number" min="0" value={productForm.cost} onChange={event => setProductForm({ ...productForm, cost: event.target.value })} /></label></div>
      <label>Stock quantity<input required type="number" min="0" value={productForm.stock} onChange={event => setProductForm({ ...productForm, stock: event.target.value })} /></label>
      <div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Cancel</button><button className="btn btn-primary">{editing ? 'Save changes' : 'Add product'}</button></div>
    </form></div>}
    {modal === 'sale' && <div className="modal-backdrop" onMouseDown={event => event.target === event.currentTarget && setModal('')}><form className="modal" onSubmit={saveSale}>
      <div className="modal-head"><div><span className="eyebrow">TRANSACTION</span><h2>Record a sale</h2></div><button type="button" className="icon-btn" onClick={() => setModal('')}><X /></button></div>
      <label>Select product<select required value={saleForm.productId} onChange={event => setSaleForm({ ...saleForm, productId: event.target.value })}><option value="">Choose a product</option>{products.filter(product => product.stock > 0).map(product => <option key={product.id} value={product.id}>{product.name} — {product.stock} in stock</option>)}</select></label>
      <label>Quantity<input required type="number" min="1" value={saleForm.quantity} onChange={event => setSaleForm({ ...saleForm, quantity: event.target.value })} /></label>
      <label>Sale date<input required type="date" value={saleForm.date} onChange={event => setSaleForm({ ...saleForm, date: event.target.value })} /></label>
      <p className="form-hint">Revenue and profit are calculated automatically from saved product prices.</p>
      <div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={() => setModal('')}>Cancel</button><button className="btn btn-primary">Save sale</button></div>
    </form></div>}
    {notice && <div className="toast">✓ &nbsp;{notice}</div>}
  </div>;
}

function Login({ onLogin }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('12345');
  const [error, setError] = useState('');
  function submit(event) {
    event.preventDefault();
    if (username.trim().toLowerCase() === 'admin' && password === '12345') onLogin();
    else setError('Incorrect username or password. Try the demo credentials below.');
  }
  return <div className="login-screen">
    <div className="login-decoration decoration-one" /><div className="login-decoration decoration-two" />
    <form className="login-card" onSubmit={submit}>
      <div className="login-logo"><Store size={27} /></div>
      <div className="eyebrow">BUSINESS MANAGEMENT PLATFORM</div>
      <h1>Welcome to<br /><span>PROFITIX</span></h1>
      <p className="login-subtitle">Sign in to manage your shop and view business insights.</p>
      <label>Username<input value={username} onChange={event => setUsername(event.target.value)} autoComplete="username" required /></label>
      <label>Password<input type="password" value={password} onChange={event => setPassword(event.target.value)} autoComplete="current-password" required /></label>
      {error && <div className="login-error">{error}</div>}
      <button className="btn btn-primary login-button"><LockKeyhole size={16} />Sign in to dashboard</button>
      <div className="demo-credentials"><b>Demo login credentials</b><span>Username: admin</span><span>Password: 12345</span></div>
      <p className="login-foot">Huzaifa Mart · Business Analytics</p>
    </form>
  </div>;
}

function StatCard({ label, value, detail, icon: Icon, tone }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className={`stat-icon ${tone}`}><Icon size={18} /></div></div><div className="stat-value">{value}</div><div className="stat-foot">{detail}</div></div>;
}
function SectionTitle({ title, desc, action }) {
  return <div className="section-title"><div><h3>{title}</h3>{desc && <p>{desc}</p>}</div>{action}</div>;
}
function Overview({ sales, products, monthly, productPerformance, categoryData, totalRevenue, totalProfit, totalUnits, lowStock, setPage }) {
  const recent = [...sales].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  return <>
    <div className="stats-grid">
      <StatCard label="Total revenue" value={money(totalRevenue)} detail="Total value of recorded sales" icon={IndianRupee} tone="purple" />
      <StatCard label="Estimated profit" value={money(totalProfit)} detail="Revenue minus product cost" icon={Wallet} tone="green" />
      <StatCard label="Sales transactions" value={sales.length.toLocaleString()} detail="Recorded sales entries" icon={ShoppingCart} tone="red" />
      <StatCard label="Units sold" value={totalUnits.toLocaleString()} detail={`${lowStock} products currently low on stock`} icon={Boxes} tone="orange" />
    </div>
    <div className="charts-grid">
      <div className="panel chart-panel"><SectionTitle title="Revenue overview" desc="Monthly revenue and profit · last 6 months" /><div className="chart-legend"><span><i className="legend-dot purple-dot" /> Revenue</span><span><i className="legend-dot red-dot" /> Profit</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={monthly} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}><defs><linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#a855f7" stopOpacity={.3} /><stop offset="100%" stopColor="#a855f7" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#272e3a" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8d96a6', fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#8d96a6', fontSize: 10 }} tickFormatter={value => value >= 1000 ? `${value / 1000}k` : value} width={42} /><Tooltip formatter={value => money(value)} contentStyle={{ background: '#171d28', border: '1px solid #343d4c', borderRadius: 9 }} /><Area type="monotone" dataKey="revenue" stroke="#a855f7" strokeWidth={2.5} fill="url(#revenueFill)" /><Area type="monotone" dataKey="profit" stroke="#e44754" strokeWidth={2} fill="transparent" /></AreaChart></ResponsiveContainer></div></div>
      <div className="panel"><SectionTitle title="Sales by category" desc="Revenue contribution" /><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={83} paddingAngle={4} stroke="none">{categoryData.map((item, index) => <Cell key={item.name} fill={COLORS[index % COLORS.length]} />)}</Pie><Tooltip formatter={value => money(value)} contentStyle={{ background: '#171d28', border: '1px solid #343d4c', borderRadius: 9 }} /></PieChart></ResponsiveContainer><div className="donut-center"><b>{categoryData.length}</b><span>Categories</span></div></div><div className="category-legend">{categoryData.map((item, index) => <div key={item.name}><span><i style={{ background: COLORS[index % COLORS.length] }} />{item.name}</span><b>{money(item.value)}</b></div>)}</div></div>
    </div>
    <div className="lower-grid">
      <div className="panel"><SectionTitle title="Top selling products" desc="Ranked by revenue" action={<button className="text-action" onClick={() => setPage('Reports')}>View report →</button>} /><div className="top-products">{productPerformance.map((item, index) => <div className="product-bar-row" key={item.name}><span className="rank">{String(index + 1).padStart(2, '0')}</span><span className="product-bar-name">{item.name}</span><div className="bar-track"><i style={{ width: `${Math.max(8, item.revenue / Math.max(1, productPerformance[0]?.revenue) * 100)}%` }} /></div><b>{money(item.revenue)}</b></div>)}{!productPerformance.length && <div className="empty">No sales data yet.</div>}</div></div>
      <div className="panel"><SectionTitle title="Recent sales" desc="Latest transactions" action={<button className="text-action" onClick={() => setPage('Sales')}>See all →</button>} /><div className="mini-sales">{recent.map(sale => <div className="mini-sale" key={sale.id}><div className="sale-avatar">{sale.product.slice(0, 1)}</div><div className="sale-info"><b>{sale.product}</b><span>{sale.date} · Qty {sale.quantity}</span></div><strong>{money(sale.quantity * sale.price)}</strong></div>)}{!recent.length && <div className="empty">No sales recorded.</div>}</div></div>
    </div>
    {lowStock > 0 && <div className="stock-alert"><AlertTriangle size={17} /><span><b>Low stock alert:</b> {lowStock} product(s) have fewer than 20 units remaining.</span><button onClick={() => setPage('Products')}>Review stock</button></div>}
  </>;
}
function Products({ products, onAdd, onEdit, onDelete }) {
  return <div className="panel table-panel"><SectionTitle title="Product catalogue" desc={`${products.length} products in your catalogue`} action={<button className="btn btn-primary" onClick={onAdd}><Plus size={16} />Add product</button>} /><div className="table-scroll"><table><thead><tr><th>PRODUCT</th><th>CATEGORY</th><th>SALE PRICE</th><th>COST PRICE</th><th>STOCK</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{products.map(product => <tr key={product.id}><td><div className="table-product"><div className="product-thumb">{product.name.slice(0, 1)}</div><b>{product.name}</b></div></td><td><span className="category-pill">{product.category}</span></td><td>{money(product.price)}</td><td>{money(product.cost)}</td><td>{product.stock}</td><td><span className={`status ${product.stock < 20 ? 'warning' : 'good'}`}>{product.stock < 20 ? 'Low stock' : 'In stock'}</span></td><td><div className="row-actions"><button title="Edit" onClick={() => onEdit(product)}><Pencil size={15} /></button><button title="Delete" onClick={() => onDelete(product.id)}><Trash2 size={15} /></button></div></td></tr>)}</tbody></table>{!products.length && <div className="empty">No products found. Add a product to get started.</div>}</div></div>;
}
function Sales({ sales, onAdd }) {
  return <div className="panel table-panel"><SectionTitle title="Sales transactions" desc={`${sales.length} recorded transactions`} action={<button className="btn btn-primary" onClick={onAdd}><Plus size={16} />Record sale</button>} /><div className="table-scroll"><table><thead><tr><th>TRANSACTION</th><th>DATE</th><th>PRODUCT</th><th>CATEGORY</th><th>QTY</th><th>REVENUE</th><th>PROFIT</th></tr></thead><tbody>{[...sales].sort((a, b) => b.date.localeCompare(a.date)).map(sale => <tr key={sale.id}><td><span className="transaction-id">#{String(sale.id).slice(-6)}</span></td><td>{sale.date}</td><td><b>{sale.product}</b></td><td><span className="category-pill">{sale.category}</span></td><td>{sale.quantity}</td><td><b>{money(sale.quantity * sale.price)}</b></td><td className="profit-text">{money(sale.quantity * (sale.price - sale.cost))}</td></tr>)}</tbody></table>{!sales.length && <div className="empty">No sales recorded yet.</div>}</div></div>;
}
function Reports({ monthly, productPerformance, categoryData, totalRevenue, totalProfit, totalUnits, sales, onExport }) {
  return <><div className="stats-grid"><StatCard label="Total revenue" value={money(totalRevenue)} detail="All recorded sales" icon={IndianRupee} tone="purple" /><StatCard label="Total profit" value={money(totalProfit)} detail="Revenue less product cost" icon={Wallet} tone="green" /><StatCard label="Units sold" value={totalUnits.toLocaleString()} detail="Total quantity sold" icon={Boxes} tone="red" /><StatCard label="Transactions" value={sales.length} detail="Sales entries" icon={CalendarDays} tone="orange" /></div><div className="charts-grid"><div className="panel chart-panel"><SectionTitle title="Monthly revenue & profit" desc="Compare sales performance over time" /><div className="chart-wrap tall"><ResponsiveContainer width="100%" height="100%"><BarChart data={monthly} barGap={7}><CartesianGrid stroke="#272e3a" vertical={false} /><XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8d96a6', fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#8d96a6', fontSize: 10 }} /><Tooltip formatter={value => money(value)} contentStyle={{ background: '#171d28', border: '1px solid #343d4c', borderRadius: 9 }} /><Bar dataKey="revenue" fill="#a855f7" radius={[5, 5, 0, 0]} /><Bar dataKey="profit" fill="#e44754" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div></div><div className="panel"><SectionTitle title="Category breakdown" desc="Revenue by category" /><div className="report-cats">{categoryData.map((item, index) => <div key={item.name}><div className="cat-line"><b>{item.name}</b><span>{money(item.value)}</span></div><div className="bar-track"><i style={{ width: `${totalRevenue ? item.value / totalRevenue * 100 : 0}%`, background: COLORS[index % COLORS.length] }} /></div></div>)}</div><button className="btn btn-secondary full-btn" onClick={onExport}><Download size={16} />Download detailed CSV</button></div></div><div className="panel report-top"><SectionTitle title="Product performance" desc="Top products ranked by sales revenue" /><div className="chart-wrap tall"><ResponsiveContainer width="100%" height="100%"><BarChart data={productPerformance} layout="vertical" margin={{ left: 12, right: 16 }}><CartesianGrid stroke="#272e3a" horizontal={false} /><XAxis type="number" hide /><YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#b8c0cc', fontSize: 11 }} width={135} /><Tooltip formatter={value => money(value)} contentStyle={{ background: '#171d28', border: '1px solid #343d4c', borderRadius: 9 }} /><Bar dataKey="revenue" fill="#a855f7" radius={[0, 5, 5, 0]} barSize={22} /></BarChart></ResponsiveContainer></div></div></>;
}

export default App;

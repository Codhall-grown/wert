import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useApp } from '../Root';
import {
  getAllOrders, updateOrderStatus, getOrderHistory,
  ORDER_STATUSES, statusMeta, paymentMeta,
  type OrderRow, type OrderStatus as RealStatus, type OrderStatusHistoryRow,
} from '../lib/orders';
import {
  LayoutDashboard, ShoppingBag, Users, Palette, TrendingUp, Package,
  Clock, CheckCircle2, Truck, Star, Search, Filter, ChevronRight,
  ArrowUpRight, ArrowDownRight, Eye, MoreHorizontal, Image, LogOut,
  Settings, Bell, BarChart3, Calendar, Download, RefreshCw, X,
  AlertCircle, Zap, DollarSign, ShoppingCart, UserCheck, Hash,
} from 'lucide-react';

/* ── Types ────────────────────────────────────────────────── */
type AdminSection = 'dashboard' | 'orders' | 'clients' | 'designs';
type OrderStatus = 'new' | 'production' | 'shipping' | 'delivered';

interface Order {
  id: string;
  client: string;
  email: string;
  district: string;
  items: number;
  total: number;
  status: OrderStatus;
  date: string;
  design: string;
  material: string;
  color: string;
}

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  district: string;
  orders: number;
  spent: number;
  lastOrder: string;
  status: 'active' | 'new' | 'inactive';
}

interface Design {
  id: string;
  client: string;
  type: string;
  material: string;
  color: string;
  colorHex: string;
  text?: string;
  hasLogo: boolean;
  status: 'pending' | 'approved' | 'rejected';
  date: string;
  qty: number;
}

/* ── Mock Data ────────────────────────────────────────────── */
const ORDERS: Order[] = [
  { id: 'PC-1042', client: 'Carlos Vásquez', email: 'carlos@gmail.com', district: 'Iquitos', items: 5, total: 295, status: 'new', date: '10 Jun 2026', design: 'Deportivo', material: 'Dry Fit', color: 'Azul' },
  { id: 'PC-1041', client: 'María López', email: 'maria@gmail.com', district: 'Punchana', items: 3, total: 189, status: 'new', date: '10 Jun 2026', design: 'Corporativo', material: 'Piqué Premium', color: 'Blanco' },
  { id: 'PC-1040', client: 'Empresa Petroamazonia', email: 'admin@petroamazonia.pe', district: 'San Juan Bautista', items: 20, total: 980, status: 'production', date: '9 Jun 2026', design: 'Corporativo', material: 'Piqué Premium', color: 'Azul marino' },
  { id: 'PC-1039', client: 'Club Deportivo Loreto', email: 'loreto@club.com', district: 'Iquitos', items: 15, total: 705, status: 'production', date: '8 Jun 2026', design: 'Deportivo', material: 'Microfibra', color: 'Verde' },
  { id: 'PC-1038', client: 'Ana Torres', email: 'ana@gmail.com', district: 'Belén', items: 2, total: 124, status: 'shipping', date: '7 Jun 2026', design: 'Casual', material: 'Algodón Peinado', color: 'Negro' },
  { id: 'PC-1037', client: 'Jorge Huanca', email: 'jorge@gmail.com', district: 'Iquitos', items: 4, total: 212, status: 'shipping', date: '6 Jun 2026', design: 'Deportivo', material: 'Dry Fit', color: 'Rojo' },
  { id: 'PC-1036', client: 'Municipalidad Punchana', email: 'muni@punchana.gob.pe', district: 'Punchana', items: 30, total: 1440, status: 'delivered', date: '5 Jun 2026', design: 'Corporativo', material: 'Piqué Premium', color: 'Blanco' },
  { id: 'PC-1035', client: 'Rosa Chávez', email: 'rosa@gmail.com', district: 'Nauta', items: 1, total: 67, status: 'delivered', date: '4 Jun 2026', design: 'Casual', material: 'Jersey', color: 'Gris' },
];

const CLIENTS: Client[] = [
  { id: 'CL-001', name: 'Municipalidad Punchana', email: 'muni@punchana.gob.pe', phone: '965 123 456', district: 'Punchana', orders: 4, spent: 3850, lastOrder: '5 Jun 2026', status: 'active' },
  { id: 'CL-002', name: 'Empresa Petroamazonia', email: 'admin@petroamazonia.pe', phone: '942 800 100', district: 'San Juan Bautista', orders: 3, spent: 2100, lastOrder: '9 Jun 2026', status: 'active' },
  { id: 'CL-003', name: 'Club Deportivo Loreto', email: 'loreto@club.com', phone: '958 441 200', district: 'Iquitos', orders: 5, spent: 1890, lastOrder: '8 Jun 2026', status: 'active' },
  { id: 'CL-004', name: 'Carlos Vásquez', email: 'carlos@gmail.com', phone: '921 555 777', district: 'Iquitos', orders: 2, spent: 480, lastOrder: '10 Jun 2026', status: 'new' },
  { id: 'CL-005', name: 'María López', email: 'maria@gmail.com', phone: '935 662 441', district: 'Punchana', orders: 1, spent: 189, lastOrder: '10 Jun 2026', status: 'new' },
  { id: 'CL-006', name: 'Ana Torres', email: 'ana@gmail.com', phone: '910 234 567', district: 'Belén', orders: 3, spent: 340, lastOrder: '7 Jun 2026', status: 'active' },
  { id: 'CL-007', name: 'Jorge Huanca', email: 'jorge@gmail.com', phone: '944 876 321', district: 'Iquitos', orders: 2, spent: 424, lastOrder: '6 Jun 2026', status: 'active' },
  { id: 'CL-008', name: 'Rosa Chávez', email: 'rosa@gmail.com', phone: '952 111 222', district: 'Nauta', orders: 1, spent: 67, lastOrder: '4 Jun 2026', status: 'inactive' },
];

const DESIGNS: Design[] = [
  { id: 'DS-084', client: 'Carlos Vásquez', type: 'Deportivo', material: 'Dry Fit', color: 'Azul', colorHex: '#2563EB', text: 'LORETO FC', hasLogo: true, status: 'pending', date: '10 Jun 2026', qty: 5 },
  { id: 'DS-083', client: 'María López', type: 'Corporativo', material: 'Piqué Premium', color: 'Blanco', colorHex: '#FFFFFF', text: 'Empresa XYZ', hasLogo: true, status: 'pending', date: '10 Jun 2026', qty: 3 },
  { id: 'DS-082', client: 'Empresa Petroamazonia', type: 'Corporativo', material: 'Piqué Premium', color: 'Azul marino', colorHex: '#1E3A5F', text: 'PETROAMAZONIA', hasLogo: true, status: 'approved', date: '9 Jun 2026', qty: 20 },
  { id: 'DS-081', client: 'Club Deportivo Loreto', type: 'Deportivo', material: 'Microfibra', color: 'Verde', colorHex: '#16A34A', text: 'CDL 2026', hasLogo: true, status: 'approved', date: '8 Jun 2026', qty: 15 },
  { id: 'DS-080', client: 'Ana Torres', type: 'Casual', material: 'Algodón Peinado', color: 'Negro', colorHex: '#111827', text: '', hasLogo: false, status: 'approved', date: '7 Jun 2026', qty: 2 },
  { id: 'DS-079', client: 'Jorge Huanca', type: 'Deportivo', material: 'Dry Fit', color: 'Rojo', colorHex: '#DC2626', text: 'SPEED', hasLogo: false, status: 'approved', date: '6 Jun 2026', qty: 4 },
  { id: 'DS-078', client: 'Rosa Chávez', type: 'Casual', material: 'Jersey', color: 'Gris', colorHex: '#6B7280', text: '', hasLogo: false, status: 'rejected', date: '4 Jun 2026', qty: 1 },
];

const WEEKLY_SALES = [
  { day: 'Lun', amount: 420 },
  { day: 'Mar', amount: 680 },
  { day: 'Mié', amount: 310 },
  { day: 'Jue', amount: 890 },
  { day: 'Vie', amount: 1240 },
  { day: 'Sáb', amount: 970 },
  { day: 'Dom', amount: 540 },
];

const maxSale = Math.max(...WEEKLY_SALES.map(d => d.amount));

/* ── Status configs ───────────────────────────────────────── */
const ORDER_STATUS_CONFIG: Record<OrderStatus, { label: string; color: string; bg: string; dot: string }> = {
  new:        { label: 'Nuevo',       color: '#7C3AED', bg: '#EDE9FE', dot: '#7C3AED' },
  production: { label: 'Producción',  color: '#CA8A04', bg: '#FEF9C3', dot: '#EAB308' },
  shipping:   { label: 'En reparto',  color: '#2563EB', bg: '#DBEAFE', dot: '#3B82F6' },
  delivered:  { label: 'Entregado',   color: '#16A34A', bg: '#DCFCE7', dot: '#22C55E' },
};

const CLIENT_STATUS_CONFIG = {
  active:   { label: 'Activo',   color: '#16A34A', bg: '#DCFCE7' },
  new:      { label: 'Nuevo',    color: '#2563EB', bg: '#DBEAFE' },
  inactive: { label: 'Inactivo', color: '#6B7280', bg: '#F3F4F6' },
};

const DESIGN_STATUS_CONFIG = {
  pending:  { label: 'Pendiente', color: '#CA8A04', bg: '#FEF9C3' },
  approved: { label: 'Aprobado',  color: '#16A34A', bg: '#DCFCE7' },
  rejected: { label: 'Rechazado', color: '#DC2626', bg: '#FEE2E2' },
};

/* ── Mini polo SVG ────────────────────────────────────────── */
function MiniPolo({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 60 70" width={32} height={38} style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id={`mg_${color.replace('#','')}`} cx="50%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.12" />
        </radialGradient>
      </defs>
      <path d="M22 8 L4 16 L8 28 L16 24 L16 64 L44 64 L44 24 L52 28 L56 16 L38 8 C36 4 24 4 22 8Z"
        fill={color} stroke="rgba(0,0,0,0.1)" strokeWidth="0.5" />
      <path d="M22 8 L4 16 L8 28 L16 24 L16 64 L44 64 L44 24 L52 28 L56 16 L38 8 C36 4 24 4 22 8Z"
        fill={`url(#mg_${color.replace('#','')})`} />
      <path d="M22 8 C24 14 36 14 38 8" fill="none" stroke="rgba(0,0,0,0.15)" strokeWidth="1" />
    </svg>
  );
}

/* ── Metric Card ─────────────────────────────────────────── */
function MetricCard({ icon, label, value, sub, trend, trendUp, accent }:
  { icon: React.ReactNode; label: string; value: string; sub: string; trend: string; trendUp: boolean; accent: string }) {
  return (
    <div className="rounded-2xl p-5" style={{ backgroundColor: '#fff', border: '1px solid #E5E7EB' }}>
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: accent + '18' }}>
          <span style={{ color: accent }}>{icon}</span>
        </div>
        <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg`}
          style={{ backgroundColor: trendUp ? '#DCFCE7' : '#FEE2E2', color: trendUp ? '#16A34A' : '#DC2626' }}>
          {trendUp ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
          {trend}
        </span>
      </div>
      <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '1.8rem', color: '#07080D', lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: '0.78rem', color: '#6B7280', marginTop: 4 }}>{label}</div>
      <div style={{ fontSize: '0.72rem', color: '#9CA3AF', marginTop: 2 }}>{sub}</div>
    </div>
  );
}

/* ── Main AdminPage ───────────────────────────────────────── */
export function AdminPage() {
  const { user, signOut } = useApp();
  const nav = useNavigate();
  const [section, setSection] = useState<AdminSection>('dashboard');
  const [orderFilter, setOrderFilter] = useState<RealStatus | 'all'>('all');
  const [clientSearch, setClientSearch] = useState('');
  const [designFilter, setDesignFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);

  // ── Pedidos reales (Fase 4) ──
  const [realOrders, setRealOrders]       = useState<OrderRow[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError]     = useState<string | null>(null);
  const [historyMap, setHistoryMap]       = useState<Record<string, OrderStatusHistoryRow[]>>({});
  const [updatingId, setUpdatingId]       = useState<string | null>(null);

  const loadOrders = async () => {
    setOrdersLoading(true);
    setOrdersError(null);
    try {
      setRealOrders(await getAllOrders());
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : 'No se pudieron cargar los pedidos.');
      setRealOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const toggleOrder = async (id: string) => {
    const willExpand = selectedOrder !== id;
    setSelectedOrder(willExpand ? id : null);
    if (willExpand && !historyMap[id]) {
      try {
        const h = await getOrderHistory(id);
        setHistoryMap((m) => ({ ...m, [id]: h }));
      } catch {
        setHistoryMap((m) => ({ ...m, [id]: [] }));
      }
    }
  };

  const changeStatus = async (order: OrderRow, status: RealStatus) => {
    if (status === order.status) return;
    setUpdatingId(order.id);
    try {
      await updateOrderStatus(order.id, status);
      setRealOrders((list) => list.map((o) => (o.id === order.id ? { ...o, status } : o)));
      const h = await getOrderHistory(order.id);
      setHistoryMap((m) => ({ ...m, [order.id]: h }));
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : 'No se pudo cambiar el estado.');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredRealOrders = orderFilter === 'all' ? realOrders : realOrders.filter((o) => o.status === orderFilter);
  const pendingRealOrders = realOrders.filter((o) => o.status !== 'entregado' && o.status !== 'cancelado').length;

  const filteredClients = CLIENTS.filter(c =>
    clientSearch === '' || c.name.toLowerCase().includes(clientSearch.toLowerCase()) || c.email.toLowerCase().includes(clientSearch.toLowerCase())
  );
  const filteredDesigns = designFilter === 'all' ? DESIGNS : DESIGNS.filter(d => d.status === designFilter);

  const todaySales = 484;
  const monthSales = 9050;

  const navItems: { key: AdminSection; label: string; icon: React.ReactNode; count?: number }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
    { key: 'orders',    label: 'Pedidos',   icon: <ShoppingBag size={16} />, count: pendingRealOrders },
    { key: 'clients',   label: 'Clientes',  icon: <Users size={16} /> },
    { key: 'designs',   label: 'Diseños',   icon: <Palette size={16} />, count: DESIGNS.filter(d => d.status === 'pending').length },
  ];

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#F3F5FB', fontFamily: "'Inter', sans-serif", overflow: 'hidden' }}>

      {/* ── Sidebar ────────────────────────────────────────── */}
      <aside style={{ width: 240, backgroundColor: '#0B0D18', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        {/* Logo */}
        <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="white" strokeWidth="2">
                <path d="M12 2 L20 6 L20 18 L12 22 L4 18 L4 6 Z" />
              </svg>
            </div>
            <div>
              <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '0.95rem', color: '#fff' }}>PoloCraft</div>
              <div style={{ fontSize: '0.65rem', color: '#6B7280', fontWeight: 500 }}>Panel Admin</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ fontSize: '0.6rem', fontWeight: 700, color: '#4B5563', letterSpacing: '0.1em', padding: '8px 10px 4px' }}>PRINCIPAL</div>
          {navItems.map(item => (
            <button
              key={item.key}
              onClick={() => setSection(item.key)}
              style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 8,
                border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left',
                backgroundColor: section === item.key ? 'rgba(37,99,235,0.15)' : 'transparent',
                color: section === item.key ? '#60A5FA' : '#9CA3AF',
                fontSize: '0.82rem', fontWeight: section === item.key ? 600 : 400,
                transition: 'all 0.15s',
              }}
            >
              {item.icon}
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.count !== undefined && item.count > 0 && (
                <span style={{ fontSize: '0.65rem', fontWeight: 700, backgroundColor: '#2563EB', color: '#fff', borderRadius: 20, padding: '1px 7px' }}>
                  {item.count}
                </span>
              )}
            </button>
          ))}

          <div style={{ fontSize: '0.6rem', fontWeight: 700, color: '#4B5563', letterSpacing: '0.1em', padding: '16px 10px 4px' }}>CONFIGURACIÓN</div>
          {[{ label: 'Ajustes', icon: <Settings size={16} /> }, { label: 'Notificaciones', icon: <Bell size={16} /> }].map(item => (
            <button key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 8, border: 'none', cursor: 'pointer', width: '100%', textAlign: 'left', backgroundColor: 'transparent', color: '#6B7280', fontSize: '0.82rem' }}>
              {item.icon}<span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* User */}
        <div style={{ padding: '12px 14px', borderTop: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, color: '#fff', flexShrink: 0 }}>{(user?.name?.charAt(0) || 'A').toUpperCase()}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#E2E5EF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name || 'Admin PoloCraft'}</div>
            <div style={{ fontSize: '0.65rem', color: '#6B7280' }}>{user?.email || 'admin@polocraft.pe'}</div>
          </div>
          <button onClick={async () => { await signOut(); nav('/'); }} title="Cerrar sesión" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', padding: 4 }}>
            <LogOut size={14} />
          </button>
        </div>
      </aside>

      {/* ── Main content ───────────────────────────────────── */}
      <main style={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column' }}>

        {/* Topbar */}
        <div style={{ backgroundColor: '#fff', borderBottom: '1px solid #E5E7EB', padding: '0 28px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div>
            <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1.1rem', color: '#07080D' }}>
              {navItems.find(n => n.key === section)?.label}
            </span>
            <span style={{ fontSize: '0.78rem', color: '#9CA3AF', marginLeft: 10 }}>
              {section === 'dashboard' && 'Resumen del negocio'}
              {section === 'orders' && `${filteredRealOrders.length} pedidos`}
              {section === 'clients' && `${CLIENTS.length} clientes registrados`}
              {section === 'designs' && `${DESIGNS.length} diseños en total`}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: '0.75rem', color: '#9CA3AF' }}>10 Jun 2026</span>
            <button style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 8, border: '1px solid #E5E7EB', backgroundColor: '#fff', fontSize: '0.78rem', fontWeight: 600, color: '#374151', cursor: 'pointer' }}>
              <Download size={13} /> Exportar
            </button>
            <button style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 8, border: 'none', backgroundColor: '#2563EB', fontSize: '0.78rem', fontWeight: 600, color: '#fff', cursor: 'pointer' }}>
              <RefreshCw size={13} /> Actualizar
            </button>
          </div>
        </div>

        {/* ── DASHBOARD ──────────────────────────────────── */}
        {section === 'dashboard' && (
          <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 24 }}>

            {/* Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
              <MetricCard icon={<DollarSign size={18} />} label="Ventas hoy" value={`S/ ${todaySales}`} sub="vs. ayer S/ 392" trend="+23%" trendUp={true} accent="#16A34A" />
              <MetricCard icon={<TrendingUp size={18} />} label="Ventas del mes" value={`S/ ${monthSales.toLocaleString()}`} sub="Meta: S/ 12,000" trend="+14%" trendUp={true} accent="#2563EB" />
              <MetricCard icon={<Clock size={18} />} label="Pedidos pendientes" value={String(pendingRealOrders)} sub="por procesar" trend="" trendUp={false} accent="#CA8A04" />
              <MetricCard icon={<UserCheck size={18} />} label="Clientes activos" value={String(CLIENTS.filter(c => c.status === 'active').length)} sub="2 nuevos esta semana" trend="+2" trendUp={true} accent="#7C3AED" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>

              {/* Bar chart */}
              <div style={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: 20, padding: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
                  <div>
                    <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '1rem', color: '#07080D' }}>Ventas esta semana</div>
                    <div style={{ fontSize: '0.75rem', color: '#9CA3AF', marginTop: 2 }}>4 – 10 Junio 2026</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {['Semana', 'Mes', 'Año'].map((t, i) => (
                      <button key={t} style={{ padding: '5px 12px', borderRadius: 6, border: i === 0 ? 'none' : '1px solid #E5E7EB', backgroundColor: i === 0 ? '#2563EB' : 'transparent', color: i === 0 ? '#fff' : '#6B7280', fontSize: '0.72rem', fontWeight: 600, cursor: 'pointer' }}>{t}</button>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 160 }}>
                  {WEEKLY_SALES.map((d) => (
                    <div key={d.day} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
                      <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#374151' }}>S/{d.amount >= 1000 ? (d.amount/1000).toFixed(1)+'k' : d.amount}</span>
                      <div style={{ width: '100%', borderRadius: '6px 6px 0 0', backgroundColor: d.day === 'Vie' ? '#2563EB' : '#DBEAFE', height: `${(d.amount / maxSale) * 130}px`, transition: 'height 0.3s ease', minHeight: 4 }} />
                      <span style={{ fontSize: '0.68rem', color: '#9CA3AF' }}>{d.day}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent activity */}
              <div style={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: 20, padding: 24 }}>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '0.95rem', color: '#07080D', marginBottom: 16 }}>
                  Actividad reciente
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {[
                    { icon: <ShoppingBag size={13} />, color: '#7C3AED', bg: '#EDE9FE', text: 'Nuevo pedido PC-1042 de Carlos Vásquez', time: 'hace 18 min' },
                    { icon: <Users size={13} />, color: '#2563EB', bg: '#DBEAFE', text: 'Nueva clienta registrada: María López', time: 'hace 32 min' },
                    { icon: <Truck size={13} />, color: '#2563EB', bg: '#DBEAFE', text: 'PC-1038 salió a reparto en Belén', time: 'hace 2 horas' },
                    { icon: <CheckCircle2 size={13} />, color: '#16A34A', bg: '#DCFCE7', text: 'PC-1036 entregado a Municipalidad Punchana', time: 'hace 5 horas' },
                    { icon: <Palette size={13} />, color: '#CA8A04', bg: '#FEF9C3', text: '2 nuevos diseños esperan aprobación', time: 'hace 6 horas' },
                  ].map((a, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                      <div style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: a.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: a.color }}>
                        {a.icon}
                      </div>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: '#374151', lineHeight: 1.4 }}>{a.text}</div>
                        <div style={{ fontSize: '0.65rem', color: '#9CA3AF', marginTop: 2 }}>{a.time}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Top orders */}
            <div style={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: 20, overflow: 'hidden' }}>
              <div style={{ padding: '18px 24px', borderBottom: '1px solid #F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800, fontSize: '0.95rem', color: '#07080D' }}>Pedidos recientes</span>
                <button onClick={() => setSection('orders')} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', fontWeight: 600, color: '#2563EB', background: 'none', border: 'none', cursor: 'pointer' }}>
                  Ver todos <ChevronRight size={13} />
                </button>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F9FAFB' }}>
                    {['ID', 'Cliente', 'Diseño', 'Unidades', 'Total', 'Estado'].map(h => (
                      <th key={h} style={{ padding: '10px 20px', textAlign: 'left', fontSize: '0.68rem', fontWeight: 700, color: '#6B7280', letterSpacing: '0.06em', textTransform: 'uppercase' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ORDERS.slice(0, 5).map((order, i) => {
                    const st = ORDER_STATUS_CONFIG[order.status];
                    return (
                      <tr key={order.id} style={{ borderTop: '1px solid #F3F4F6', backgroundColor: i % 2 === 0 ? '#fff' : '#FAFAFA' }}>
                        <td style={{ padding: '12px 20px', fontSize: '0.78rem', fontWeight: 700, color: '#2563EB' }}>{order.id}</td>
                        <td style={{ padding: '12px 20px' }}>
                          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#111827' }}>{order.client}</div>
                          <div style={{ fontSize: '0.68rem', color: '#9CA3AF' }}>{order.district}</div>
                        </td>
                        <td style={{ padding: '12px 20px' }}>
                          <div style={{ fontSize: '0.75rem', color: '#374151' }}>{order.design}</div>
                          <div style={{ fontSize: '0.68rem', color: '#9CA3AF' }}>{order.material}</div>
                        </td>
                        <td style={{ padding: '12px 20px', fontSize: '0.78rem', color: '#374151', fontWeight: 600 }}>{order.items} uds</td>
                        <td style={{ padding: '12px 20px', fontFamily: "'Outfit', sans-serif", fontSize: '0.85rem', fontWeight: 800, color: '#07080D' }}>S/ {order.total}</td>
                        <td style={{ padding: '12px 20px' }}>
                          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: st.color, backgroundColor: st.bg, padding: '3px 10px', borderRadius: 20 }}>
                            {st.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── ORDERS ─────────────────────────────────────── */}
        {section === 'orders' && (
          <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Filter tabs (estados reales) */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {([['all', 'Todos', realOrders.length] as [string, string, number]]
                .concat(ORDER_STATUSES.map((s) => [s.key, s.label, realOrders.filter((o) => o.status === s.key).length] as [string, string, number])))
                .map(([val, label, count]) => (
                <button
                  key={val}
                  onClick={() => setOrderFilter(val as typeof orderFilter)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 10,
                    border: orderFilter === val ? 'none' : '1px solid #E5E7EB',
                    backgroundColor: orderFilter === val ? '#2563EB' : '#fff',
                    color: orderFilter === val ? '#fff' : '#6B7280',
                    fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer',
                  }}
                >
                  {label}
                  <span style={{ backgroundColor: orderFilter === val ? 'rgba(255,255,255,0.3)' : '#F3F4F6', color: orderFilter === val ? '#fff' : '#6B7280', borderRadius: 20, padding: '1px 7px', fontSize: '0.65rem', fontWeight: 700 }}>{count}</span>
                </button>
              ))}
              <button onClick={loadOrders}
                style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 10, border: '1px solid #E5E7EB', backgroundColor: '#fff', color: '#374151', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer' }}>
                <RefreshCw size={13} /> Actualizar
              </button>
            </div>

            {/* Estados */}
            {ordersLoading && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '60px 0' }}>
                <RefreshCw size={24} className="animate-spin" color="#2563EB" />
                <span style={{ fontSize: '0.85rem', color: '#6B7280' }}>Cargando pedidos…</span>
              </div>
            )}
            {!ordersLoading && ordersError && (
              <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 16, padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                <AlertCircle size={22} color="#DC2626" />
                <span style={{ fontSize: '0.85rem', color: '#991B1B' }}>{ordersError}</span>
                <button onClick={loadOrders} style={{ padding: '8px 16px', borderRadius: 10, backgroundColor: '#DC2626', color: '#fff', border: 'none', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700 }}>Reintentar</button>
              </div>
            )}
            {!ordersLoading && !ordersError && realOrders.length === 0 && (
              <div style={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: 20, padding: '50px 24px', textAlign: 'center' }}>
                <Package size={30} color="#9CA3AF" />
                <p style={{ fontSize: '0.9rem', fontWeight: 600, color: '#111827', marginTop: 10 }}>Aún no hay pedidos</p>
                <p style={{ fontSize: '0.8rem', color: '#9CA3AF', marginTop: 4 }}>Cuando un cliente confirme una compra, aparecerá aquí.</p>
              </div>
            )}

            {/* Orders table */}
            {!ordersLoading && !ordersError && realOrders.length > 0 && (
            <div style={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: 20, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F9FAFB' }}>
                    {['Pedido', 'Cliente', 'Diseño / Material', 'Unidades', 'Total', 'Fecha', 'Estado', ''].map(h => (
                      <th key={h} style={{ padding: '12px 18px', textAlign: 'left', fontSize: '0.65rem', fontWeight: 700, color: '#6B7280', letterSpacing: '0.07em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredRealOrders.map((order) => {
                    const st = statusMeta(order.status);
                    const expanded = selectedOrder === order.id;
                    const items = order.order_items ?? [];
                    const units = items.reduce((s, it) => s + (it.qty || 0), 0);
                    const first = items[0];
                    const fecha = new Date(order.created_at).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
                    const PROGRESS = ['recibido', 'en_produccion', 'listo', 'en_reparto', 'entregado'];
                    const stepIdx = PROGRESS.indexOf(order.status);
                    const history = historyMap[order.id] ?? [];
                    return (
                      <React.Fragment key={order.id}>
                        <tr style={{ borderTop: '1px solid #F3F4F6', cursor: 'pointer' }} onClick={() => toggleOrder(order.id)}>
                          <td style={{ padding: '14px 18px', fontSize: '0.82rem', fontWeight: 700, color: '#2563EB' }}>{order.order_number}</td>
                          <td style={{ padding: '14px 18px' }}>
                            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#111827' }}>{order.customer_name}</div>
                            <div style={{ fontSize: '0.7rem', color: '#9CA3AF' }}>{order.district || '—'}</div>
                          </td>
                          <td style={{ padding: '14px 18px' }}>
                            <div style={{ fontSize: '0.78rem', color: '#374151', fontWeight: 500 }}>{first?.model_name || '—'}</div>
                            <div style={{ fontSize: '0.68rem', color: '#9CA3AF' }}>{first?.material || ''}{first?.color ? ' · ' + first.color : ''}{items.length > 1 ? ' +' + (items.length - 1) : ''}</div>
                          </td>
                          <td style={{ padding: '14px 18px', fontSize: '0.82rem', fontWeight: 600, color: '#374151' }}>{units}</td>
                          <td style={{ padding: '14px 18px', fontFamily: "'Outfit', sans-serif", fontSize: '0.9rem', fontWeight: 800, color: '#07080D' }}>S/ {Number(order.total).toFixed(0)}</td>
                          <td style={{ padding: '14px 18px', fontSize: '0.75rem', color: '#6B7280' }}>{fecha}</td>
                          <td style={{ padding: '14px 18px' }}>
                            <span style={{ fontSize: '0.7rem', fontWeight: 700, color: st.color, backgroundColor: st.bg, padding: '3px 10px', borderRadius: 20, whiteSpace: 'nowrap' }}>{st.label}</span>
                            <div style={{ marginTop: 4 }}>
                              <span style={{ fontSize: '0.64rem', fontWeight: 700, color: paymentMeta(order.payment_status).color, backgroundColor: paymentMeta(order.payment_status).bg, padding: '2px 8px', borderRadius: 20, whiteSpace: 'nowrap' }}>{paymentMeta(order.payment_status).label}</span>
                            </div>
                          </td>
                          <td style={{ padding: '14px 18px' }}>
                            <button style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '5px 10px', borderRadius: 6, border: '1px solid #E5E7EB', backgroundColor: 'transparent', fontSize: '0.72rem', fontWeight: 600, color: '#374151', cursor: 'pointer' }}>
                              {expanded ? <X size={11} /> : <Eye size={11} />}
                              {expanded ? 'Cerrar' : 'Ver'}
                            </button>
                          </td>
                        </tr>
                        {expanded && (
                          <tr>
                            <td colSpan={8} style={{ padding: '0 18px 18px', backgroundColor: '#FAFAFE' }}>
                              <div style={{ borderRadius: 12, border: '1px solid #E5E7EB', backgroundColor: '#fff', padding: 20 }}>
                                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.85rem', color: '#07080D', marginBottom: 16 }}>
                                  Progreso del pedido {order.order_number}
                                </div>

                                {/* Timeline */}
                                {order.status !== 'cancelado' && (
                                  <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
                                    {['Recibido', 'En producción', 'Listo', 'En reparto', 'Entregado'].map((stepLabel, i) => {
                                      const done = i <= stepIdx;
                                      const active = i === stepIdx;
                                      return (
                                        <React.Fragment key={stepLabel}>
                                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, zIndex: 1 }}>
                                            <div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: done ? (order.status === 'entregado' ? '#16A34A' : '#2563EB') : '#E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: active ? '0 0 0 4px rgba(37,99,235,0.15)' : 'none', transition: 'all 0.3s' }}>
                                              {done ? <CheckCircle2 size={14} color="#fff" /> : <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#9CA3AF' }} />}
                                            </div>
                                            <span style={{ fontSize: '0.65rem', fontWeight: done ? 700 : 400, color: done ? '#111827' : '#9CA3AF', whiteSpace: 'nowrap' }}>{stepLabel}</span>
                                          </div>
                                          {i < 4 && (
                                            <div style={{ flex: 1, height: 2, backgroundColor: i < stepIdx ? (order.status === 'entregado' ? '#16A34A' : '#2563EB') : '#E5E7EB', margin: '0 4px', marginBottom: 20 }} />
                                          )}
                                        </React.Fragment>
                                      );
                                    })}
                                  </div>
                                )}
                                {order.status === 'cancelado' && (
                                  <div style={{ padding: '10px 14px', borderRadius: 10, backgroundColor: '#FEE2E2', color: '#991B1B', fontSize: '0.8rem', fontWeight: 600 }}>
                                    Este pedido fue cancelado.
                                  </div>
                                )}

                                {/* Datos + cambio de estado */}
                                <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap', alignItems: 'stretch' }}>
                                  <div style={{ flex: 1, minWidth: 160, padding: '10px 14px', borderRadius: 10, backgroundColor: '#F9FAFB', border: '1px solid #E5E7EB' }}>
                                    <div style={{ fontSize: '0.65rem', color: '#9CA3AF', marginBottom: 2 }}>Cliente</div>
                                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#111827' }}>{order.customer_name}</div>
                                    <div style={{ fontSize: '0.68rem', color: '#6B7280' }}>{order.customer_email || ''} · {order.customer_phone || ''}</div>
                                  </div>
                                  <div style={{ flex: 1, minWidth: 160, padding: '10px 14px', borderRadius: 10, backgroundColor: '#F9FAFB', border: '1px solid #E5E7EB' }}>
                                    <div style={{ fontSize: '0.65rem', color: '#9CA3AF', marginBottom: 2 }}>Entrega</div>
                                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#111827' }}>{order.district || '—'}</div>
                                    <div style={{ fontSize: '0.68rem', color: '#6B7280' }}>{order.address || ''}</div>
                                  </div>
                                  <div style={{ flex: 1, minWidth: 160, padding: '10px 14px', borderRadius: 10, backgroundColor: '#F9FAFB', border: '1px solid #E5E7EB' }}>
                                    <div style={{ fontSize: '0.65rem', color: '#9CA3AF', marginBottom: 2 }}>Pago</div>
                                    <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#111827', textTransform: 'capitalize' }}>{order.payment_method}</div>
                                    <div style={{ marginTop: 3 }}>
                                      <span style={{ fontSize: '0.64rem', fontWeight: 700, color: paymentMeta(order.payment_status).color, backgroundColor: paymentMeta(order.payment_status).bg, padding: '2px 8px', borderRadius: 20 }}>{paymentMeta(order.payment_status).label}</span>
                                    </div>
                                    {order.payment_reference && (
                                      <div style={{ fontSize: '0.64rem', color: '#9CA3AF', marginTop: 3 }}>Ref: {order.payment_reference}</div>
                                    )}
                                    <div style={{ fontSize: '0.68rem', color: '#6B7280', marginTop: 2 }}>Total S/ {Number(order.total).toFixed(0)}</div>
                                  </div>
                                  <div style={{ flex: 1, minWidth: 180, padding: '10px 14px', borderRadius: 10, backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE' }}>
                                    <div style={{ fontSize: '0.65rem', color: '#1D4ED8', marginBottom: 4, fontWeight: 700 }}>Cambiar estado</div>
                                    <select
                                      value={order.status}
                                      disabled={updatingId === order.id}
                                      onChange={(e) => changeStatus(order, e.target.value as RealStatus)}
                                      style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #BFDBFE', backgroundColor: '#fff', fontSize: '0.8rem', fontWeight: 600, color: '#111827', cursor: 'pointer' }}
                                    >
                                      {ORDER_STATUSES.map((s) => (
                                        <option key={s.key} value={s.key}>{s.label}</option>
                                      ))}
                                    </select>
                                    {updatingId === order.id && (
                                      <div style={{ fontSize: '0.66rem', color: '#1D4ED8', marginTop: 4 }}>Actualizando…</div>
                                    )}
                                  </div>
                                </div>

                                {/* Items */}
                                <div style={{ marginTop: 16 }}>
                                  <div style={{ fontSize: '0.65rem', color: '#9CA3AF', fontWeight: 700, letterSpacing: '0.06em', marginBottom: 6 }}>PRODUCTOS</div>
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    {items.map((it) => (
                                      <div key={it.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <div style={{ width: 38, height: 38, borderRadius: 8, backgroundColor: '#F3F4F8', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                                          {it.preview_url ? (
                                            <img src={it.preview_url} alt={it.model_name} style={{ width: 32, height: 'auto', objectFit: 'contain' }} />
                                          ) : (
                                            <MiniPolo color={it.color_hex || '#1E40AF'} />
                                          )}
                                        </div>
                                        <div style={{ flex: 1, fontSize: '0.76rem', color: '#374151' }}>
                                          {it.model_name} · Talla {it.size} · x{it.qty}
                                          {it.custom_text ? ' · "' + it.custom_text + '"' : ''}
                                          {it.custom_design ? ' · personalizado' : ''}
                                        </div>
                                        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#07080D' }}>S/ {Number(it.line_total).toFixed(0)}</div>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {/* Historial */}
                                <div style={{ marginTop: 16 }}>
                                  <div style={{ fontSize: '0.65rem', color: '#9CA3AF', fontWeight: 700, letterSpacing: '0.06em', marginBottom: 6 }}>HISTORIAL DE ESTADOS</div>
                                  {history.length === 0 ? (
                                    <div style={{ fontSize: '0.74rem', color: '#9CA3AF' }}>Sin movimientos registrados.</div>
                                  ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                      {history.map((h) => {
                                        const hm = statusMeta(h.status);
                                        const when = new Date(h.created_at).toLocaleString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
                                        return (
                                          <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: hm.color, flexShrink: 0 }} />
                                            <span style={{ fontSize: '0.76rem', fontWeight: 600, color: '#111827' }}>{hm.label}</span>
                                            <span style={{ fontSize: '0.7rem', color: '#9CA3AF' }}>{h.note || ''}</span>
                                            <span style={{ fontSize: '0.7rem', color: '#9CA3AF', marginLeft: 'auto' }}>{when}</span>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
            )}
          </div>
        )}

        {/* ── CLIENTS ────────────────────────────────────── */}
        {section === 'clients' && (
          <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Search + metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 280px', gap: 16, alignItems: 'stretch' }}>
              <div style={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: 16, padding: '16px 20px' }}>
                <div style={{ fontSize: '0.68rem', color: '#9CA3AF', marginBottom: 4 }}>TOTAL CLIENTES</div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '1.6rem', color: '#07080D' }}>{CLIENTS.length}</div>
              </div>
              <div style={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: 16, padding: '16px 20px' }}>
                <div style={{ fontSize: '0.68rem', color: '#9CA3AF', marginBottom: 4 }}>CLIENTES ACTIVOS</div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '1.6rem', color: '#16A34A' }}>{CLIENTS.filter(c=>c.status==='active').length}</div>
              </div>
              <div style={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: 16, padding: '16px 20px' }}>
                <div style={{ fontSize: '0.68rem', color: '#9CA3AF', marginBottom: 4 }}>VENTAS TOTALES</div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '1.6rem', color: '#07080D' }}>S/ {CLIENTS.reduce((s,c)=>s+c.spent,0).toLocaleString()}</div>
              </div>
              <div style={{ position: 'relative' }}>
                <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF' }} />
                <input
                  type="text"
                  placeholder="Buscar cliente..."
                  value={clientSearch}
                  onChange={e => setClientSearch(e.target.value)}
                  style={{ width: '100%', height: '100%', paddingLeft: 36, paddingRight: 14, borderRadius: 16, border: '1px solid #E5E7EB', backgroundColor: '#fff', fontSize: '0.82rem', color: '#111827', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
            </div>

            {/* Clients table */}
            <div style={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: 20, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#F9FAFB' }}>
                    {['Cliente', 'Contacto', 'Distrito', 'Pedidos', 'Total gastado', 'Último pedido', 'Estado'].map(h => (
                      <th key={h} style={{ padding: '12px 18px', textAlign: 'left', fontSize: '0.65rem', fontWeight: 700, color: '#6B7280', letterSpacing: '0.07em', textTransform: 'uppercase' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredClients.map((client, i) => {
                    const st = CLIENT_STATUS_CONFIG[client.status];
                    return (
                      <tr key={client.id} style={{ borderTop: '1px solid #F3F4F6', backgroundColor: i % 2 === 0 ? '#fff' : '#FAFAFA' }}>
                        <td style={{ padding: '14px 18px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 34, height: 34, borderRadius: '50%', backgroundColor: '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, color: '#2563EB', flexShrink: 0 }}>
                              {client.name.charAt(0)}
                            </div>
                            <div>
                              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#111827' }}>{client.name}</div>
                              <div style={{ fontSize: '0.68rem', color: '#9CA3AF' }}>{client.id}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '14px 18px' }}>
                          <div style={{ fontSize: '0.75rem', color: '#374151' }}>{client.email}</div>
                          <div style={{ fontSize: '0.68rem', color: '#9CA3AF' }}>{client.phone}</div>
                        </td>
                        <td style={{ padding: '14px 18px', fontSize: '0.78rem', color: '#374151' }}>{client.district}</td>
                        <td style={{ padding: '14px 18px', fontSize: '0.85rem', fontWeight: 700, color: '#07080D' }}>{client.orders}</td>
                        <td style={{ padding: '14px 18px', fontFamily: "'Outfit', sans-serif", fontSize: '0.9rem', fontWeight: 800, color: '#07080D' }}>S/ {client.spent.toLocaleString()}</td>
                        <td style={{ padding: '14px 18px', fontSize: '0.75rem', color: '#6B7280' }}>{client.lastOrder}</td>
                        <td style={{ padding: '14px 18px' }}>
                          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: st.color, backgroundColor: st.bg, padding: '3px 10px', borderRadius: 20 }}>
                            {st.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── DESIGNS ────────────────────────────────────── */}
        {section === 'designs' && (
          <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Stats row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
              {[
                { label: 'Total diseños', value: DESIGNS.length, color: '#07080D' },
                { label: 'Pendientes', value: DESIGNS.filter(d=>d.status==='pending').length, color: '#CA8A04' },
                { label: 'Aprobados', value: DESIGNS.filter(d=>d.status==='approved').length, color: '#16A34A' },
                { label: 'Con logo cargado', value: DESIGNS.filter(d=>d.hasLogo).length, color: '#7C3AED' },
              ].map(item => (
                <div key={item.label} style={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: 16, padding: '16px 20px' }}>
                  <div style={{ fontSize: '0.68rem', color: '#9CA3AF', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{item.label}</div>
                  <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 900, fontSize: '1.8rem', color: item.color }}>{item.value}</div>
                </div>
              ))}
            </div>

            {/* Filter */}
            <div style={{ display: 'flex', gap: 6 }}>
              {(['all', 'pending', 'approved', 'rejected'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setDesignFilter(f)}
                  style={{ padding: '7px 14px', borderRadius: 8, border: designFilter === f ? 'none' : '1px solid #E5E7EB', backgroundColor: designFilter === f ? '#2563EB' : '#fff', color: designFilter === f ? '#fff' : '#6B7280', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}
                >
                  {f === 'all' ? 'Todos' : f === 'pending' ? 'Pendientes' : f === 'approved' ? 'Aprobados' : 'Rechazados'}
                </button>
              ))}
            </div>

            {/* Designs grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
              {filteredDesigns.map(design => {
                const st = DESIGN_STATUS_CONFIG[design.status];
                return (
                  <div key={design.id} style={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: 20, overflow: 'hidden' }}>
                    {/* Preview */}
                    <div style={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', background: design.colorHex === '#FFFFFF' ? '#F1F4FB' : `linear-gradient(135deg, ${design.colorHex}22 0%, ${design.colorHex}08 100%)`, position: 'relative' }}>
                      <MiniPolo color={design.colorHex} />
                      {design.text && (
                        <div style={{ position: 'absolute', bottom: 12, fontSize: '0.65rem', fontWeight: 700, color: design.colorHex === '#FFFFFF' ? '#374151' : '#fff', backgroundColor: 'rgba(0,0,0,0.18)', padding: '2px 8px', borderRadius: 20 }}>
                          "{design.text}"
                        </div>
                      )}
                      {design.hasLogo && (
                        <div style={{ position: 'absolute', top: 10, right: 10, width: 22, height: 22, borderRadius: 6, backgroundColor: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.12)' }}>
                          <Image size={11} color="#6B7280" />
                        </div>
                      )}
                    </div>
                    {/* Info */}
                    <div style={{ padding: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: '0.85rem', color: '#07080D' }}>{design.id}</span>
                        <span style={{ fontSize: '0.68rem', fontWeight: 700, color: st.color, backgroundColor: st.bg, padding: '2px 8px', borderRadius: 20 }}>{st.label}</span>
                      </div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#374151', marginBottom: 2 }}>{design.client}</div>
                      <div style={{ fontSize: '0.68rem', color: '#9CA3AF', marginBottom: 10 }}>{design.type} · {design.material} · {design.qty} uds</div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        {design.status === 'pending' && (
                          <>
                            <button style={{ flex: 1, padding: '6px 10px', borderRadius: 8, backgroundColor: '#DCFCE7', border: 'none', fontSize: '0.72rem', fontWeight: 700, color: '#16A34A', cursor: 'pointer' }}>
                              Aprobar
                            </button>
                            <button style={{ flex: 1, padding: '6px 10px', borderRadius: 8, backgroundColor: '#FEE2E2', border: 'none', fontSize: '0.72rem', fontWeight: 700, color: '#DC2626', cursor: 'pointer' }}>
                              Rechazar
                            </button>
                          </>
                        )}
                        {design.status !== 'pending' && (
                          <button style={{ flex: 1, padding: '6px 10px', borderRadius: 8, backgroundColor: '#F3F4F6', border: 'none', fontSize: '0.72rem', fontWeight: 600, color: '#374151', cursor: 'pointer' }}>
                            Ver detalles
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

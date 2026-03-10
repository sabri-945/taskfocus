import { useState, useEffect, useRef, useCallback } from "react";

// ============================================================
// DESIGN SYSTEM & CONSTANTS
// ============================================================
const COLORS = {
  primary: "#4F46E5",
  primaryLight: "#EEF2FF",
  primaryDark: "#3730A3",
  success: "#10B981",
  successLight: "#D1FAE5",
  danger: "#EF4444",
  dangerLight: "#FEE2E2",
  warning: "#F59E0B",
  warningLight: "#FEF3C7",
  orange: "#F97316",
  orangeLight: "#FFF7ED",
  gray: "#6B7280",
  grayLight: "#F3F4F6",
  border: "#E5E7EB",
  text: "#111827",
  textMuted: "#6B7280",
  bg: "#F9FAFB",
  white: "#FFFFFF",
};

const STATUS_CONFIG = {
  todo: { label: "À faire", color: "#6B7280", bg: "#F3F4F6", icon: "○" },
  in_progress: { label: "En cours", color: "#3B82F6", bg: "#DBEAFE", icon: "◑" },
  done: { label: "Terminé", color: "#10B981", bg: "#D1FAE5", icon: "●" },
};

const PRIORITY_CONFIG = {
  low: { label: "Basse", color: "#6B7280", bg: "#F3F4F6", dot: "#9CA3AF" },
  medium: { label: "Moyenne", color: "#3B82F6", bg: "#DBEAFE", dot: "#3B82F6" },
  high: { label: "Haute", color: "#F97316", bg: "#FFF7ED", dot: "#F97316" },
  urgent: { label: "Urgente", color: "#EF4444", bg: "#FEE2E2", dot: "#EF4444" },
};

const PROJECT_COLORS = ["#4F46E5","#10B981","#F59E0B","#EF4444","#8B5CF6","#EC4899","#0EA5E9","#14B8A6"];

// ============================================================
// DEMO DATA
// ============================================================
const TODAY = new Date();
const daysAgo = (n) => { const d = new Date(TODAY); d.setDate(d.getDate() - n); return d.toISOString().split("T")[0]; };
const daysFromNow = (n) => { const d = new Date(TODAY); d.setDate(d.getDate() + n); return d.toISOString().split("T")[0]; };

const DEMO_USERS = [
  { id: "u1", name: "Sophie Martin", email: "sophie@taskflow.io", initials: "SM", color: "#4F46E5" },
  { id: "u2", name: "Julien Dupont", email: "julien@taskflow.io", initials: "JD", color: "#10B981" },
  { id: "u3", name: "Léa Bernard", email: "lea@taskflow.io", initials: "LB", color: "#F59E0B" },
  { id: "u4", name: "Thomas Petit", email: "thomas@taskflow.io", initials: "TP", color: "#EF4444" },
];

const DEMO_PROJECTS = [
  { id: "p1", name: "Refonte Site Web", description: "Redesign complet du site corporate avec nouvelle identité visuelle", color: "#4F46E5", owner_id: "u1", is_archived: false, members: ["u1","u2","u3"], created_at: daysAgo(30) },
  { id: "p2", name: "App Mobile v2", description: "Développement de la version 2 de l'application mobile iOS/Android", color: "#10B981", owner_id: "u2", is_archived: false, members: ["u1","u2","u4"], created_at: daysAgo(20) },
  { id: "p3", name: "Campagne Marketing Q1", description: "Planification et exécution des actions marketing du premier trimestre", color: "#F59E0B", owner_id: "u3", is_archived: false, members: ["u1","u3"], created_at: daysAgo(15) },
  { id: "p4", name: "Infra Cloud", description: "Migration vers AWS et mise en place CI/CD", color: "#8B5CF6", owner_id: "u4", is_archived: true, members: ["u2","u4"], created_at: daysAgo(60) },
];

const DEMO_TASKS = [
  // Project 1 - Site Web
  { id: "t1", project_id: "p1", title: "Audit UX de l'existant", description: "Analyser les parcours utilisateurs actuels et identifier les points de friction", status: "done", priority: "high", assigned_to: "u1", due_date: daysAgo(5), created_by: "u1", created_at: daysAgo(25) },
  { id: "t2", project_id: "p1", title: "Moodboard & Direction artistique", description: "Créer un moodboard représentant la nouvelle identité et les inspirations visuelles", status: "done", priority: "high", assigned_to: "u3", due_date: daysAgo(3), created_by: "u1", created_at: daysAgo(22) },
  { id: "t3", project_id: "p1", title: "Design System Figma", description: "Créer un design system complet : couleurs, typographies, composants réutilisables", status: "in_progress", priority: "urgent", assigned_to: "u3", due_date: daysAgo(1), created_by: "u1", created_at: daysAgo(18) },
  { id: "t4", project_id: "p1", title: "Wireframes pages principales", description: "Page d'accueil, À propos, Services, Contact", status: "in_progress", priority: "high", assigned_to: "u1", due_date: daysFromNow(2), created_by: "u1", created_at: daysAgo(14) },
  { id: "t5", project_id: "p1", title: "Intégration HTML/CSS", description: "Intégration des maquettes validées en HTML/CSS responsive", status: "todo", priority: "medium", assigned_to: "u2", due_date: daysFromNow(7), created_by: "u1", created_at: daysAgo(10) },
  { id: "t6", project_id: "p1", title: "SEO on-page", description: "Optimisation des balises meta, structure sémantique et performance Core Web Vitals", status: "todo", priority: "medium", assigned_to: "u2", due_date: daysFromNow(10), created_by: "u1", created_at: daysAgo(8) },
  { id: "t7", project_id: "p1", title: "Tests cross-browser", description: "Valider le rendu sur Chrome, Firefox, Safari, Edge et mobile", status: "todo", priority: "low", assigned_to: null, due_date: daysFromNow(14), created_by: "u1", created_at: daysAgo(5) },
  { id: "t8", project_id: "p1", title: "Rédaction du contenu", description: "Rédiger les textes pour toutes les pages avec focus sur le storytelling", status: "in_progress", priority: "urgent", assigned_to: "u3", due_date: daysAgo(2), created_by: "u1", created_at: daysAgo(12) },
  // Project 2 - App Mobile
  { id: "t9", project_id: "p2", title: "Spécifications fonctionnelles v2", description: "Documenter toutes les nouvelles fonctionnalités de la version 2", status: "done", priority: "urgent", assigned_to: "u2", due_date: daysAgo(10), created_by: "u2", created_at: daysAgo(20) },
  { id: "t10", project_id: "p2", title: "Architecture back-end API", description: "Concevoir l'architecture REST API avec documentation Swagger", status: "in_progress", priority: "high", assigned_to: "u4", due_date: daysAgo(1), created_by: "u2", created_at: daysAgo(15) },
  { id: "t11", project_id: "p2", title: "Maquettes UI mobile", description: "Design des écrans principaux sur Figma — onboarding, dashboard, profil", status: "in_progress", priority: "high", assigned_to: "u1", due_date: daysFromNow(3), created_by: "u2", created_at: daysAgo(12) },
  { id: "t12", project_id: "p2", title: "Setup React Native + Expo", description: "Initialiser le projet, configurer ESLint, Prettier, navigation", status: "todo", priority: "medium", assigned_to: "u4", due_date: daysFromNow(5), created_by: "u2", created_at: daysAgo(8) },
  { id: "t13", project_id: "p2", title: "Push notifications", description: "Intégrer Firebase pour les notifications push iOS et Android", status: "todo", priority: "medium", assigned_to: null, due_date: daysFromNow(12), created_by: "u2", created_at: daysAgo(6) },
  // Project 3 - Marketing
  { id: "t14", project_id: "p3", title: "Plan de contenu Q1", description: "Calendrier éditorial pour les réseaux sociaux, blog et newsletters", status: "in_progress", priority: "high", assigned_to: "u3", due_date: daysAgo(3), created_by: "u3", created_at: daysAgo(15) },
  { id: "t15", project_id: "p3", title: "Campagne LinkedIn Ads", description: "Créer et lancer une campagne ciblée sur LinkedIn pour la génération de leads B2B", status: "todo", priority: "urgent", assigned_to: "u1", due_date: daysFromNow(1), created_by: "u3", created_at: daysAgo(10) },
  { id: "t16", project_id: "p3", title: "Analyse des KPIs 2024", description: "Rapport complet des performances marketing de l'année passée", status: "done", priority: "medium", assigned_to: "u3", due_date: daysAgo(7), created_by: "u3", created_at: daysAgo(14) },
];

const DEMO_COMMENTS = {
  t3: [
    { id: "c1", user_id: "u1", content: "On a besoin de ça avant la fin de semaine pour débloquer l'équipe dev.", created_at: daysAgo(2) + "T09:30:00" },
    { id: "c2", user_id: "u3", content: "Je suis sur les tokens de couleur, reste les composants de formulaire et la navigation.", created_at: daysAgo(1) + "T14:15:00" },
    { id: "c3", user_id: "u2", content: "Super, tenez-moi au courant dès que c'est prêt pour review.", created_at: daysAgo(1) + "T16:45:00" },
  ],
  t10: [
    { id: "c4", user_id: "u2", content: "L'authentification JWT est OK, en cours sur les endpoints tâches.", created_at: daysAgo(1) + "T10:00:00" },
  ],
};

const DEMO_SUBTASKS = {
  t3: [
    { id: "s1", title: "Tokens de couleur", is_completed: true },
    { id: "s2", title: "Typographie & scale", is_completed: true },
    { id: "s3", title: "Composants boutons", is_completed: true },
    { id: "s4", title: "Composants formulaires", is_completed: false },
    { id: "s5", title: "Composants navigation", is_completed: false },
  ],
  t9: [
    { id: "s6", title: "Authentification & sécurité", is_completed: true },
    { id: "s7", title: "Gestion des profils", is_completed: true },
    { id: "s8", title: "Module notifications", is_completed: true },
  ],
  t11: [
    { id: "s9", title: "Écrans onboarding", is_completed: true },
    { id: "s10", title: "Dashboard principal", is_completed: false },
    { id: "s11", title: "Page profil", is_completed: false },
  ],
};

// ============================================================
// UTILITIES
// ============================================================
const formatDate = (dateStr) => {
  if (!dateStr) return null;
  const date = new Date(dateStr + (dateStr.length === 10 ? "T12:00:00" : ""));
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  const diff = Math.round((date - now) / (1000 * 60 * 60 * 24));
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return "Demain";
  if (diff === -1) return "Hier";
  if (diff < 0) return `${Math.abs(diff)}j de retard`;
  if (diff <= 7) return `Dans ${diff}j`;
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
};

const isOverdue = (dateStr, status) => {
  if (!dateStr || status === "done") return false;
  const date = new Date(dateStr + "T23:59:59");
  return date < new Date();
};

const generateId = () => Math.random().toString(36).substr(2, 9);

// ============================================================
// CSS INJECTION
// ============================================================
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=DM+Mono:wght@400;500&display=swap');
  
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  
  body { font-family: 'DM Sans', -apple-system, sans-serif; background: #F9FAFB; color: #111827; }
  
  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #D1D5DB; border-radius: 99px; }
  ::-webkit-scrollbar-thumb:hover { background: #9CA3AF; }
  
  .tf-btn {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 8px 14px; border-radius: 8px; border: none; cursor: pointer;
    font-family: inherit; font-size: 13.5px; font-weight: 500;
    transition: all 0.15s ease; white-space: nowrap; outline: none;
  }
  .tf-btn-primary { background: #4F46E5; color: white; }
  .tf-btn-primary:hover { background: #4338CA; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(79,70,229,0.35); }
  .tf-btn-secondary { background: #F3F4F6; color: #374151; }
  .tf-btn-secondary:hover { background: #E5E7EB; }
  .tf-btn-ghost { background: transparent; color: #6B7280; }
  .tf-btn-ghost:hover { background: #F3F4F6; color: #374151; }
  .tf-btn-danger { background: #FEE2E2; color: #DC2626; }
  .tf-btn-danger:hover { background: #FECACA; }
  .tf-btn-sm { padding: 5px 10px; font-size: 12px; border-radius: 6px; }
  .tf-btn-icon { padding: 7px; border-radius: 7px; }
  
  .tf-input {
    width: 100%; padding: 9px 12px; border: 1.5px solid #E5E7EB;
    border-radius: 8px; font-family: inherit; font-size: 14px; color: #111827;
    background: white; transition: border-color 0.15s, box-shadow 0.15s; outline: none;
  }
  .tf-input:focus { border-color: #4F46E5; box-shadow: 0 0 0 3px rgba(79,70,229,0.1); }
  .tf-input::placeholder { color: #9CA3AF; }
  .tf-textarea { resize: vertical; min-height: 80px; }
  
  .tf-select {
    appearance: none; -webkit-appearance: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%236B7280' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 10px center;
    padding-right: 30px;
  }
  
  .tf-badge {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 3px 8px; border-radius: 5px;
    font-size: 11.5px; font-weight: 600; white-space: nowrap;
  }
  
  .tf-card {
    background: white; border-radius: 12px;
    border: 1px solid #E5E7EB;
    box-shadow: 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
    transition: box-shadow 0.2s, transform 0.2s;
  }
  .tf-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
  
  .tf-modal-backdrop {
    position: fixed; inset: 0; background: rgba(0,0,0,0.45);
    backdrop-filter: blur(2px); z-index: 1000;
    display: flex; align-items: center; justify-content: center;
    animation: fadeIn 0.15s ease;
  }
  .tf-modal {
    background: white; border-radius: 14px;
    box-shadow: 0 20px 60px rgba(0,0,0,0.18);
    animation: slideUp 0.2s ease;
    max-height: 90vh; overflow-y: auto;
  }
  
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes slideUp { from { opacity: 0; transform: translateY(16px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
  @keyframes slideInRight { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
  @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }
  
  .tf-toast {
    position: fixed; bottom: 24px; right: 24px; z-index: 9999;
    display: flex; flex-direction: column; gap: 8px;
  }
  .tf-toast-item {
    padding: 12px 16px; border-radius: 10px; font-size: 13.5px; font-weight: 500;
    box-shadow: 0 4px 16px rgba(0,0,0,0.12); animation: slideInRight 0.25s ease;
    display: flex; align-items: center; gap: 10px; min-width: 280px;
  }
  .toast-success { background: #D1FAE5; color: #065F46; border: 1px solid #A7F3D0; }
  .toast-error { background: #FEE2E2; color: #991B1B; border: 1px solid #FECACA; }
  .toast-info { background: #DBEAFE; color: #1E40AF; border: 1px solid #BFDBFE; }
  
  .tf-sidebar-item {
    display: flex; align-items: center; gap: 10px;
    padding: 8px 12px; border-radius: 8px;
    font-size: 13.5px; font-weight: 500; color: #4B5563;
    cursor: pointer; transition: all 0.15s; user-select: none;
  }
  .tf-sidebar-item:hover { background: #F3F4F6; color: #111827; }
  .tf-sidebar-item.active { background: #EEF2FF; color: #4F46E5; }
  
  .tf-kanban-card {
    background: white; border-radius: 10px;
    border: 1px solid #E5E7EB; padding: 12px 14px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    cursor: grab; transition: all 0.2s; margin-bottom: 8px;
    user-select: none;
  }
  .tf-kanban-card:hover { box-shadow: 0 4px 12px rgba(0,0,0,0.1); transform: translateY(-1px); }
  .tf-kanban-card.dragging { opacity: 0.5; transform: rotate(2deg); cursor: grabbing; }
  .tf-kanban-card.overdue-card { border-left: 3px solid #EF4444; }
  
  .tf-kanban-col {
    flex: 1; min-width: 280px; background: #F9FAFB;
    border-radius: 12px; padding: 14px;
    border: 2px solid transparent; transition: border-color 0.15s;
  }
  .tf-kanban-col.drag-over { border-color: #4F46E5; background: #EEF2FF; }
  
  .tf-avatar {
    width: 28px; height: 28px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 11px; font-weight: 700; color: white; flex-shrink: 0;
  }
  .tf-avatar-lg { width: 36px; height: 36px; font-size: 13px; }
  .tf-avatar-xl { width: 48px; height: 48px; font-size: 16px; }
  
  .tf-progress-bar {
    height: 6px; background: #E5E7EB; border-radius: 99px; overflow: hidden;
  }
  .tf-progress-fill {
    height: 100%; border-radius: 99px;
    transition: width 0.5s ease;
  }
  
  .tf-tab {
    padding: 7px 14px; border-radius: 7px; font-size: 13.5px; font-weight: 500;
    cursor: pointer; transition: all 0.15s; color: #6B7280; background: transparent; border: none;
    font-family: inherit;
  }
  .tf-tab:hover { background: #F3F4F6; color: #374151; }
  .tf-tab.active { background: #4F46E5; color: white; }
  
  .tf-task-row {
    display: grid; align-items: center;
    padding: 11px 16px; border-bottom: 1px solid #F3F4F6;
    cursor: pointer; transition: background 0.1s; gap: 12px;
  }
  .tf-task-row:hover { background: #F9FAFB; }
  .tf-task-row.overdue-row { background: #FFF5F5; }
  .tf-task-row.overdue-row:hover { background: #FEE2E2; }
  
  .tf-label { font-size: 12px; font-weight: 600; color: #6B7280; text-transform: uppercase; letter-spacing: 0.05em; }
  
  .drag-placeholder {
    background: #EEF2FF; border: 2px dashed #A5B4FC;
    border-radius: 10px; height: 80px; margin-bottom: 8px;
    display: flex; align-items: center; justify-content: center;
    color: #818CF8; font-size: 12px; font-weight: 500;
  }

  .tf-search-result {
    padding: 10px 14px; cursor: pointer; border-radius: 8px;
    transition: background 0.1s;
  }
  .tf-search-result:hover { background: #F3F4F6; }

  .tf-overdue-badge {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 2px 7px; border-radius: 5px; font-size: 11px; font-weight: 600;
    background: #FEE2E2; color: #EF4444;
  }

  @media (max-width: 768px) {
    .sidebar-mobile-hidden { display: none; }
    .main-full { margin-left: 0 !important; }
  }
`;

// ============================================================
// TOAST COMPONENT
// ============================================================
const ToastItem = ({ toast }) => (
  <div className={`tf-toast-item toast-${toast.type}`}>
    <span>{toast.type === "success" ? "✓" : toast.type === "error" ? "✕" : "ℹ"}</span>
    <span>{toast.message}</span>
  </div>
);

// ============================================================
// BADGE COMPONENTS
// ============================================================
const StatusBadge = ({ status, size = "sm" }) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.todo;
  return (
    <span className="tf-badge" style={{ background: cfg.bg, color: cfg.color }}>
      <span>{cfg.icon}</span>
      {cfg.label}
    </span>
  );
};

const PriorityBadge = ({ priority }) => {
  const cfg = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.medium;
  return (
    <span className="tf-badge" style={{ background: cfg.bg, color: cfg.color }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: cfg.dot, display: "inline-block" }} />
      {cfg.label}
    </span>
  );
};

// ============================================================
// AVATAR
// ============================================================
const Avatar = ({ user, size = "" }) => {
  if (!user) return (
    <div className={`tf-avatar${size ? " tf-avatar-" + size : ""}`} style={{ background: "#E5E7EB", color: "#6B7280", fontSize: 11 }}>—</div>
  );
  return (
    <div className={`tf-avatar${size ? " tf-avatar-" + size : ""}`} style={{ background: user.color || "#4F46E5" }}>
      {user.initials || user.name?.split(" ").map(n => n[0]).join("").slice(0,2).toUpperCase()}
    </div>
  );
};

// ============================================================
// MODAL WRAPPER
// ============================================================
const Modal = ({ children, onClose, width = 560 }) => (
  <div className="tf-modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
    <div className="tf-modal" style={{ width: Math.min(width, window.innerWidth - 32) }}>
      {children}
    </div>
  </div>
);

// ============================================================
// AUTH PAGES
// ============================================================
const AuthPage = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("sophie@taskflow.io");
  const [password, setPassword] = useState("demo1234");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Veuillez remplir tous les champs."); return; }
    if (password.length < 6) { setError("Le mot de passe doit contenir au moins 6 caractères."); return; }
    setLoading(true);
    setTimeout(() => {
      const user = DEMO_USERS.find(u => u.email === email) || { id: "u1", name: name || email.split("@")[0], email, initials: (name || email)[0].toUpperCase() + (name || email)[1]?.toUpperCase(), color: "#4F46E5" };
      setLoading(false);
      onLogin(user);
    }, 800);
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #EEF2FF 0%, #F0FDF4 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <style>{CSS}</style>
      <div style={{ width: "100%", maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ width: 42, height: 42, background: "linear-gradient(135deg, #4F46E5, #818CF8)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(79,70,229,0.35)" }}>
              <span style={{ fontSize: 20 }}>⚡</span>
            </div>
            <span style={{ fontSize: 24, fontWeight: 700, color: "#111827", letterSpacing: "-0.5px" }}>TaskFlow</span>
          </div>
          <p style={{ color: "#6B7280", fontSize: 14 }}>Collaborez, organisez, livrez.</p>
        </div>

        <div className="tf-card" style={{ padding: 32 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>
            {isLogin ? "Bon retour 👋" : "Créer un compte"}
          </h2>
          <p style={{ color: "#6B7280", fontSize: 13.5, marginBottom: 24 }}>
            {isLogin ? "Connectez-vous à votre espace TaskFlow" : "Rejoignez TaskFlow dès maintenant"}
          </p>

          {error && <div style={{ background: "#FEE2E2", color: "#DC2626", padding: "10px 12px", borderRadius: 8, fontSize: 13, marginBottom: 16, border: "1px solid #FECACA" }}>{error}</div>}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {!isLogin && (
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#374151" }}>Nom complet</label>
                <input className="tf-input" placeholder="Sophie Martin" value={name} onChange={e => setName(e.target.value)} />
              </div>
            )}
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#374151" }}>Email</label>
              <input className="tf-input" type="email" placeholder="vous@exemple.com" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "#374151" }}>Mot de passe</label>
              <input className="tf-input" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
            </div>
            <button className="tf-btn tf-btn-primary" type="submit" style={{ width: "100%", justifyContent: "center", padding: "11px 14px", fontSize: 14, marginTop: 4 }} disabled={loading}>
              {loading ? "Chargement..." : isLogin ? "Se connecter" : "Créer mon compte"}
            </button>
          </form>

          <div style={{ marginTop: 20, textAlign: "center", fontSize: 13, color: "#6B7280" }}>
            {isLogin ? "Pas encore de compte ?" : "Déjà un compte ?"}{" "}
            <span onClick={() => setIsLogin(!isLogin)} style={{ color: "#4F46E5", cursor: "pointer", fontWeight: 600 }}>
              {isLogin ? "S'inscrire" : "Se connecter"}
            </span>
          </div>

          <div style={{ marginTop: 20, padding: "12px 14px", background: "#F9FAFB", borderRadius: 8, border: "1px solid #E5E7EB" }}>
            <p style={{ fontSize: 12, color: "#6B7280", fontWeight: 500, marginBottom: 6 }}>💡 Compte démo :</p>
            <p style={{ fontSize: 12, color: "#374151", fontFamily: "DM Mono, monospace" }}>sophie@taskflow.io / demo1234</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================
// TASK DETAIL MODAL
// ============================================================
const TaskDetailModal = ({ task, projects, users, onClose, onUpdate, onDelete, comments, subtasks, addComment, toggleSubtask, addSubtask }) => {
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ ...task });
  const [comment, setComment] = useState("");
  const [newSubtask, setNewSubtask] = useState("");
  const [showSubtaskInput, setShowSubtaskInput] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  
  const project = projects.find(p => p.id === task.project_id);
  const assignedUser = users.find(u => u.id === task.assigned_to);
  const taskComments = comments[task.id] || [];
  const taskSubtasks = subtasks[task.id] || [];
  const completedSubs = taskSubtasks.filter(s => s.is_completed).length;
  const overdue = isOverdue(task.due_date, task.status);

  const handleSave = () => {
    onUpdate(form);
    setEditMode(false);
  };

  const handleComment = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    addComment(task.id, comment);
    setComment("");
  };

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    addSubtask(task.id, newSubtask);
    setNewSubtask("");
    setShowSubtaskInput(false);
  };

  return (
    <Modal onClose={onClose} width={640}>
      <div style={{ padding: "24px 28px" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20, gap: 12 }}>
          <div style={{ flex: 1 }}>
            {editMode ? (
              <input className="tf-input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }} />
            ) : (
              <h2 style={{ fontSize: 18, fontWeight: 700, color: "#111827", lineHeight: 1.3, marginBottom: 8 }}>{task.title}</h2>
            )}
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
              {project && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, color: "#6B7280", background: "#F3F4F6", padding: "3px 8px", borderRadius: 5 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: project.color, display: "inline-block" }} />
                  {project.name}
                </span>
              )}
              {overdue && <span className="tf-overdue-badge">⚠ En retard</span>}
            </div>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {!editMode && <button className="tf-btn tf-btn-sm tf-btn-secondary" onClick={() => setEditMode(true)}>✏ Modifier</button>}
            {editMode && <button className="tf-btn tf-btn-sm tf-btn-primary" onClick={handleSave}>Sauvegarder</button>}
            {editMode && <button className="tf-btn tf-btn-sm tf-btn-secondary" onClick={() => { setForm({...task}); setEditMode(false); }}>Annuler</button>}
            <button className="tf-btn tf-btn-ghost tf-btn-icon" onClick={onClose} style={{ fontSize: 16 }}>✕</button>
          </div>
        </div>

        {/* Two columns */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 220px", gap: 24 }}>
          <div>
            {/* Description */}
            <div style={{ marginBottom: 20 }}>
              <p className="tf-label" style={{ marginBottom: 8 }}>Description</p>
              {editMode ? (
                <textarea className="tf-input tf-textarea" value={form.description || ""} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Ajouter une description..." />
              ) : (
                <p style={{ fontSize: 13.5, color: task.description ? "#374151" : "#9CA3AF", lineHeight: 1.6 }}>
                  {task.description || "Aucune description"}
                </p>
              )}
            </div>

            {/* Subtasks */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <p className="tf-label">Sous-tâches {taskSubtasks.length > 0 && <span style={{ color: "#6B7280", textTransform: "none", fontSize: 12, fontWeight: 400 }}>({completedSubs}/{taskSubtasks.length})</span>}</p>
                <button className="tf-btn tf-btn-ghost tf-btn-sm" onClick={() => setShowSubtaskInput(!showSubtaskInput)}>+ Ajouter</button>
              </div>
              {taskSubtasks.length > 0 && (
                <div style={{ marginBottom: 10 }}>
                  <div className="tf-progress-bar" style={{ marginBottom: 8 }}>
                    <div className="tf-progress-fill" style={{ width: `${(completedSubs / taskSubtasks.length) * 100}%`, background: "#10B981" }} />
                  </div>
                </div>
              )}
              {taskSubtasks.map(sub => (
                <div key={sub.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 10px", borderRadius: 7, background: "#F9FAFB", marginBottom: 5, cursor: "pointer" }} onClick={() => toggleSubtask(task.id, sub.id)}>
                  <div style={{ width: 16, height: 16, borderRadius: 4, border: sub.is_completed ? "none" : "2px solid #D1D5DB", background: sub.is_completed ? "#10B981" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {sub.is_completed && <span style={{ color: "white", fontSize: 10 }}>✓</span>}
                  </div>
                  <span style={{ fontSize: 13, color: sub.is_completed ? "#9CA3AF" : "#374151", textDecoration: sub.is_completed ? "line-through" : "none" }}>{sub.title}</span>
                </div>
              ))}
              {showSubtaskInput && (
                <form onSubmit={handleAddSubtask} style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <input className="tf-input" placeholder="Titre de la sous-tâche..." value={newSubtask} onChange={e => setNewSubtask(e.target.value)} autoFocus style={{ fontSize: 13 }} />
                  <button className="tf-btn tf-btn-primary tf-btn-sm" type="submit">Ajouter</button>
                </form>
              )}
            </div>

            {/* Comments */}
            <div>
              <p className="tf-label" style={{ marginBottom: 12 }}>Commentaires ({taskComments.length})</p>
              {taskComments.length === 0 && <p style={{ fontSize: 13, color: "#9CA3AF", marginBottom: 12 }}>Aucun commentaire pour l'instant.</p>}
              {taskComments.map(c => {
                const author = users.find(u => u.id === c.user_id);
                return (
                  <div key={c.id} style={{ display: "flex", gap: 10, marginBottom: 14 }}>
                    <Avatar user={author} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{author?.name}</span>
                        <span style={{ fontSize: 11.5, color: "#9CA3AF" }}>{new Date(c.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                      </div>
                      <div style={{ fontSize: 13.5, color: "#374151", background: "#F9FAFB", padding: "8px 12px", borderRadius: 8, lineHeight: 1.5 }}>{c.content}</div>
                    </div>
                  </div>
                );
              })}
              <form onSubmit={handleComment} style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <input className="tf-input" placeholder="Écrire un commentaire..." value={comment} onChange={e => setComment(e.target.value)} style={{ fontSize: 13 }} />
                <button className="tf-btn tf-btn-primary tf-btn-sm" type="submit" disabled={!comment.trim()}>Envoyer</button>
              </form>
            </div>
          </div>

          {/* Right sidebar */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ background: "#F9FAFB", borderRadius: 10, padding: "14px 16px", display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <p className="tf-label" style={{ marginBottom: 6 }}>Statut</p>
                {editMode ? (
                  <select className="tf-input tf-select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} style={{ fontSize: 13 }}>
                    {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                ) : <StatusBadge status={task.status} />}
              </div>
              <div>
                <p className="tf-label" style={{ marginBottom: 6 }}>Priorité</p>
                {editMode ? (
                  <select className="tf-input tf-select" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} style={{ fontSize: 13 }}>
                    {Object.entries(PRIORITY_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                ) : <PriorityBadge priority={task.priority} />}
              </div>
              <div>
                <p className="tf-label" style={{ marginBottom: 6 }}>Assigné à</p>
                {editMode ? (
                  <select className="tf-input tf-select" value={form.assigned_to || ""} onChange={e => setForm({ ...form, assigned_to: e.target.value || null })} style={{ fontSize: 13 }}>
                    <option value="">Non assigné</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                  </select>
                ) : (
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Avatar user={assignedUser} />
                    <span style={{ fontSize: 13, color: assignedUser ? "#374151" : "#9CA3AF" }}>{assignedUser?.name || "Non assigné"}</span>
                  </div>
                )}
              </div>
              <div>
                <p className="tf-label" style={{ marginBottom: 6 }}>Échéance</p>
                {editMode ? (
                  <input className="tf-input" type="date" value={form.due_date || ""} onChange={e => setForm({ ...form, due_date: e.target.value })} style={{ fontSize: 13 }} />
                ) : (
                  <span style={{ fontSize: 13, color: overdue ? "#EF4444" : "#374151", fontWeight: overdue ? 600 : 400 }}>
                    {task.due_date ? formatDate(task.due_date) : "Pas d'échéance"}
                  </span>
                )}
              </div>
            </div>

            {!confirmDelete ? (
              <button className="tf-btn tf-btn-danger tf-btn-sm" onClick={() => setConfirmDelete(true)} style={{ width: "100%", justifyContent: "center" }}>
                🗑 Supprimer
              </button>
            ) : (
              <div style={{ background: "#FEE2E2", borderRadius: 8, padding: 12, textAlign: "center" }}>
                <p style={{ fontSize: 12.5, color: "#DC2626", marginBottom: 10, fontWeight: 500 }}>Confirmer la suppression ?</p>
                <div style={{ display: "flex", gap: 6 }}>
                  <button className="tf-btn tf-btn-danger tf-btn-sm" onClick={() => onDelete(task.id)} style={{ flex: 1, justifyContent: "center" }}>Oui</button>
                  <button className="tf-btn tf-btn-secondary tf-btn-sm" onClick={() => setConfirmDelete(false)} style={{ flex: 1, justifyContent: "center" }}>Non</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};

// ============================================================
// TASK FORM MODAL
// ============================================================
const TaskFormModal = ({ onClose, onSave, projects, users, defaultProjectId = null }) => {
  const [form, setForm] = useState({
    title: "", description: "", project_id: defaultProjectId || projects[0]?.id || "",
    assigned_to: "", status: "todo", priority: "medium", due_date: ""
  });
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError("Le titre est requis."); return; }
    if (!form.project_id) { setError("Sélectionnez un projet."); return; }
    onSave({ ...form, assigned_to: form.assigned_to || null });
  };

  return (
    <Modal onClose={onClose} width={520}>
      <div style={{ padding: "24px 28px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <h3 style={{ fontSize: 17, fontWeight: 700 }}>Nouvelle tâche</h3>
          <button className="tf-btn tf-btn-ghost tf-btn-icon" onClick={onClose}>✕</button>
        </div>
        {error && <div style={{ background: "#FEE2E2", color: "#DC2626", padding: "9px 12px", borderRadius: 7, fontSize: 13, marginBottom: 14 }}>{error}</div>}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 5, color: "#374151" }}>Titre *</label>
            <input className="tf-input" placeholder="Nom de la tâche" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} autoFocus />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 5, color: "#374151" }}>Description</label>
            <textarea className="tf-input tf-textarea" placeholder="Détails, contexte..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ minHeight: 70 }} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 5, color: "#374151" }}>Projet *</label>
              <select className="tf-input tf-select" value={form.project_id} onChange={e => setForm({ ...form, project_id: e.target.value })}>
                {projects.filter(p => !p.is_archived).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 5, color: "#374151" }}>Assigné à</label>
              <select className="tf-input tf-select" value={form.assigned_to} onChange={e => setForm({ ...form, assigned_to: e.target.value })}>
                <option value="">Non assigné</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 5, color: "#374151" }}>Statut</label>
              <select className="tf-input tf-select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 5, color: "#374151" }}>Priorité</label>
              <select className="tf-input tf-select" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                {Object.entries(PRIORITY_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 5, color: "#374151" }}>Date d'échéance</label>
            <input className="tf-input" type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} />
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", paddingTop: 4 }}>
            <button className="tf-btn tf-btn-secondary" type="button" onClick={onClose}>Annuler</button>
            <button className="tf-btn tf-btn-primary" type="submit">Créer la tâche</button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

// ============================================================
// PROJECT FORM MODAL
// ============================================================
const ProjectFormModal = ({ onClose, onSave, initial = null }) => {
  const [form, setForm] = useState({ name: initial?.name || "", description: initial?.description || "", color: initial?.color || "#4F46E5" });
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) { setError("Le nom est requis."); return; }
    onSave(form);
  };

  return (
    <Modal onClose={onClose} width={460}>
      <div style={{ padding: "24px 28px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <h3 style={{ fontSize: 17, fontWeight: 700 }}>{initial ? "Modifier le projet" : "Nouveau projet"}</h3>
          <button className="tf-btn tf-btn-ghost tf-btn-icon" onClick={onClose}>✕</button>
        </div>
        {error && <div style={{ background: "#FEE2E2", color: "#DC2626", padding: "9px 12px", borderRadius: 7, fontSize: 13, marginBottom: 14 }}>{error}</div>}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 5, color: "#374151" }}>Nom du projet *</label>
            <input className="tf-input" placeholder="ex: Refonte Site Web" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoFocus />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 5, color: "#374151" }}>Description</label>
            <textarea className="tf-input tf-textarea" placeholder="Description du projet..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ minHeight: 70 }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 8, color: "#374151" }}>Couleur</label>
            <div style={{ display: "flex", gap: 8 }}>
              {PROJECT_COLORS.map(c => (
                <div key={c} onClick={() => setForm({ ...form, color: c })}
                  style={{ width: 28, height: 28, borderRadius: "50%", background: c, cursor: "pointer",
                    outline: form.color === c ? `3px solid ${c}` : "none", outlineOffset: 2,
                    border: "2px solid white", boxShadow: "0 1px 3px rgba(0,0,0,0.15)", transition: "transform 0.1s" }} />
              ))}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", paddingTop: 4 }}>
            <button className="tf-btn tf-btn-secondary" type="button" onClick={onClose}>Annuler</button>
            <button className="tf-btn tf-btn-primary" type="submit">{initial ? "Sauvegarder" : "Créer"}</button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

// ============================================================
// KANBAN BOARD
// ============================================================
const KanbanBoard = ({ tasks, users, onTaskClick, onStatusChange }) => {
  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  const columns = ["todo", "in_progress", "done"];

  const handleDragStart = (taskId) => setDragging(taskId);
  const handleDragEnd = () => { setDragging(null); setDragOver(null); };
  const handleDragOver = (e, status) => { e.preventDefault(); setDragOver(status); };
  const handleDrop = (e, status) => {
    e.preventDefault();
    if (dragging && dragging !== status) onStatusChange(dragging, status);
    setDragging(null); setDragOver(null);
  };

  return (
    <div style={{ display: "flex", gap: 16, overflowX: "auto", paddingBottom: 8 }}>
      {columns.map(col => {
        const colTasks = tasks.filter(t => t.status === col);
        const cfg = STATUS_CONFIG[col];
        return (
          <div key={col} className={`tf-kanban-col${dragOver === col ? " drag-over" : ""}`}
            onDragOver={e => handleDragOver(e, col)} onDrop={e => handleDrop(e, col)}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: cfg.color }}>{cfg.icon} {cfg.label}</span>
              </div>
              <span style={{ background: cfg.bg, color: cfg.color, padding: "2px 8px", borderRadius: 99, fontSize: 11.5, fontWeight: 700 }}>{colTasks.length}</span>
            </div>
            {colTasks.map(task => {
              const assignee = users.find(u => u.id === task.assigned_to);
              const overdue = isOverdue(task.due_date, task.status);
              return (
                <div key={task.id} className={`tf-kanban-card${overdue ? " overdue-card" : ""}${dragging === task.id ? " dragging" : ""}`}
                  draggable onDragStart={() => handleDragStart(task.id)} onDragEnd={handleDragEnd}
                  onClick={() => onTaskClick(task)}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                    <p style={{ fontSize: 13.5, fontWeight: 600, color: "#111827", lineHeight: 1.4, flex: 1, paddingRight: 8 }}>{task.title}</p>
                    <PriorityBadge priority={task.priority} />
                  </div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      {task.due_date && (
                        <span style={{ fontSize: 11.5, color: overdue ? "#EF4444" : "#9CA3AF", fontWeight: overdue ? 600 : 400 }}>
                          {overdue ? "⚠ " : "📅 "}{formatDate(task.due_date)}
                        </span>
                      )}
                    </div>
                    <Avatar user={assignee} />
                  </div>
                </div>
              );
            })}
            {dragOver === col && dragging && <div className="drag-placeholder">Déposer ici</div>}
          </div>
        );
      })}
    </div>
  );
};

// ============================================================
// TASK LIST VIEW
// ============================================================
const TaskListView = ({ tasks, users, projects, onTaskClick }) => {
  const [sort, setSort] = useState({ key: "due_date", dir: 1 });

  const sortedTasks = [...tasks].sort((a, b) => {
    if (sort.key === "due_date") {
      if (!a.due_date) return 1; if (!b.due_date) return -1;
      return (a.due_date > b.due_date ? 1 : -1) * sort.dir;
    }
    if (sort.key === "priority") {
      const order = { urgent: 0, high: 1, medium: 2, low: 3 };
      return ((order[a.priority] || 2) - (order[b.priority] || 2)) * sort.dir;
    }
    return (a.title > b.title ? 1 : -1) * sort.dir;
  });

  const toggleSort = (key) => setSort(s => ({ key, dir: s.key === key ? -s.dir : 1 }));
  const SortIcon = ({ k }) => sort.key === k ? (sort.dir === 1 ? " ↑" : " ↓") : " ↕";

  return (
    <div className="tf-card" style={{ overflow: "hidden" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 160px 110px 130px 110px 120px", padding: "10px 16px", borderBottom: "1px solid #E5E7EB", background: "#F9FAFB" }}>
        {[["Titre", "title"], ["Projet", null], ["Priorité", "priority"], ["Assigné à", null], ["Statut", null], ["Échéance", "due_date"]].map(([label, key]) => (
          <div key={label} onClick={() => key && toggleSort(key)} style={{ fontSize: 11.5, fontWeight: 700, color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.04em", cursor: key ? "pointer" : "default", userSelect: "none" }}>
            {label}{key && <SortIcon k={key} />}
          </div>
        ))}
      </div>
      {sortedTasks.length === 0 && <div style={{ padding: "40px 16px", textAlign: "center", color: "#9CA3AF", fontSize: 14 }}>Aucune tâche trouvée.</div>}
      {sortedTasks.map(task => {
        const assignee = users.find(u => u.id === task.assigned_to);
        const project = projects.find(p => p.id === task.project_id);
        const overdue = isOverdue(task.due_date, task.status);
        return (
          <div key={task.id} className={`tf-task-row${overdue ? " overdue-row" : ""}`}
            style={{ gridTemplateColumns: "1fr 160px 110px 130px 110px 120px" }} onClick={() => onTaskClick(task)}>
            <div style={{ fontWeight: 500, fontSize: 13.5, color: "#111827", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{task.title}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              {project && <span style={{ width: 8, height: 8, borderRadius: "50%", background: project.color, flexShrink: 0 }} />}
              <span style={{ fontSize: 12.5, color: "#6B7280", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{project?.name || "—"}</span>
            </div>
            <div><PriorityBadge priority={task.priority} /></div>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <Avatar user={assignee} />
              <span style={{ fontSize: 12.5, color: "#6B7280", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{assignee?.name || "—"}</span>
            </div>
            <div><StatusBadge status={task.status} /></div>
            <div style={{ fontSize: 12.5, color: overdue ? "#EF4444" : "#6B7280", fontWeight: overdue ? 600 : 400 }}>
              {task.due_date ? (overdue ? "⚠ " : "") + formatDate(task.due_date) : "—"}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ============================================================
// MAIN APP
// ============================================================
export default function TaskFlow() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectView, setProjectView] = useState("kanban");
  const [projects, setProjects] = useState(DEMO_PROJECTS);
  const [tasks, setTasks] = useState(DEMO_TASKS);
  const [comments, setComments] = useState(DEMO_COMMENTS);
  const [subtasks, setSubtasks] = useState(DEMO_SUBTASKS);
  const [toasts, setToasts] = useState([]);
  const [modals, setModals] = useState({ taskNew: false, taskDetail: null, projectNew: false, projectEdit: null });
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ status: [], priority: [], project: [], assigned: "" });
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const showToast = useCallback((message, type = "success") => {
    const id = generateId();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, []);

  const handleLogin = (u) => { setUser(u); };
  const handleLogout = () => setUser(null);

  // Task operations
  const createTask = (form) => {
    const newTask = { ...form, id: generateId(), created_by: user.id, created_at: new Date().toISOString() };
    setTasks(t => [newTask, ...t]);
    setModals(m => ({ ...m, taskNew: false }));
    showToast("Tâche créée avec succès ✓");
  };

  const updateTask = (form) => {
    setTasks(t => t.map(x => x.id === form.id ? { ...x, ...form, updated_at: new Date().toISOString() } : x));
    setModals(m => ({ ...m, taskDetail: form }));
    showToast("Tâche mise à jour ✓");
  };

  const deleteTask = (taskId) => {
    setTasks(t => t.filter(x => x.id !== taskId));
    setModals(m => ({ ...m, taskDetail: null }));
    showToast("Tâche supprimée", "info");
  };

  const updateTaskStatus = (taskId, newStatus) => {
    setTasks(t => t.map(x => x.id === taskId ? { ...x, status: newStatus } : x));
    showToast(`Statut mis à jour → ${STATUS_CONFIG[newStatus].label}`);
  };

  const addComment = (taskId, content) => {
    const newComment = { id: generateId(), user_id: user.id, content, created_at: new Date().toISOString() };
    setComments(c => ({ ...c, [taskId]: [...(c[taskId] || []), newComment] }));
  };

  const toggleSubtask = (taskId, subtaskId) => {
    setSubtasks(s => ({ ...s, [taskId]: (s[taskId] || []).map(x => x.id === subtaskId ? { ...x, is_completed: !x.is_completed } : x) }));
  };

  const addSubtask = (taskId, title) => {
    const newSub = { id: generateId(), title, is_completed: false };
    setSubtasks(s => ({ ...s, [taskId]: [...(s[taskId] || []), newSub] }));
  };

  // Project operations
  const createProject = (form) => {
    const newProject = { ...form, id: generateId(), owner_id: user.id, is_archived: false, members: [user.id], created_at: new Date().toISOString() };
    setProjects(p => [newProject, ...p]);
    setModals(m => ({ ...m, projectNew: false }));
    showToast("Projet créé ✓");
  };

  const updateProject = (form) => {
    setProjects(p => p.map(x => x.id === form.id ? { ...x, ...form } : x));
    setModals(m => ({ ...m, projectEdit: null }));
    showToast("Projet mis à jour ✓");
  };

  const archiveProject = (projectId) => {
    setProjects(p => p.map(x => x.id === projectId ? { ...x, is_archived: !x.is_archived } : x));
    showToast("Projet archivé", "info");
  };

  // Computed
  const activeProjects = projects.filter(p => !p.is_archived);
  const archivedProjects = projects.filter(p => p.is_archived);
  const today = new Date().toISOString().split("T")[0];
  const overdueTasks = tasks.filter(t => t.due_date && t.due_date < today && t.status !== "done");
  const myTasks = tasks.filter(t => t.assigned_to === user?.id);
  
  const getFilteredTasks = (baseTasks) => {
    let result = baseTasks;
    if (search) result = result.filter(t => t.title.toLowerCase().includes(search.toLowerCase()) || (t.description || "").toLowerCase().includes(search.toLowerCase()));
    if (filters.status.length) result = result.filter(t => filters.status.includes(t.status));
    if (filters.priority.length) result = result.filter(t => filters.priority.includes(t.priority));
    if (filters.project.length) result = result.filter(t => filters.project.includes(t.project_id));
    if (filters.assigned === "me") result = result.filter(t => t.assigned_to === user?.id);
    if (filters.assigned === "none") result = result.filter(t => !t.assigned_to);
    return result;
  };

  if (!user) return <AuthPage onLogin={handleLogin} />;

  const getProjectProgress = (projectId) => {
    const projectTasks = tasks.filter(t => t.project_id === projectId);
    if (!projectTasks.length) return 0;
    return Math.round((projectTasks.filter(t => t.status === "done").length / projectTasks.length) * 100);
  };

  // ============================================================
  // PAGE RENDERS
  // ============================================================
  const renderDashboard = () => {
    const tasksByStatus = {
      todo: tasks.filter(t => t.status === "todo").length,
      in_progress: tasks.filter(t => t.status === "in_progress").length,
      done: tasks.filter(t => t.status === "done").length,
    };

    return (
      <div>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: "#111827", marginBottom: 4 }}>Bonjour, {user.name.split(" ")[0]} 👋</h1>
          <p style={{ color: "#6B7280", fontSize: 14 }}>Voici un aperçu de votre espace de travail.</p>
        </div>

        {/* KPI Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14, marginBottom: 28 }}>
          {[
            { label: "À faire", value: tasksByStatus.todo, color: "#6B7280", bg: "#F3F4F6", icon: "○" },
            { label: "En cours", value: tasksByStatus.in_progress, color: "#3B82F6", bg: "#DBEAFE", icon: "◑" },
            { label: "Terminé", value: tasksByStatus.done, color: "#10B981", bg: "#D1FAE5", icon: "●" },
            { label: "En retard", value: overdueTasks.length, color: "#EF4444", bg: "#FEE2E2", icon: "⚠" },
            { label: "Mes tâches", value: myTasks.length, color: "#4F46E5", bg: "#EEF2FF", icon: "★" },
          ].map(kpi => (
            <div key={kpi.label} className="tf-card" style={{ padding: "18px 20px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <span style={{ fontSize: 11.5, fontWeight: 700, color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.06em" }}>{kpi.label}</span>
                <span style={{ width: 32, height: 32, borderRadius: 8, background: kpi.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: kpi.color, fontWeight: 700 }}>{kpi.icon}</span>
              </div>
              <div style={{ fontSize: 32, fontWeight: 800, color: kpi.color, lineHeight: 1 }}>{kpi.value}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {/* Project progress */}
          <div className="tf-card" style={{ padding: 22 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700 }}>Progression des projets</h3>
              <button className="tf-btn tf-btn-ghost tf-btn-sm" onClick={() => setPage("projects")}>Voir tout →</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {activeProjects.map(p => {
                const progress = getProjectProgress(p.id);
                const projectTasks = tasks.filter(t => t.project_id === p.id);
                return (
                  <div key={p.id} style={{ cursor: "pointer" }} onClick={() => { setSelectedProject(p); setPage("project_detail"); }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ width: 10, height: 10, borderRadius: "50%", background: p.color, display: "inline-block" }} />
                        <span style={{ fontSize: 13.5, fontWeight: 600, color: "#111827" }}>{p.name}</span>
                      </div>
                      <span style={{ fontSize: 12, color: "#6B7280" }}>{progress}% · {projectTasks.length} tâches</span>
                    </div>
                    <div className="tf-progress-bar">
                      <div className="tf-progress-fill" style={{ width: `${progress}%`, background: p.color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Overdue tasks */}
          <div className="tf-card" style={{ padding: 22 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: overdueTasks.length > 0 ? "#EF4444" : "#111827" }}>
                {overdueTasks.length > 0 ? `⚠ ${overdueTasks.length} tâches en retard` : "Tâches en retard"}
              </h3>
            </div>
            {overdueTasks.length === 0 ? (
              <div style={{ textAlign: "center", padding: "24px 0", color: "#9CA3AF" }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>🎉</div>
                <p style={{ fontSize: 13.5 }}>Aucune tâche en retard !</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {overdueTasks.slice(0, 5).map(t => {
                  const proj = projects.find(p => p.id === t.project_id);
                  return (
                    <div key={t.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 12px", background: "#FFF5F5", borderRadius: 8, border: "1px solid #FEE2E2", cursor: "pointer" }} onClick={() => setModals(m => ({ ...m, taskDetail: t }))}>
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 600, color: "#111827", marginBottom: 2 }}>{t.title}</p>
                        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                          <span style={{ fontSize: 11, color: "#6B7280" }}>{proj?.name}</span>
                          <span className="tf-overdue-badge">{formatDate(t.due_date)}</span>
                        </div>
                      </div>
                      <button className="tf-btn tf-btn-sm" style={{ background: "#D1FAE5", color: "#065F46", fontSize: 11, padding: "4px 8px" }}
                        onClick={e => { e.stopPropagation(); updateTaskStatus(t.id, "done"); }}>✓ Terminé</button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* My tasks */}
          <div className="tf-card" style={{ padding: 22, gridColumn: "1 / -1" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700 }}>Mes tâches récentes</h3>
              <button className="tf-btn tf-btn-ghost tf-btn-sm" onClick={() => setPage("my_tasks")}>Voir tout →</button>
            </div>
            {myTasks.length === 0 ? (
              <p style={{ fontSize: 13.5, color: "#9CA3AF", textAlign: "center", padding: "16px 0" }}>Aucune tâche assignée.</p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 10 }}>
                {myTasks.slice(0, 6).map(t => {
                  const proj = projects.find(p => p.id === t.project_id);
                  const overdue = isOverdue(t.due_date, t.status);
                  return (
                    <div key={t.id} className="tf-card" style={{ padding: "12px 14px", cursor: "pointer", borderLeft: `3px solid ${proj?.color || "#4F46E5"}`, borderRadius: 10 }} onClick={() => setModals(m => ({ ...m, taskDetail: t }))}>
                      <p style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 8, color: "#111827" }}>{t.title}</p>
                      <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                        <StatusBadge status={t.status} />
                        <PriorityBadge priority={t.priority} />
                        {t.due_date && <span style={{ fontSize: 11.5, color: overdue ? "#EF4444" : "#9CA3AF" }}>{overdue ? "⚠ " : "📅 "}{formatDate(t.due_date)}</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderProjects = () => (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 2 }}>Projets</h1>
          <p style={{ color: "#6B7280", fontSize: 13.5 }}>{activeProjects.length} projets actifs</p>
        </div>
        <button className="tf-btn tf-btn-primary" onClick={() => setModals(m => ({ ...m, projectNew: true }))}>+ Nouveau projet</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16, marginBottom: 32 }}>
        {activeProjects.map(p => {
          const projectTasks = tasks.filter(t => t.project_id === p.id);
          const progress = getProjectProgress(p.id);
          const overdueCount = projectTasks.filter(t => isOverdue(t.due_date, t.status)).length;
          return (
            <div key={p.id} className="tf-card" style={{ padding: 20, cursor: "pointer", borderTop: `3px solid ${p.color}` }}
              onClick={() => { setSelectedProject(p); setPage("project_detail"); }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 5 }}>{p.name}</h3>
                  <p style={{ fontSize: 12.5, color: "#6B7280", lineHeight: 1.4 }}>{p.description || "Aucune description"}</p>
                </div>
                <button className="tf-btn tf-btn-ghost tf-btn-icon" style={{ fontSize: 14, marginLeft: 8 }}
                  onClick={e => { e.stopPropagation(); setModals(m => ({ ...m, projectEdit: p })); }}>⋯</button>
              </div>
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 12, color: "#6B7280" }}>Progression</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: p.color }}>{progress}%</span>
                </div>
                <div className="tf-progress-bar">
                  <div className="tf-progress-fill" style={{ width: `${progress}%`, background: p.color }} />
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", gap: 10 }}>
                  <span style={{ fontSize: 12, color: "#6B7280" }}>📋 {projectTasks.length} tâches</span>
                  {overdueCount > 0 && <span style={{ fontSize: 12, color: "#EF4444", fontWeight: 600 }}>⚠ {overdueCount} retard</span>}
                </div>
                <div style={{ display: "flex" }}>
                  {p.members.slice(0, 3).map((uid, i) => {
                    const member = DEMO_USERS.find(u => u.id === uid);
                    return <div key={uid} style={{ marginLeft: i > 0 ? -6 : 0, border: "2px solid white", borderRadius: "50%", zIndex: 3 - i }}><Avatar user={member} /></div>;
                  })}
                </div>
              </div>
            </div>
          );
        })}

        {/* New project card */}
        <div className="tf-card" style={{ padding: 20, cursor: "pointer", border: "2px dashed #E5E7EB", background: "#FAFAFA", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 180 }}
          onClick={() => setModals(m => ({ ...m, projectNew: true }))}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: "#EEF2FF", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10, fontSize: 20 }}>+</div>
          <p style={{ fontSize: 14, fontWeight: 600, color: "#4F46E5" }}>Créer un projet</p>
        </div>
      </div>

      {archivedProjects.length > 0 && (
        <div>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: "#6B7280", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 14 }}>Archivés ({archivedProjects.length})</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
            {archivedProjects.map(p => (
              <div key={p.id} className="tf-card" style={{ padding: "14px 18px", opacity: 0.6, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: p.color, display: "inline-block" }} />
                  <span style={{ fontSize: 13.5, fontWeight: 600 }}>{p.name}</span>
                </div>
                <button className="tf-btn tf-btn-ghost tf-btn-sm" onClick={() => archiveProject(p.id)}>Restaurer</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderProjectDetail = () => {
    if (!selectedProject) return null;
    const projectTasks = tasks.filter(t => t.project_id === selectedProject.id);
    const filteredTasks = getFilteredTasks(projectTasks);
    const members = DEMO_USERS.filter(u => selectedProject.members.includes(u.id));

    return (
      <div>
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <button className="tf-btn tf-btn-ghost tf-btn-sm" onClick={() => setPage("projects")}>← Projets</button>
          </div>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: selectedProject.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>📁</div>
              <div>
                <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 2 }}>{selectedProject.name}</h1>
                <p style={{ color: "#6B7280", fontSize: 13.5 }}>{selectedProject.description}</p>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="tf-btn tf-btn-secondary" onClick={() => setModals(m => ({ ...m, projectEdit: selectedProject }))}>⚙ Modifier</button>
              <button className="tf-btn tf-btn-primary" onClick={() => setModals(m => ({ ...m, taskNew: true }))}>+ Tâche</button>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: "flex", gap: 16, marginTop: 16, flexWrap: "wrap" }}>
            {[
              { label: "Total", value: projectTasks.length, color: "#6B7280" },
              { label: "À faire", value: projectTasks.filter(t => t.status === "todo").length, color: "#6B7280" },
              { label: "En cours", value: projectTasks.filter(t => t.status === "in_progress").length, color: "#3B82F6" },
              { label: "Terminé", value: projectTasks.filter(t => t.status === "done").length, color: "#10B981" },
              { label: "En retard", value: projectTasks.filter(t => isOverdue(t.due_date, t.status)).length, color: "#EF4444" },
            ].map(s => (
              <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <span style={{ fontSize: 20, fontWeight: 800, color: s.color }}>{s.value}</span>
                <span style={{ fontSize: 12, color: "#9CA3AF" }}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs + View toggle */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", gap: 4, background: "#F3F4F6", padding: 4, borderRadius: 10 }}>
            {[["kanban", "⊞ Kanban"], ["list", "☰ Liste"], ["team", "👥 Équipe"]].map(([v, l]) => (
              <button key={v} className={`tf-tab${projectView === v ? " active" : ""}`} onClick={() => setProjectView(v)}>{l}</button>
            ))}
          </div>
          {/* Filters */}
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <select className="tf-input tf-select" style={{ width: "auto", fontSize: 12.5, padding: "6px 28px 6px 10px" }}
              value={filters.status[0] || ""} onChange={e => setFilters(f => ({ ...f, status: e.target.value ? [e.target.value] : [] }))}>
              <option value="">Tous statuts</option>
              {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
            <select className="tf-input tf-select" style={{ width: "auto", fontSize: 12.5, padding: "6px 28px 6px 10px" }}
              value={filters.priority[0] || ""} onChange={e => setFilters(f => ({ ...f, priority: e.target.value ? [e.target.value] : [] }))}>
              <option value="">Toutes priorités</option>
              {Object.entries(PRIORITY_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
            {(filters.status.length > 0 || filters.priority.length > 0) && (
              <button className="tf-btn tf-btn-ghost tf-btn-sm" onClick={() => setFilters({ status: [], priority: [], project: [], assigned: "" })}>✕ Reset</button>
            )}
          </div>
        </div>

        {projectView === "kanban" && (
          <KanbanBoard tasks={filteredTasks} users={DEMO_USERS} onTaskClick={t => setModals(m => ({ ...m, taskDetail: t }))} onStatusChange={(taskId, status) => updateTaskStatus(taskId, status)} />
        )}
        {projectView === "list" && (
          <TaskListView tasks={filteredTasks} users={DEMO_USERS} projects={projects} onTaskClick={t => setModals(m => ({ ...m, taskDetail: t }))} />
        )}
        {projectView === "team" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14 }}>
            {members.map(m => {
              const memberTasks = projectTasks.filter(t => t.assigned_to === m.id);
              return (
                <div key={m.id} className="tf-card" style={{ padding: 20 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                    <Avatar user={m} size="lg" />
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 700 }}>{m.name}</p>
                      <p style={{ fontSize: 12, color: "#9CA3AF" }}>{m.email}</p>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 18, fontWeight: 800, color: "#4F46E5" }}>{memberTasks.length}</div>
                      <div style={{ fontSize: 11, color: "#9CA3AF" }}>tâches</div>
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 18, fontWeight: 800, color: "#10B981" }}>{memberTasks.filter(t => t.status === "done").length}</div>
                      <div style={{ fontSize: 11, color: "#9CA3AF" }}>terminées</div>
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 18, fontWeight: 800, color: "#EF4444" }}>{memberTasks.filter(t => isOverdue(t.due_date, t.status)).length}</div>
                      <div style={{ fontSize: 11, color: "#9CA3AF" }}>retard</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderMyTasks = () => {
    const filtered = getFilteredTasks(myTasks).sort((a, b) => {
      if (!a.due_date) return 1; if (!b.due_date) return -1;
      return a.due_date > b.due_date ? 1 : -1;
    });
    return (
      <div>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 2 }}>Mes tâches</h1>
          <p style={{ color: "#6B7280", fontSize: 13.5 }}>{filtered.length} tâche{filtered.length > 1 ? "s" : ""} assignée{filtered.length > 1 ? "s" : ""}</p>
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
          <select className="tf-input tf-select" style={{ width: "auto", fontSize: 12.5, padding: "6px 28px 6px 10px" }}
            value={filters.status[0] || ""} onChange={e => setFilters(f => ({ ...f, status: e.target.value ? [e.target.value] : [] }))}>
            <option value="">Tous statuts</option>
            {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <select className="tf-input tf-select" style={{ width: "auto", fontSize: 12.5, padding: "6px 28px 6px 10px" }}
            value={filters.priority[0] || ""} onChange={e => setFilters(f => ({ ...f, priority: e.target.value ? [e.target.value] : [] }))}>
            <option value="">Toutes priorités</option>
            {Object.entries(PRIORITY_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <select className="tf-input tf-select" style={{ width: "auto", fontSize: 12.5, padding: "6px 28px 6px 10px" }}
            value={filters.project[0] || ""} onChange={e => setFilters(f => ({ ...f, project: e.target.value ? [e.target.value] : [] }))}>
            <option value="">Tous projets</option>
            {activeProjects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
            <p style={{ fontSize: 16, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Tout est à jour !</p>
            <p style={{ fontSize: 13.5, color: "#9CA3AF" }}>Aucune tâche ne vous est assignée pour le moment.</p>
          </div>
        ) : (
          <TaskListView tasks={filtered} users={DEMO_USERS} projects={projects} onTaskClick={t => setModals(m => ({ ...m, taskDetail: t }))} />
        )}
      </div>
    );
  };

  const renderOverdueTasks = () => {
    const sorted = [...overdueTasks].sort((a, b) => a.due_date > b.due_date ? 1 : -1);
    return (
      <div>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 2, color: sorted.length > 0 ? "#EF4444" : "#111827" }}>
            {sorted.length > 0 ? `⚠ Tâches en retard` : "Tâches en retard"}
          </h1>
          <p style={{ color: "#6B7280", fontSize: 13.5 }}>{sorted.length} tâche{sorted.length > 1 ? "s" : ""} en retard</p>
        </div>
        {sorted.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
            <p style={{ fontSize: 16, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Excellent travail !</p>
            <p style={{ fontSize: 13.5, color: "#9CA3AF" }}>Aucune tâche en retard.</p>
          </div>
        ) : (
          <div className="tf-card" style={{ overflow: "hidden" }}>
            <div style={{ padding: "10px 16px", borderBottom: "1px solid #E5E7EB", background: "#FFF5F5", display: "grid", gridTemplateColumns: "1fr 160px 110px 130px 120px 100px", gap: 12 }}>
              {["Tâche", "Projet", "Priorité", "Assigné à", "Échéance", "Action"].map(h => (
                <span key={h} style={{ fontSize: 11.5, fontWeight: 700, color: "#EF4444", textTransform: "uppercase", letterSpacing: "0.04em" }}>{h}</span>
              ))}
            </div>
            {sorted.map(t => {
              const proj = projects.find(p => p.id === t.project_id);
              const assignee = DEMO_USERS.find(u => u.id === t.assigned_to);
              return (
                <div key={t.id} style={{ display: "grid", gridTemplateColumns: "1fr 160px 110px 130px 120px 100px", gap: 12, padding: "12px 16px", borderBottom: "1px solid #FEE2E2", background: "#FFFBFB", alignItems: "center", cursor: "pointer" }} onClick={() => setModals(m => ({ ...m, taskDetail: t }))}>
                  <span style={{ fontSize: 13.5, fontWeight: 600 }}>{t.title}</span>
                  <span style={{ fontSize: 12.5, color: "#6B7280" }}>{proj?.name}</span>
                  <PriorityBadge priority={t.priority} />
                  <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <Avatar user={assignee} />
                    <span style={{ fontSize: 12.5, color: "#6B7280" }}>{assignee?.name || "—"}</span>
                  </div>
                  <span className="tf-overdue-badge">{formatDate(t.due_date)}</span>
                  <button className="tf-btn tf-btn-sm" style={{ background: "#D1FAE5", color: "#065F46", fontSize: 11 }}
                    onClick={e => { e.stopPropagation(); updateTaskStatus(t.id, "done"); showToast("Tâche marquée terminée ✓"); }}>✓ Terminer</button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderSettings = () => (
    <div style={{ maxWidth: 600 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 24 }}>Paramètres</h1>
      <div className="tf-card" style={{ padding: 28, marginBottom: 20 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20 }}>Profil utilisateur</h3>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 24 }}>
          <Avatar user={user} size="xl" />
          <div>
            <p style={{ fontSize: 16, fontWeight: 700 }}>{user.name}</p>
            <p style={{ fontSize: 13.5, color: "#6B7280" }}>{user.email}</p>
          </div>
        </div>
        <div style={{ display: "grid", gap: 14 }}>
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 5, color: "#374151" }}>Nom complet</label>
            <input className="tf-input" defaultValue={user.name} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 5, color: "#374151" }}>Email</label>
            <input className="tf-input" type="email" defaultValue={user.email} />
          </div>
          <button className="tf-btn tf-btn-primary" style={{ alignSelf: "flex-start" }} onClick={() => showToast("Profil mis à jour ✓")}>Sauvegarder</button>
        </div>
      </div>

      <div className="tf-card" style={{ padding: 28, marginBottom: 20 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Statistiques personnelles</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {[
            { label: "Tâches assignées", value: myTasks.length },
            { label: "Tâches terminées", value: myTasks.filter(t => t.status === "done").length },
            { label: "En retard", value: overdueTasks.filter(t => t.assigned_to === user.id).length },
            { label: "Projets actifs", value: activeProjects.filter(p => p.members.includes(user.id) || p.owner_id === user.id).length },
          ].map(s => (
            <div key={s.label} style={{ background: "#F9FAFB", borderRadius: 10, padding: "14px 16px" }}>
              <div style={{ fontSize: 24, fontWeight: 800, color: "#4F46E5", marginBottom: 2 }}>{s.value}</div>
              <div style={{ fontSize: 12.5, color: "#6B7280" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="tf-card" style={{ padding: 28 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Base de données Supabase</h3>
        <div style={{ background: "#1E1E2E", borderRadius: 10, padding: 20, fontFamily: "DM Mono, monospace", fontSize: 12, color: "#CDD6F4", lineHeight: 1.7 }}>
          <div style={{ color: "#89B4FA" }}>-- Variables d'environnement (.env.local)</div>
          <div><span style={{ color: "#A6E3A1" }}>VITE_SUPABASE_URL</span>=<span style={{ color: "#F9E2AF" }}>https://xxx.supabase.co</span></div>
          <div><span style={{ color: "#A6E3A1" }}>VITE_SUPABASE_ANON_KEY</span>=<span style={{ color: "#F9E2AF" }}>eyJhbGci...</span></div>
          <div style={{ marginTop: 12, color: "#89B4FA" }}>-- Tables à créer dans Supabase</div>
          <div><span style={{ color: "#CBA6F7" }}>profiles</span>, <span style={{ color: "#CBA6F7" }}>projects</span>, <span style={{ color: "#CBA6F7" }}>project_members</span></div>
          <div><span style={{ color: "#CBA6F7" }}>tasks</span>, <span style={{ color: "#CBA6F7" }}>task_comments</span>, <span style={{ color: "#CBA6F7" }}>subtasks</span></div>
        </div>
        <p style={{ fontSize: 12, color: "#9CA3AF", marginTop: 10 }}>Voir le README pour les instructions complètes de configuration.</p>
      </div>

      <div style={{ marginTop: 20 }}>
        <button className="tf-btn tf-btn-danger" onClick={handleLogout} style={{ width: "100%", justifyContent: "center", padding: "12px 14px" }}>
          ← Se déconnecter
        </button>
      </div>
    </div>
  );

  // Search results
  const searchResults = search.length > 1 ? tasks.filter(t =>
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    (t.description || "").toLowerCase().includes(search.toLowerCase())
  ).slice(0, 8) : [];

  // ============================================================
  // MAIN RENDER
  // ============================================================
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F9FAFB", fontFamily: "'DM Sans', -apple-system, sans-serif" }}>
      <style>{CSS}</style>

      {/* SIDEBAR */}
      <aside style={{ width: sidebarOpen ? 260 : 0, flexShrink: 0, background: "white", borderRight: "1px solid #E5E7EB", display: "flex", flexDirection: "column", overflow: "hidden", transition: "width 0.25s ease", position: "sticky", top: 0, height: "100vh" }}>
        <div style={{ padding: "18px 16px 12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <div style={{ width: 34, height: 34, background: "linear-gradient(135deg, #4F46E5, #818CF8)", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <span style={{ fontSize: 16 }}>⚡</span>
            </div>
            <span style={{ fontSize: 17, fontWeight: 800, color: "#111827", letterSpacing: "-0.3px", whiteSpace: "nowrap" }}>TaskFlow</span>
          </div>

          <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {[
              { id: "dashboard", icon: "⊞", label: "Dashboard" },
              { id: "projects", icon: "📁", label: "Projets" },
              { id: "my_tasks", icon: "★", label: "Mes tâches", badge: myTasks.filter(t => t.status !== "done").length },
              { id: "overdue", icon: "⚠", label: "En retard", badge: overdueTasks.length, badgeColor: "#EF4444" },
            ].map(item => (
              <div key={item.id} className={`tf-sidebar-item${page === item.id || (page === "project_detail" && item.id === "projects") ? " active" : ""}`}
                onClick={() => { setPage(item.id); setFilters({ status: [], priority: [], project: [], assigned: "" }); }}>
                <span style={{ fontSize: 15, width: 20, textAlign: "center" }}>{item.icon}</span>
                <span style={{ whiteSpace: "nowrap" }}>{item.label}</span>
                {item.badge > 0 && (
                  <span style={{ marginLeft: "auto", background: item.badgeColor || "#4F46E5", color: "white", borderRadius: 99, padding: "1px 7px", fontSize: 11, fontWeight: 700 }}>{item.badge}</span>
                )}
              </div>
            ))}
          </nav>

          {activeProjects.length > 0 && (
            <div style={{ marginTop: 24 }}>
              <p className="tf-label" style={{ marginBottom: 8, paddingLeft: 12 }}>Projets</p>
              {activeProjects.map(p => (
                <div key={p.id} className={`tf-sidebar-item${selectedProject?.id === p.id && page === "project_detail" ? " active" : ""}`}
                  onClick={() => { setSelectedProject(p); setPage("project_detail"); }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: p.color, flexShrink: 0 }} />
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ marginTop: "auto", padding: "12px 16px", borderTop: "1px solid #E5E7EB" }}>
          <div className="tf-sidebar-item" onClick={() => setPage("settings")}>
            <span style={{ fontSize: 15 }}>⚙</span>
            <span style={{ whiteSpace: "nowrap" }}>Paramètres</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", marginTop: 4 }}>
            <Avatar user={user} />
            <div style={{ overflow: "hidden" }}>
              <p style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</p>
              <p style={{ fontSize: 11, color: "#9CA3AF", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* HEADER */}
        <header style={{ background: "white", borderBottom: "1px solid #E5E7EB", height: 62, display: "flex", alignItems: "center", padding: "0 24px", gap: 16, position: "sticky", top: 0, zIndex: 100, flexShrink: 0 }}>
          <button className="tf-btn tf-btn-ghost tf-btn-icon" onClick={() => setSidebarOpen(s => !s)} style={{ fontSize: 16 }}>☰</button>

          {/* Search */}
          <div style={{ flex: 1, maxWidth: 400, position: "relative" }}>
            <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#9CA3AF", fontSize: 14 }}>🔍</div>
            <input className="tf-input" placeholder="Rechercher une tâche..." value={search} onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: 34, fontSize: 13.5, height: 38 }} />
            {searchResults.length > 0 && (
              <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, background: "white", borderRadius: 10, border: "1px solid #E5E7EB", boxShadow: "0 8px 24px rgba(0,0,0,0.12)", zIndex: 200, overflow: "hidden", padding: 6 }}>
                {searchResults.map(t => {
                  const proj = projects.find(p => p.id === t.project_id);
                  return (
                    <div key={t.id} className="tf-search-result" onClick={() => { setModals(m => ({ ...m, taskDetail: t })); setSearch(""); }}>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: "#111827", marginBottom: 3 }}>{t.title}</div>
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        {proj && <span style={{ fontSize: 11.5, color: "#6B7280" }}>{proj.name}</span>}
                        <StatusBadge status={t.status} />
                        <PriorityBadge priority={t.priority} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <button className="tf-btn tf-btn-primary" onClick={() => setModals(m => ({ ...m, taskNew: true }))}>+ Nouvelle tâche</button>
        </header>

        {/* PAGE CONTENT */}
        <main style={{ flex: 1, padding: "32px 28px", overflowY: "auto" }}>
          {page === "dashboard" && renderDashboard()}
          {page === "projects" && renderProjects()}
          {page === "project_detail" && renderProjectDetail()}
          {page === "my_tasks" && renderMyTasks()}
          {page === "overdue" && renderOverdueTasks()}
          {page === "settings" && renderSettings()}
        </main>
      </div>

      {/* MODALS */}
      {modals.taskNew && (
        <TaskFormModal
          onClose={() => setModals(m => ({ ...m, taskNew: false }))}
          onSave={createTask} projects={projects} users={DEMO_USERS}
          defaultProjectId={selectedProject?.id}
        />
      )}

      {modals.taskDetail && (
        <TaskDetailModal
          task={modals.taskDetail}
          projects={projects} users={DEMO_USERS}
          onClose={() => setModals(m => ({ ...m, taskDetail: null }))}
          onUpdate={updateTask} onDelete={deleteTask}
          comments={comments} subtasks={subtasks}
          addComment={addComment} toggleSubtask={toggleSubtask} addSubtask={addSubtask}
        />
      )}

      {modals.projectNew && (
        <ProjectFormModal onClose={() => setModals(m => ({ ...m, projectNew: false }))} onSave={createProject} />
      )}

      {modals.projectEdit && (
        <ProjectFormModal
          onClose={() => setModals(m => ({ ...m, projectEdit: null }))}
          onSave={form => updateProject({ ...modals.projectEdit, ...form })}
          initial={modals.projectEdit}
        />
      )}

      {/* TOASTS */}
      <div className="tf-toast">
        {toasts.map(t => <ToastItem key={t.id} toast={t} />)}
      </div>
    </div>
  );
}
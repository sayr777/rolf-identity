import { useMemo, useState } from "react";

type Role = "user" | "approver" | "admin";
type Status = "На согласовании" | "Одобрена" | "Отклонена" | "Исполнена";

type Request = {
  id: string;
  requester: string;
  system: string;
  role: string;
  reason: string;
  created: string;
  expires: string;
  status: Status;
};

const roleInfo: Record<Role, { label: string; caption: string; initials: string }> = {
  user: { label: "Пользователь", caption: "Мои доступы и заявки", initials: "ДУ" },
  approver: { label: "Согласующий", caption: "Проверка заявок", initials: "МС" },
  admin: { label: "Администратор", caption: "Политики и аудит", initials: "АА" },
};

const roleNames: Record<Role, string> = {
  user: "Пользователь",
  approver: "Согласующий",
  admin: "Администратор",
};

const seedRequests: Request[] = [
  {
    id: "REQ-1048",
    requester: "Демо Пользователь",
    system: "CRM РОЛЬФ",
    role: "Менеджер по продажам",
    reason: "Работа с клиентскими обращениями",
    created: "01.12.2026",
    expires: "31.12.2026",
    status: "На согласовании",
  },
  {
    id: "REQ-1047",
    requester: "Анна Аналитик",
    system: "Data Platform",
    role: "Analyst",
    reason: "Подготовка ежемесячного отчёта",
    created: "30.11.2026",
    expires: "31.03.2027",
    status: "Одобрена",
  },
  {
    id: "REQ-1046",
    requester: "Макс Менеджер",
    system: "Service Desk",
    role: "Viewer",
    reason: "Контроль обращений команды",
    created: "29.11.2026",
    expires: "31.12.2026",
    status: "Исполнена",
  },
];

const navItems = [
  ["overview", "Обзор", "⌂"],
  ["requests", "Заявки на доступ", "▣"],
  ["catalog", "Каталог ролей", "▤"],
  ["users", "Пользователи", "♙"],
  ["audit", "Аудит", "◷"],
] as const;

function App() {
  const [role, setRole] = useState<Role>("user");
  const [page, setPage] = useState("overview");
  const [requests, setRequests] = useState<Request[]>(seedRequests);
  const [showCreate, setShowCreate] = useState(false);
  const [notice, setNotice] = useState("");

  const visibleRequests = useMemo(() => {
    if (role === "user") {
      return requests.filter((request) => request.requester === "Демо Пользователь");
    }
    return requests;
  }, [requests, role]);

  const selectRole = (next: Role) => {
    setRole(next);
    setPage(next === "user" ? "overview" : "requests");
    setNotice(`Режим «${roleNames[next]}» активирован`);
  };

  const updateRequest = (id: string, status: Status) => {
    setRequests((current) =>
      current.map((request) => (request.id === id ? { ...request, status } : request)),
    );
    setNotice(`${id}: заявка ${status.toLowerCase()}`);
  };

  return (
    <div className="portal">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><span /><span /><span /></div>
          <div><b>РОЛЬФ</b><small>ИДЕНТИТИ</small></div>
        </div>
        <div className="product-label">ПОРТАЛ ДОСТУПОВ</div>
        <nav>
          {navItems.map(([id, label, icon]) => (
            <button
              key={id}
              className={page === id ? "nav-item active" : "nav-item"}
              onClick={() => setPage(id)}
            >
              <span>{icon}</span>{label}
              {id === "requests" && <em>{requests.filter((item) => item.status === "На согласовании").length}</em>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="secure-line">◈ <span>Система защищена<br /><small>OIDC · RBAC · Audit</small></span></div>
          <button className="logout" onClick={() => setNotice("Демо-сессия завершена")}>↪ Выйти</button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">ПОРТАЛ УПРАВЛЕНИЯ ДОСТУПАМИ</p>
            <h1>{pageTitle(page, role)}</h1>
          </div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Уведомления">♢<i /></button>
            <div className="profile">
              <div className="avatar">{roleInfo[role].initials}</div>
              <div><b>{roleInfo[role].label}</b><span>demo-user@example.test · auth-sandbox</span></div>
              <select value={role} onChange={(event) => selectRole(event.target.value as Role)} aria-label="Выбрать роль">
                <option value="user">Пользователь</option>
                <option value="approver">Согласующий</option>
                <option value="admin">Администратор</option>
              </select>
            </div>
          </div>
        </header>

        {notice && <div className="toast" onClick={() => setNotice("")}>✓ {notice}</div>}

        <div className="content">
          {page === "overview" && (
            <Overview role={role} requests={visibleRequests} onCreate={() => setShowCreate(true)} onOpen={() => setPage("requests")} />
          )}
          {page === "requests" && (
            <Requests
              role={role}
              requests={visibleRequests}
              onCreate={() => setShowCreate(true)}
              onUpdate={updateRequest}
            />
          )}
          {page === "catalog" && <Catalog role={role} />}
          {page === "users" && <Users role={role} />}
          {page === "audit" && <Audit />}
        </div>
      </main>

      {showCreate && (
        <CreateRequest
          onClose={() => setShowCreate(false)}
          onCreate={(request) => {
            setRequests((current) => [request, ...current]);
            setShowCreate(false);
            setPage("requests");
            setNotice("Заявка создана и отправлена на согласование");
          }}
        />
      )}
    </div>
  );
}

function pageTitle(page: string, role: Role) {
  if (page === "overview") return "Добро пожаловать, Демо Пользователь";
  if (page === "requests") return role === "user" ? "Мои заявки" : "Заявки на доступ";
  return navItems.find(([id]) => id === page)?.[1] || "Обзор";
}

function Overview({ role, requests, onCreate, onOpen }: { role: Role; requests: Request[]; onCreate: () => void; onOpen: () => void }) {
  const pending = requests.filter((item) => item.status === "На согласовании").length;
  return (
    <>
      <div className="welcome-row">
        <div><p className="muted">Сегодня, 1 декабря 2026</p><p className="lead">Управляйте доступами безопасно и прозрачно.</p></div>
        {role === "user" && <button className="primary" onClick={onCreate}>＋ Создать заявку</button>}
      </div>
      <div className="metric-grid">
        <Metric label="Активные доступы" value={role === "admin" ? "24" : "6"} trend="+2 за месяц" color="red" />
        <Metric label="На согласовании" value={String(pending)} trend="Требуют внимания" color="orange" />
        <Metric label="Истекают скоро" value="2" trend="В ближайшие 30 дней" color="purple" />
        <Metric label="Уровень комплаенса" value="98%" trend="↑ 4% к прошлому месяцу" color="green" />
      </div>
      <section className="panel recent-panel">
        <div className="panel-heading"><div><h2>Последние заявки</h2><p>История изменений за последнее время</p></div><button className="text-button" onClick={onOpen}>Все заявки →</button></div>
        <RequestTable requests={requests.slice(0, 3)} compact />
      </section>
      <div className="info-grid">
        <section className="panel">
          <div className="panel-heading"><div><h2>Мои доступы</h2><p>Активные роли и системы</p></div><button className="text-button" onClick={() => {}}>Управление →</button></div>
          <div className="access-list"><AccessItem system="CRM РОЛЬФ" role="Менеджер по продажам" level="Стандартный" /><AccessItem system="Корпоративный портал" role="Сотрудник" level="Базовый" /><AccessItem system="Data Platform" role="Viewer" level="Только чтение" /></div>
        </section>
        <section className="panel attention"><div className="attention-icon">!</div><div><h3>Проверьте доступы</h3><p>2 доступа истекают в течение 30 дней. Продлите их заранее, чтобы не потерять доступ к системам.</p><button className="text-button">Перейти к доступам →</button></div></section>
      </div>
    </>
  );
}

function Requests({ role, requests, onCreate, onUpdate }: { role: Role; requests: Request[]; onCreate: () => void; onUpdate: (id: string, status: Status) => void }) {
  return (
    <section className="panel page-panel">
      <div className="panel-heading"><div><h2>{role === "user" ? "Мои заявки" : "Входящие заявки"}</h2><p>{role === "user" ? "Отслеживайте статус запросов на доступ" : "Проверьте и обработайте заявки сотрудников"}</p></div>{role === "user" && <button className="primary small" onClick={onCreate}>＋ Новая заявка</button>}</div>
      <div className="toolbar"><input placeholder="⌕  Поиск по заявкам..." /><select><option>Все статусы</option><option>На согласовании</option><option>Одобрена</option></select><button className="filter">☷ Фильтры</button></div>
      <RequestTable requests={requests} role={role} onUpdate={onUpdate} />
    </section>
  );
}

function RequestTable({ requests, role, compact, onUpdate }: { requests: Request[]; role?: Role; compact?: boolean; onUpdate?: (id: string, status: Status) => void }) {
  return <div className="table-wrap"><table><thead><tr><th>Заявка</th><th>Система / роль</th><th>Дата</th><th>Статус</th>{role !== "user" && <th>Действие</th>}</tr></thead><tbody>{requests.length === 0 ? <tr><td colSpan={5} className="empty">Заявок пока нет</td></tr> : requests.slice(0, compact ? 3 : undefined).map((request) => <tr key={request.id}><td><b>{request.id}</b><span>{request.requester}</span></td><td><b>{request.system}</b><span>{request.role}</span></td><td>{request.created}<br /><small>до {request.expires}</small></td><td><StatusBadge status={request.status} /></td>{role !== "user" && <td><div className="row-actions">{request.status === "На согласовании" ? <><button className="approve" onClick={() => onUpdate?.(request.id, "Одобрена")}>Одобрить</button><button className="reject" onClick={() => onUpdate?.(request.id, "Отклонена")}>Отклонить</button></> : <button className="dots">•••</button>}</div></td>}</tr>)}</tbody></table></div>;
}

function StatusBadge({ status }: { status: Status }) { return <span className={`status ${status === "Одобрена" || status === "Исполнена" ? "success" : status === "Отклонена" ? "danger" : "pending"}`}><i />{status}</span>; }
function Metric({ label, value, trend, color }: { label: string; value: string; trend: string; color: string }) { return <div className="metric"><div className={`metric-icon ${color}`}>▦</div><span>{label}</span><strong>{value}</strong><small>{trend}</small></div>; }
function AccessItem({ system, role, level }: { system: string; role: string; level: string }) { return <div className="access-item"><div className="system-logo">▦</div><div><b>{system}</b><span>{role}</span></div><em>{level}</em></div>; }

function Catalog({ role }: { role: Role }) {
  const catalog = [["CRM РОЛЬФ", "12 ролей", "Продажи и работа с клиентами", "Средний"], ["Data Platform", "8 ролей", "Аналитика и отчётность", "Высокий"], ["Service Desk", "6 ролей", "Поддержка и эксплуатация", "Низкий"], ["Корпоративный портал", "4 роли", "Общие сервисы компании", "Низкий"]];
  return <section className="panel page-panel"><div className="panel-heading"><div><h2>Каталог ролей</h2><p>Доступные роли и системы организации</p></div>{role === "admin" && <button className="primary small">＋ Добавить систему</button>}</div><div className="catalog-grid">{catalog.map(([name, count, description, risk]) => <article className="catalog-card" key={name}><div className="catalog-icon">▦</div><h3>{name}</h3><span>{count}</span><p>{description}</p><footer><i className={`risk ${risk === "Высокий" ? "high" : risk === "Средний" ? "medium" : ""}`} />Риск: {risk}<button>Открыть →</button></footer></article>)}</div></section>;
}

function Users({ role }: { role: Role }) {
  return <section className="panel page-panel"><div className="panel-heading"><div><h2>Пользователи</h2><p>Управление участниками и назначенными ролями</p></div>{role === "admin" && <button className="primary small">＋ Пригласить</button>}</div><div className="toolbar"><input placeholder="⌕  Найти пользователя..." /><select><option>Все подразделения</option><option>Продажи</option><option>ИТ</option></select></div><table><thead><tr><th>Пользователь</th><th>Подразделение</th><th>Роли</th><th>Статус</th></tr></thead><tbody>{["Демо Пользователь", "Анна Аналитик", "Макс Менеджер", "Оскар Оператор"].map((name, index) => <tr key={name}><td><div className="user-cell"><div className="avatar small">{name.split(" ").map((word) => word[0]).join("")}</div><b>{name}</b></div></td><td>{["Продажи", "Аналитика", "ИТ", "Операции"][index]}</td><td><span className="role-pill">{["viewer", "analyst", "manager", "operator"][index]}</span></td><td><span className="status success"><i />Активен</span></td></tr>)}</tbody></table></section>;
}

function Audit() { return <section className="panel page-panel"><div className="panel-heading"><div><h2>Журнал аудита</h2><p>Все действия с доступами фиксируются автоматически</p></div><button className="secondary">↓ Экспорт CSV</button></div><div className="audit-list">{[["Сегодня, 14:32", "Демо Пользователь", "создал заявку REQ-1048", "create"], ["Сегодня, 12:08", "Макс Менеджер", "одобрил заявку REQ-1047", "approve"], ["Вчера, 18:41", "Администратор", "изменил роль Analyst", "edit"], ["Вчера, 16:20", "Анна Аналитик", "выполнила вход через WebAuthn", "login"]].map(([time, actor, action, type]) => <div className="audit-row" key={time + actor}><div className={`audit-dot ${type}`} /> <span>{time}</span><b>{actor}</b><p>{action}</p><button className="dots">•••</button></div>)}</div></section>; }

function CreateRequest({ onClose, onCreate }: { onClose: () => void; onCreate: (request: Request) => void }) {
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onCreate({ id: `REQ-${1050 + Math.floor(Math.random() * 30)}`, requester: "Демо Пользователь", system: String(data.get("system")), role: String(data.get("role")), reason: String(data.get("reason")), created: "01.12.2026", expires: String(data.get("expires")), status: "На согласовании" });
  };
  return <div className="modal-backdrop"><form className="modal" onSubmit={submit}><button type="button" className="close" onClick={onClose}>×</button><p className="eyebrow">НОВАЯ ЗАЯВКА</p><h2>Запросить доступ</h2><p className="modal-subtitle">Заявка будет отправлена ответственному согласующему.</p><label>Система<select name="system" required><option>CRM РОЛЬФ</option><option>Data Platform</option><option>Service Desk</option><option>Корпоративный портал</option></select></label><label>Роль<select name="role" required><option>Viewer</option><option>Analyst</option><option>Менеджер по продажам</option><option>Operator</option></select></label><label>Срок действия<input name="expires" type="date" defaultValue="2026-12-31" required /></label><label>Обоснование<textarea name="reason" placeholder="Зачем нужен этот доступ?" required /></label><div className="modal-actions"><button type="button" className="secondary" onClick={onClose}>Отмена</button><button className="primary" type="submit">Отправить заявку →</button></div></form></div>;
}

export default App;

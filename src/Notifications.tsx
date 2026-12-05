import { useEffect, useState } from "react";
import { Centrifuge } from "centrifuge";
import Auth from "./auth";

type Item = { id: number; message: string; created_at: string; is_read: number };
type Inbox = { items: Item[]; unread: number };

export default function Notifications({ subject, inPortal }: { subject: string; inPortal: boolean }) {
  const preference = `rolf.notifications.${subject}`;
  const [enabled, setEnabled] = useState(() => localStorage.getItem(preference) !== "off");
  const [status, setStatus] = useState("");
  const [open, setOpen] = useState(false);
  const [inbox, setInbox] = useState<Inbox>({ items: [], unread: 0 });
  const [toast, setToast] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!inPortal) return;
    Auth.api("/api/notifications/portal", { method: "POST" })
      .then(() => setRevision(n => n + 1)).catch(() => setStatus("Не удалось записать вход в портал"));
  }, [inPortal, subject]);

  useEffect(() => {
    let active = true;
    let sequence = 0;
    const refresh = async (popup: boolean) => {
      const request = ++sequence;
      try {
        const data = await Auth.api<Inbox>("/api/notifications");
        if (!active || request !== sequence) return;
        setInbox(data);
        const latest = data.items.find(item => !item.is_read);
        const seenKey = `${preference}.last`;
        if (popup && latest && latest.id > Number(sessionStorage.getItem(seenKey) || 0)) {
          setToast(latest.message);
          sessionStorage.setItem(seenKey, String(latest.id));
        }
      } catch {
        if (active) setStatus("Не удалось загрузить уведомления");
      }
    };
    void refresh(enabled);
    if (!enabled) return () => { active = false; };
    const url = new URL("/connection/websocket", window.location.href);
    url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
    const client = new Centrifuge(url.href, {
      getToken: async () => (await Auth.api<{ token: string }>("/api/notifications/token")).token,
    });
    client.on("connected", () => { setStatus("Подключено"); void refresh(true); });
    client.on("connecting", () => setStatus("Подключение…"));
    client.on("publication", () => void refresh(true));
    client.connect();
    return () => { active = false; client.removeAllListeners(); client.disconnect(); };
  }, [enabled, preference, revision]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  async function markRead() {
    try {
      await Auth.api(`/api/notifications/read/${inbox.items[0].id}`, { method: "POST" });
      setRevision(n => n + 1);
      setToast("");
    } catch { setStatus("Не удалось отметить как прочитанные"); }
  }

  return <aside className="notification-center" aria-label="Центр уведомлений">
    <button aria-expanded={open} onClick={() => setOpen(!open)}>Уведомления · {inbox.unread}</button>
    {open && <section>
      <label><input type="checkbox" checked={enabled} onChange={event => {
        const value = event.target.checked;
        localStorage.setItem(preference, value ? "on" : "off");
        setEnabled(value); setToast("");
      }} /> Подписаться на события</label>
      <small>{enabled ? status : "Подписка выключена"}</small>
      {inbox.unread > 0 && <button onClick={markRead}>Отметить как прочитанные</button>}
      {inbox.items.length ? <ul>{inbox.items.map(item => <li key={item.id}>
        {!item.is_read && "● "}{item.message} <small>{new Date(item.created_at).toLocaleString("ru-RU")}</small>
      </li>)}</ul> : <p>Пока нет уведомлений</p>}
    </section>}
    {toast && <div role="status">{toast} <button aria-label="Скрыть уведомление" onClick={() => setToast("")}>×</button></div>}
  </aside>;
}

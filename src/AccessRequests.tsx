import { useEffect, useState, type FormEvent } from "react";
import Auth from "./auth";

type Group = { code: string; name: string };
type RequestItem = { id: number; applicant_login: string; requested_group: string; approver_login: string; status: string };

export default function AccessRequests({ login, approver }: { login: string; approver: boolean }) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [items, setItems] = useState<RequestItem[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function reload() {
    const [available, requests] = await Promise.all([
      Auth.api<Group[]>("/api/groups"), Auth.api<RequestItem[]>("/api/requests"),
    ]);
    setGroups(available); setItems(requests);
  }
  useEffect(() => { reload().catch(() => setMessage("Заявки недоступны для этой учётной записи")); }, [login]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true);
    try {
      await Auth.api("/api/requests", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requested_group: values.get("group"), reason: values.get("reason"), request_type: "access" }) });
      form.reset(); setMessage("Заявка отправлена согласующему"); await reload();
    } catch { setMessage("Не удалось отправить заявку"); } finally { setBusy(false); }
  }
  async function decide(id: number, decision: string) {
    setBusy(true);
    try {
      await Auth.api(`/api/requests/${id}/${decision}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      await reload();
    } catch { setMessage("Не удалось сохранить решение"); } finally { setBusy(false); }
  }
  return <section className="portal-panel access-requests">
    <h2>Заявки на доступ</h2>
    {groups.length > 0 && <form onSubmit={submit}>
      <label>Группа <select name="group">{groups.map(g => <option value={g.code} key={g.code}>{g.name}</option>)}</select></label>
      <label>Причина <input required name="reason" maxLength={500} /></label>
      <button disabled={busy}>Запросить доступ</button>
    </form>}
    <p role="status">{message}</p>
    <button onClick={() => reload().catch(() => setMessage("Не удалось обновить список"))}>Обновить список</button>
    <ul>{items.map(i => <li key={i.id}>№{i.id} · {i.applicant_login} → {i.requested_group} · {i.status}
      {approver && i.approver_login === login && i.status === "PENDING" && <>
        <button disabled={busy} onClick={() => decide(i.id, "approve")}>Одобрить</button>
        <button disabled={busy} onClick={() => decide(i.id, "revoke")}>Отклонить</button>
      </>}
    </li>)}</ul>
  </section>;
}

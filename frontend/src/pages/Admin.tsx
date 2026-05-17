import { useEffect, useState } from "react";
import { api } from "../api/axios";
import type { User } from "../types";

export default function Admin() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ users: User[] }>("/users")
      .then((r) => setUsers(r.data.users))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Admin</h1>
        <p className="mt-1 text-sm text-muted">All registered users.</p>
      </div>
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-5 text-sm text-muted">Loading…</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-line/40 text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-line">
                  <td className="px-5 py-3">{u.name}</td>
                  <td className="px-5 py-3 text-muted">{u.email}</td>
                  <td className="px-5 py-3">
                    <span className="chip uppercase">{u.role}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

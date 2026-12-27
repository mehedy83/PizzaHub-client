"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await api.getAdminUsers({ search, role });
      setUsers(d.users || []);
    } catch (err) { toast.error(err.message); }
    finally { setLoading(false); }
  }, [search, role]);

  useEffect(() => {
    const t = setTimeout(load, 350);
    return () => clearTimeout(t);
  }, [load]);

  const toggleBlock = async (u) => {
    setBusyId(u._id || u.id);
    try {
      await api.blockUser(u._id || u.id, !u.isBlocked);
      toast.success(u.isBlocked ? `"${u.name}" unblocked.` : `"${u.name}" blocked.`);
      load();
    } catch (err) { toast.error(err.message); }
    finally { setBusyId(""); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl font-black">Manage Users</h1>
        <p className="mt-1 text-muted-foreground">Search by name or email, filter by role, and block or unblock users.</p>
      </div>
      <Card><CardContent className="grid gap-3 pt-5 sm:grid-cols-[1fr_220px]">
        <Input placeholder="🔍 Search by name or email…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search users" />
        <Select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Filter by role">
          <option value="">All Roles</option>
          <option value="customer">Customer</option>
          <option value="vendor">Vendor</option>
          <option value="admin">Admin</option>
        </Select>
      </CardContent></Card>

      {loading ? <Skeleton className="h-72" /> : users.length ? (
        <Table>
          <TableHeader><TableRow>
            <TableHead>User</TableHead><TableHead>Role</TableHead><TableHead>Business / Plan</TableHead>
            <TableHead>Joined</TableHead><TableHead>Status</TableHead><TableHead>Action</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u._id || u.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    {u.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={u.image} alt="" className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary font-black text-white">{(u.name || "U")[0].toUpperCase()}</span>
                    )}
                    <span><span className="block font-bold">{u.name}</span><span className="text-xs text-muted-foreground">{u.email}</span></span>
                  </div>
                </TableCell>
                <TableCell><Badge className="capitalize">{u.role || "customer"}</Badge></TableCell>
                <TableCell>
                  {u.businessName || "—"}
                  {u.role === "vendor" && (
                    <span className="ml-2">{String(u.subscriptionPlan).toLowerCase() === "premium"
                      ? <Badge variant="premium">★ Premium</Badge> : <Badge variant="muted">Free</Badge>}</span>
                  )}
                </TableCell>
                <TableCell>{formatDate(u.createdAt)}</TableCell>
                <TableCell>{u.isBlocked ? <Badge variant="destructive">Blocked</Badge> : <Badge variant="success">Active</Badge>}</TableCell>
                <TableCell>
                  {u.role === "admin" ? <span className="text-sm text-muted-foreground">—</span> : (
                    <Button size="sm" variant={u.isBlocked ? "outline" : "destructive"} disabled={busyId === (u._id || u.id)} onClick={() => toggleBlock(u)}>
                      {u.isBlocked ? "Unblock" : "Block"}
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <Card><CardContent className="py-14 text-center">
          <p className="text-5xl">👥</p>
          <h2 className="font-display mt-3 text-2xl font-bold">No users found</h2>
          <p className="mt-2 text-muted-foreground">Try a different search or role filter.</p>
        </CardContent></Card>
      )}
    </div>
  );
}

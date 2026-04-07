import { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { adminApi, eventsApi, jobsApi, usersApi, type AdminStats, type Job, type Event, type User } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, CalendarDays, Briefcase, Clock, TrendingUp, CheckCircle, XCircle, Shield, ShieldOff, Loader2, LayoutDashboard, UserCog } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import Navbar from '@/components/Navbar';

// ─── Admin Layout ───────────────────────────────────────────────
export function AdminLayout() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6 animate-fade-in">
          <h1 className="font-heading text-3xl font-bold">Admin Panel</h1>
          <p className="mt-1 text-muted-foreground">Manage your alumni platform</p>
        </div>
        <div className="mb-6 flex gap-2 border-b pb-4 overflow-x-auto">
          {[
            { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
            { to: '/admin/users', label: 'Users', icon: UserCog },
            { to: '/admin/jobs', label: 'Pending Jobs', icon: Briefcase },
            { to: '/admin/events', label: 'Pending Events', icon: CalendarDays },
          ].map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`
              }
            >
              <Icon className="h-4 w-4" /> {label}
            </NavLink>
          ))}
        </div>
        <Outlet />
      </div>
    </div>
  );
}

// ─── Admin Dashboard ─────────────────────────────────────────────
export function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getStats().then(setStats).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!stats) return null;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Alumni', value: stats.totalAlumni, icon: Users, color: 'text-blue-500' },
          { label: 'Approved Events', value: stats.totalEvents, icon: CalendarDays, color: 'text-green-500' },
          { label: 'Active Jobs', value: stats.totalJobs, icon: Briefcase, color: 'text-purple-500' },
          { label: 'Pending Review', value: stats.pendingJobs + stats.pendingEvents, icon: Clock, color: 'text-amber-500' },
        ].map((s) => (
          <Card key={s.label} className="card-elevated">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                  <p className="mt-1 font-heading text-3xl font-bold">{s.value}</p>
                </div>
                <s.icon className={`h-8 w-8 ${s.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {stats.chartData.length > 0 && (
        <Card className="card-elevated">
          <CardHeader><CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5 text-primary" />Monthly Registrations</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={stats.chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="month" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip />
                <Bar dataKey="registrations" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <Card className="card-elevated">
        <CardHeader><CardTitle>Recent Registrations</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats.recentUsers.map((u) => (
              <div key={u._id} className="flex items-center gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={u.avatarUrl} />
                  <AvatarFallback>{u.fullName?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{u.fullName}</p>
                  <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                </div>
                <Badge variant="outline" className="text-xs shrink-0">{new Date(u.createdAt!).toLocaleDateString()}</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Manage Users ─────────────────────────────────────────────────
export function ManageUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { adminApi.getUsers().then(setUsers).finally(() => setLoading(false)); }, []);

  const toggleRole = async (u: User) => {
    const newRole = u.role === 'admin' ? 'alumni' : 'admin';
    try {
      const updated = await adminApi.updateRole(u._id, newRole);
      setUsers(prev => prev.map(x => x._id === u._id ? updated : x));
      toast.success(`${u.fullName} is now ${newRole}`);
    } catch (err: any) { toast.error(err.message); }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <Card className="card-elevated animate-fade-in">
      <CardHeader><CardTitle>All Users ({users.length})</CardTitle></CardHeader>
      <CardContent>
        <div className="space-y-3">
          {users.map(u => (
            <div key={u._id} className="flex items-center gap-3 rounded-lg border p-3">
              <Avatar className="h-9 w-9">
                <AvatarImage src={u.avatarUrl} />
                <AvatarFallback>{u.fullName?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{u.fullName}</p>
                <p className="text-xs text-muted-foreground truncate">{u.email}</p>
              </div>
              <Badge variant={u.role === 'admin' ? 'default' : 'secondary'} className="capitalize">{u.role}</Badge>
              {u._id !== me?.id && (
                <Button size="sm" variant="outline" className="gap-1.5 text-xs" onClick={() => toggleRole(u)}>
                  {u.role === 'admin' ? <><ShieldOff className="h-3.5 w-3.5" />Remove Admin</> : <><Shield className="h-3.5 w-3.5" />Make Admin</>}
                </Button>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Approve Jobs ────────────────────────────────────────────────
export function ApproveJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { adminApi.getPendingJobs().then(setJobs).finally(() => setLoading(false)); }, []);

  const approve = async (id: string) => {
    try {
      await jobsApi.approve(id);
      setJobs(prev => prev.filter(j => j._id !== id));
      toast.success('Job approved!');
    } catch (err: any) { toast.error(err.message); }
  };

  const reject = async (id: string) => {
    try {
      await jobsApi.delete(id);
      setJobs(prev => prev.filter(j => j._id !== id));
      toast.success('Job removed.');
    } catch (err: any) { toast.error(err.message); }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-3 animate-fade-in">
      {jobs.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground">
          <CheckCircle className="mx-auto mb-4 h-10 w-10 text-green-500 opacity-50" />
          <p>No pending jobs — all clear!</p>
        </div>
      ) : jobs.map(job => (
        <Card key={job._id} className="card-elevated">
          <CardContent className="flex items-start gap-4 p-4">
            <div className="flex-1 min-w-0">
              <p className="font-medium">{job.title}</p>
              <p className="text-sm text-muted-foreground">{job.company} · {job.location} · {job.type}</p>
              {job.description && <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{job.description}</p>}
              <p className="mt-1 text-xs text-muted-foreground">Posted by {job.postedBy?.fullName}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button size="sm" className="gap-1 text-xs" onClick={() => approve(job._id)}>
                <CheckCircle className="h-3.5 w-3.5" /> Approve
              </Button>
              <Button size="sm" variant="destructive" className="gap-1 text-xs" onClick={() => reject(job._id)}>
                <XCircle className="h-3.5 w-3.5" /> Reject
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// ─── Approve Events ──────────────────────────────────────────────
export function ApproveEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { adminApi.getPendingEvents().then(setEvents).finally(() => setLoading(false)); }, []);

  const approve = async (id: string) => {
    try {
      await eventsApi.approve(id);
      setEvents(prev => prev.filter(e => e._id !== id));
      toast.success('Event approved!');
    } catch (err: any) { toast.error(err.message); }
  };

  const reject = async (id: string) => {
    try {
      await eventsApi.delete(id);
      setEvents(prev => prev.filter(e => e._id !== id));
      toast.success('Event removed.');
    } catch (err: any) { toast.error(err.message); }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-3 animate-fade-in">
      {events.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground">
          <CheckCircle className="mx-auto mb-4 h-10 w-10 text-green-500 opacity-50" />
          <p>No pending events — all clear!</p>
        </div>
      ) : events.map(event => (
        <Card key={event._id} className="card-elevated">
          <CardContent className="flex items-start gap-4 p-4">
            <div className="flex-1 min-w-0">
              <p className="font-medium">{event.title}</p>
              <p className="text-sm text-muted-foreground">{format(new Date(event.eventDate), 'PPP')} · {event.location}</p>
              {event.description && <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{event.description}</p>}
              <p className="mt-1 text-xs text-muted-foreground">Created by {event.createdBy?.fullName}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button size="sm" className="gap-1 text-xs" onClick={() => approve(event._id)}>
                <CheckCircle className="h-3.5 w-3.5" /> Approve
              </Button>
              <Button size="sm" variant="destructive" className="gap-1 text-xs" onClick={() => reject(event._id)}>
                <XCircle className="h-3.5 w-3.5" /> Reject
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

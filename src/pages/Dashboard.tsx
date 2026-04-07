import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi, type AdminStats } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import Navbar from '@/components/Navbar';
import { Users, CalendarDays, Briefcase, Clock, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'admin') {
      adminApi.getStats().then(setStats).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 animate-fade-in">
          <h1 className="font-heading text-3xl font-bold text-foreground">
            Welcome back, {user?.fullName?.split(' ')[0]}! 👋
          </h1>
          <p className="mt-1 text-muted-foreground">Here's what's happening in your alumni community.</p>
        </div>

        {user?.role === 'admin' && !loading && stats && (
          <>
            {/* Stat Cards */}
            <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 animate-fade-in">
              {[
                { label: 'Total Alumni', value: stats.totalAlumni, icon: Users, color: 'text-blue-500' },
                { label: 'Approved Events', value: stats.totalEvents, icon: CalendarDays, color: 'text-green-500' },
                { label: 'Active Jobs', value: stats.totalJobs, icon: Briefcase, color: 'text-purple-500' },
                { label: 'Pending Review', value: stats.pendingJobs + stats.pendingEvents, icon: Clock, color: 'text-amber-500' },
              ].map((stat) => (
                <Card key={stat.label} className="card-elevated">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                        <p className="mt-1 font-heading text-3xl font-bold">{stat.value}</p>
                      </div>
                      <stat.icon className={`h-8 w-8 ${stat.color}`} />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Chart */}
            {stats.chartData.length > 0 && (
              <Card className="mb-8 card-elevated animate-fade-in">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Monthly Registrations
                  </CardTitle>
                </CardHeader>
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

            {/* Recent Users */}
            <Card className="card-elevated animate-slide-in-right">
              <CardHeader>
                <CardTitle>Recent Registrations</CardTitle>
              </CardHeader>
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
                      <Badge variant="outline" className="text-xs shrink-0">
                        {new Date(u.createdAt!).toLocaleDateString()}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {user?.role !== 'admin' && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 animate-fade-in">
            {[
              { title: 'Alumni Directory', desc: 'Find and connect with your fellow alumni.', href: '/directory', icon: Users },
              { title: 'Job Board', desc: 'Browse career opportunities posted by alumni.', href: '/jobs', icon: Briefcase },
              { title: 'Events', desc: 'Discover and RSVP to upcoming alumni events.', href: '/events', icon: CalendarDays },
            ].map((item) => (
              <Link key={item.href} to={item.href}>
                <Card className="card-elevated h-full transition-all hover:border-primary/40">
                  <CardContent className="p-6">
                    <item.icon className="mb-3 h-8 w-8 text-primary" />
                    <h3 className="font-heading text-lg font-semibold">{item.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{item.desc}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

import { useEffect, useState, useCallback } from 'react';
import { usersApi, connectionsApi, type User, type Connection } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, MapPin, Briefcase, GraduationCap, UserPlus, Check } from 'lucide-react';
import { toast } from 'sonner';

const DEPARTMENTS = ['Computer Science', 'Electrical Engineering', 'Mechanical Engineering', 'Business Administration', 'Data Science', 'Civil Engineering'];

export default function Directory() {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [loading, setLoading] = useState(true);
  const [connections, setConnections] = useState<Connection[]>([]);

  const fetchDirectory = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page, limit: 12 };
      if (search) params.search = search;
      if (department && department !== 'all') params.department = department;
      const res = await usersApi.getDirectory(params);
      setUsers(res.users);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, department]);

  useEffect(() => { fetchDirectory(); }, [fetchDirectory]);

  useEffect(() => {
    connectionsApi.getMy().then(setConnections).catch(() => {});
  }, []);

  const getConnectionStatus = (userId: string) => {
    const conn = connections.find(c =>
      c.requester._id === userId || c.recipient._id === userId
    );
    return conn?.status;
  };

  const handleConnect = async (userId: string) => {
    try {
      const conn = await connectionsApi.request(userId);
      setConnections(prev => [...prev, conn]);
      toast.success('Connection request sent!');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 animate-fade-in">
          <h1 className="font-heading text-3xl font-bold">Alumni Directory</h1>
          <p className="mt-1 text-muted-foreground">{total} alumni in our community</p>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row animate-fade-in">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, company, department..."
              className="pl-10"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <Select value={department} onValueChange={(v) => { setDepartment(v); setPage(1); }}>
            <SelectTrigger className="w-full sm:w-56">
              <SelectValue placeholder="All Departments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="mx-auto mb-3 h-16 w-16 rounded-full bg-muted" />
                  <div className="mx-auto mb-2 h-4 w-32 rounded bg-muted" />
                  <div className="mx-auto h-3 w-24 rounded bg-muted" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 animate-fade-in">
            {users.filter(u => u._id !== user?.id).map((u) => {
              const status = getConnectionStatus(u._id);
              return (
                <Card key={u._id} className="card-elevated text-center">
                  <CardContent className="p-6">
                    <Avatar className="mx-auto mb-3 h-16 w-16">
                      <AvatarImage src={u.avatarUrl} />
                      <AvatarFallback className="text-lg font-bold bg-primary/10 text-primary">
                        {u.fullName?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="font-heading font-semibold text-sm">{u.fullName}</h3>
                    {u.jobTitle && (
                      <p className="mt-0.5 flex items-center justify-center gap-1 text-xs text-muted-foreground">
                        <Briefcase className="h-3 w-3" /> {u.jobTitle}
                      </p>
                    )}
                    {u.currentCompany && (
                      <p className="text-xs text-primary font-medium">{u.currentCompany}</p>
                    )}
                    <div className="mt-2 flex flex-wrap justify-center gap-1">
                      {u.department && <Badge variant="secondary" className="text-xs">{u.department}</Badge>}
                      {u.graduationYear && (
                        <Badge variant="outline" className="text-xs">
                          <GraduationCap className="mr-1 h-3 w-3" />{u.graduationYear}
                        </Badge>
                      )}
                    </div>
                    {u.location && (
                      <p className="mt-2 flex items-center justify-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" /> {u.location}
                      </p>
                    )}
                    <Button
                      size="sm"
                      variant={status === 'accepted' ? 'secondary' : status === 'pending' ? 'outline' : 'default'}
                      className="mt-4 w-full text-xs"
                      disabled={!!status}
                      onClick={() => !status && handleConnect(u._id)}
                    >
                      {status === 'accepted' ? <><Check className="mr-1 h-3 w-3" /> Connected</> :
                       status === 'pending' ? 'Pending...' :
                       <><UserPlus className="mr-1 h-3 w-3" /> Connect</>}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex justify-center gap-2">
            <Button variant="outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
            <span className="flex items-center px-4 text-sm text-muted-foreground">Page {page} of {totalPages}</span>
            <Button variant="outline" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
          </div>
        )}
      </main>
    </div>
  );
}

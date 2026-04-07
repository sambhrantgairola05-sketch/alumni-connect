import { useEffect, useState } from 'react';
import { jobsApi, type Job } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Briefcase, MapPin, ExternalLink, Plus, Search, Loader2, Building2, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow } from 'date-fns';

const JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote'];
const TYPE_COLORS: Record<string, string> = {
  'Full-time': 'bg-green-100 text-green-800',
  'Internship': 'bg-blue-100 text-blue-800',
  'Remote': 'bg-purple-100 text-purple-800',
  'Part-time': 'bg-amber-100 text-amber-800',
  'Contract': 'bg-orange-100 text-orange-800',
};

const EMPTY_FORM = { title: '', company: '', location: '', type: 'Full-time', description: '', applyLink: '' };

export default function Jobs() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editJob, setEditJob] = useState<Job | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { approved: 'true' };
      if (search) params.search = search;
      if (typeFilter && typeFilter !== 'all') params.type = typeFilter;
      const data = await jobsApi.getAll(params);
      setJobs(data);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJobs(); }, [search, typeFilter]);

  const openCreate = () => { setEditJob(null); setForm(EMPTY_FORM); setOpen(true); };
  const openEdit = (job: Job) => {
    setEditJob(job);
    setForm({ title: job.title, company: job.company, location: job.location || '', type: job.type || 'Full-time', description: job.description || '', applyLink: job.applyLink || '' });
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editJob) {
        const updated = await jobsApi.update(editJob._id, form);
        setJobs(prev => prev.map(j => j._id === updated._id ? updated : j));
        toast.success('Job updated!');
      } else {
        const job = await jobsApi.create(form);
        setJobs(prev => [job, ...prev]);
        toast.success('Job posted!');
      }
      setOpen(false);
      setForm(EMPTY_FORM);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await jobsApi.delete(id);
      setJobs(prev => prev.filter(j => j._id !== id));
      toast.success('Job deleted.');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const canManage = (job: Job) => user?.role === 'admin' || job.postedBy?._id === (user as any)?.id;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between animate-fade-in">
          <div>
            <h1 className="font-heading text-3xl font-bold">Job Board</h1>
            <p className="mt-1 text-muted-foreground">{jobs.length} opportunities posted by alumni</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" onClick={openCreate}><Plus className="h-4 w-4" />Post a Job</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader><DialogTitle>{editJob ? 'Edit Job' : 'Post a Job / Internship'}</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2 col-span-2">
                    <Label>Job Title *</Label>
                    <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required placeholder="Software Engineer" />
                  </div>
                  <div className="space-y-2">
                    <Label>Company *</Label>
                    <Input value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} required placeholder="Google" />
                  </div>
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="Bangalore / Remote" />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>Job Type</Label>
                    <Select value={form.type} onValueChange={v => setForm(f => ({ ...f, type: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{JOB_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>Description</Label>
                    <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label>Apply Link</Label>
                    <Input value={form.applyLink} onChange={e => setForm(f => ({ ...f, applyLink: e.target.value }))} placeholder="https://..." />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button type="submit" disabled={submitting} className="flex-1">
                    {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} {editJob ? 'Save Changes' : 'Post Job'}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row animate-fade-in">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search jobs, companies..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {JOB_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : jobs.length === 0 ? (
          <div className="py-20 text-center text-muted-foreground">
            <Briefcase className="mx-auto mb-4 h-12 w-12 opacity-30" />
            <p>No jobs found. Post the first opportunity!</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 animate-fade-in">
            {jobs.map(job => (
              <Card key={job._id} className="card-elevated flex flex-col">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <CardTitle className="text-base leading-tight truncate">{job.title}</CardTitle>
                      <div className="mt-1 flex items-center gap-1 text-sm font-medium text-primary">
                        <Building2 className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{job.company}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${TYPE_COLORS[job.type || 'Full-time'] || ''}`}>
                        {job.type}
                      </span>
                      {canManage(job) && (
                        <>
                          <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-primary" onClick={() => openEdit(job)}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-destructive">
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Job?</AlertDialogTitle>
                                <AlertDialogDescription>This will permanently remove "{job.title}" from the board.</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(job._id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col gap-3">
                  {job.location && (
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 shrink-0" /> {job.location}
                    </div>
                  )}
                  {job.description && <p className="text-sm text-muted-foreground line-clamp-3">{job.description}</p>}
                  <div className="mt-auto flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}</span>
                    {job.applyLink && (
                      <Button size="sm" variant="outline" className="gap-1 text-xs" asChild>
                        <a href={job.applyLink} target="_blank" rel="noopener noreferrer">
                          Apply <ExternalLink className="h-3 w-3" />
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

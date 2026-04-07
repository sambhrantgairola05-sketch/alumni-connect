import { useEffect, useState } from 'react';
import { announcementsApi, type Announcement } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Megaphone, Plus, Trash2, Pencil, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

export default function Announcements() {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState<Announcement | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ title: '', content: '' });

  useEffect(() => {
    announcementsApi.getAll().then(setAnnouncements).finally(() => setLoading(false));
  }, []);

  const openCreate = () => { setEditItem(null); setForm({ title: '', content: '' }); setOpen(true); };
  const openEdit = (a: Announcement) => { setEditItem(a); setForm({ title: a.title, content: a.content }); setOpen(true); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editItem) {
        const updated = await announcementsApi.update(editItem._id, form);
        setAnnouncements(prev => prev.map(a => a._id === updated._id ? updated : a));
        toast.success('Announcement updated!');
      } else {
        const a = await announcementsApi.create(form);
        setAnnouncements(prev => [a, ...prev]);
        toast.success('Announcement posted!');
      }
      setOpen(false);
      setForm({ title: '', content: '' });
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await announcementsApi.delete(id);
      setAnnouncements(prev => prev.filter(a => a._id !== id));
      toast.success('Announcement deleted.');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto max-w-3xl px-4 py-8">
        <div className="mb-8 flex items-center justify-between animate-fade-in">
          <div>
            <h1 className="font-heading text-3xl font-bold">Announcements</h1>
            <p className="mt-1 text-muted-foreground">Official updates from the alumni team</p>
          </div>
          {user?.role === 'admin' && (
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2" onClick={openCreate}><Plus className="h-4 w-4" />Post</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader><DialogTitle>{editItem ? 'Edit Announcement' : 'New Announcement'}</DialogTitle></DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Title *</Label>
                    <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required placeholder="Announcement title..." />
                  </div>
                  <div className="space-y-2">
                    <Label>Content *</Label>
                    <Textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} required rows={5} placeholder="Write your announcement..." />
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" disabled={submitting} className="flex-1">
                      {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} {editItem ? 'Save Changes' : 'Post Announcement'}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : announcements.length === 0 ? (
          <div className="py-20 text-center text-muted-foreground">
            <Megaphone className="mx-auto mb-4 h-12 w-12 opacity-30" />
            <p>No announcements yet.</p>
          </div>
        ) : (
          <div className="space-y-4 animate-fade-in">
            {announcements.map((a, idx) => (
              <Card key={a._id} className="card-elevated animate-fade-in" style={{ animationDelay: `${idx * 60}ms` }}>
                <div className="h-1.5 rounded-t-lg bg-gradient-to-r from-primary to-secondary" />
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg leading-snug flex-1">{a.title}</CardTitle>
                    {user?.role === 'admin' && (
                      <div className="flex items-center gap-1 shrink-0">
                        <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-primary" onClick={() => openEdit(a)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Announcement?</AlertDialogTitle>
                              <AlertDialogDescription>This will permanently delete "{a.title}".</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(a._id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">{a.content}</p>
                  <div className="flex items-center gap-3 border-t pt-3">
                    <Avatar className="h-7 w-7">
                      <AvatarImage src={a.createdBy?.avatarUrl} />
                      <AvatarFallback className="text-xs">{a.createdBy?.fullName?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-xs font-medium">{a.createdBy?.fullName}</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(a.createdAt), 'PPP')}</p>
                    </div>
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

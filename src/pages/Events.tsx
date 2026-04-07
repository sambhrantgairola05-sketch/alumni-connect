import { useEffect, useState } from 'react';
import { eventsApi, type Event } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { CalendarDays, MapPin, Users, Plus, Clock, Loader2, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

const EMPTY_FORM = { title: '', description: '', eventDate: '', location: '', bannerUrl: '' };

export default function Events() {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editEvent, setEditEvent] = useState<Event | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchEvents = async () => {
    try {
      const data = await eventsApi.getAll(true);
      setEvents(data);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEvents(); }, []);

  const openCreate = () => { setEditEvent(null); setForm(EMPTY_FORM); setOpen(true); };
  const openEdit = (ev: Event) => {
    setEditEvent(ev);
    // Format date for datetime-local input (YYYY-MM-DDTHH:MM)
    const d = new Date(ev.eventDate);
    const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    setForm({ title: ev.title, description: ev.description || '', eventDate: local, location: ev.location || '', bannerUrl: ev.bannerUrl || '' });
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.eventDate) { toast.error('Title and date are required'); return; }
    setSubmitting(true);
    try {
      if (editEvent) {
        const updated = await eventsApi.update(editEvent._id, form);
        setEvents(prev => prev.map(ev => ev._id === updated._id ? updated : ev));
        toast.success('Event updated!');
      } else {
        const event = await eventsApi.create(form);
        setEvents(prev => [event, ...prev]);
        toast.success('Event created!');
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
      await eventsApi.delete(id);
      setEvents(prev => prev.filter(ev => ev._id !== id));
      toast.success('Event deleted.');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const handleRSVP = async (eventId: string) => {
    try {
      const res = await eventsApi.rsvp(eventId);
      setEvents(prev => prev.map(e => e._id === eventId ? { ...e, attendees: res.attendees } : e));
      toast.success(res.attending ? 'RSVP confirmed!' : 'RSVP cancelled.');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const canManage = (ev: Event) => user?.role === 'admin' || ev.createdBy?._id === (user as any)?.id;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between animate-fade-in">
          <div>
            <h1 className="font-heading text-3xl font-bold">Events</h1>
            <p className="mt-1 text-muted-foreground">Upcoming alumni events and gatherings</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" onClick={openCreate}><Plus className="h-4 w-4" />Create Event</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader><DialogTitle>{editEvent ? 'Edit Event' : 'Create New Event'}</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label>Event Title *</Label>
                  <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required placeholder="Annual Alumni Meetup" />
                </div>
                <div className="space-y-2">
                  <Label>Date & Time *</Label>
                  <Input type="datetime-local" value={form.eventDate} onChange={e => setForm(f => ({ ...f, eventDate: e.target.value }))} required />
                </div>
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="Venue or Online" />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} />
                </div>
                <div className="pt-2 flex gap-2">
                  <Button type="submit" disabled={submitting} className="flex-1">
                    {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} {editEvent ? 'Save Changes' : 'Submit Event'}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
        ) : events.length === 0 ? (
          <div className="py-20 text-center text-muted-foreground">
            <CalendarDays className="mx-auto mb-4 h-12 w-12 opacity-30" />
            <p>No upcoming events. Be the first to create one!</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 animate-fade-in">
            {events.map(event => {
              const isAttending = event.attendees.includes(user?.id || '');
              const isPast = new Date(event.eventDate) < new Date();
              return (
                <Card key={event._id} className="card-elevated flex flex-col">
                  <div className="h-2 rounded-t-lg bg-gradient-to-r from-primary to-secondary" />
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base leading-tight flex-1">{event.title}</CardTitle>
                      <div className="flex items-center gap-1 shrink-0">
                        {isAttending && <Badge variant="default" className="text-xs">Attending</Badge>}
                        {isPast && <Badge variant="secondary" className="text-xs">Past</Badge>}
                        {canManage(event) && (
                          <>
                            <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-primary" onClick={() => openEdit(event)}>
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
                                  <AlertDialogTitle>Delete Event?</AlertDialogTitle>
                                  <AlertDialogDescription>This will permanently remove "{event.title}".</AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(event._id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col gap-3">
                    {event.description && <p className="text-sm text-muted-foreground line-clamp-2">{event.description}</p>}
                    <div className="space-y-1.5 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                        {format(new Date(event.eventDate), 'PPP p')}
                      </div>
                      {event.location && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5 shrink-0" /> {event.location}
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Users className="h-3.5 w-3.5 shrink-0" /> {event.attendees.length} attending
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant={isAttending ? 'secondary' : 'default'}
                      className="mt-auto w-full"
                      disabled={isPast}
                      onClick={() => handleRSVP(event._id)}
                    >
                      {isAttending ? 'Cancel RSVP' : 'RSVP'}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}

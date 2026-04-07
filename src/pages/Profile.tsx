import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { usersApi, type User } from '@/lib/api';
import Navbar from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Loader2, Save, User as UserIcon, Briefcase, MapPin, GraduationCap, Linkedin } from 'lucide-react';
import { toast } from 'sonner';

export default function Profile() {
  const { user: authUser, logout } = useAuth();
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: '', bio: '', graduationYear: '', department: '', degree: '',
    currentCompany: '', jobTitle: '', location: '', linkedinUrl: '', avatarUrl: '', isPublic: true,
  });

  useEffect(() => {
    usersApi.getMe().then((u) => {
      setProfile(u);
      setForm({
        fullName: u.fullName || '',
        bio: u.bio || '',
        graduationYear: u.graduationYear?.toString() || '',
        department: u.department || '',
        degree: u.degree || '',
        currentCompany: u.currentCompany || '',
        jobTitle: u.jobTitle || '',
        location: u.location || '',
        linkedinUrl: u.linkedinUrl || '',
        avatarUrl: u.avatarUrl || '',
        isPublic: u.isPublic ?? true,
      });
    }).finally(() => setLoading(false));
  }, []);

  const set = (key: string, val: string | boolean) => setForm(f => ({ ...f, [key]: val }));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await usersApi.updateMe({
        ...form,
        graduationYear: form.graduationYear ? Number(form.graduationYear) : undefined,
      });
      setProfile(updated);
      toast.success('Profile updated!');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex min-h-screen items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto max-w-4xl px-4 py-8">
        <div className="mb-8 flex items-center justify-between animate-fade-in">
          <div>
            <h1 className="font-heading text-3xl font-bold">My Profile</h1>
            <p className="mt-1 text-muted-foreground">Manage your alumni profile and visibility</p>
          </div>
          <Badge variant={authUser?.role === 'admin' ? 'default' : 'secondary'} className="capitalize">
            {authUser?.role}
          </Badge>
        </div>

        {/* Avatar Preview */}
        <Card className="mb-6 card-elevated animate-fade-in">
          <CardContent className="flex items-center gap-4 p-6">
            <Avatar className="h-20 w-20">
              <AvatarImage src={form.avatarUrl} />
              <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                {form.fullName?.charAt(0) || authUser?.fullName?.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="font-heading text-xl font-semibold">{form.fullName || 'Your Name'}</h2>
              {form.jobTitle && <p className="text-muted-foreground">{form.jobTitle} {form.currentCompany && `at ${form.currentCompany}`}</p>}
              {form.location && <p className="flex items-center gap-1 text-sm text-muted-foreground mt-1"><MapPin className="h-3 w-3" />{form.location}</p>}
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.isPublic} onCheckedChange={(v) => set('isPublic', v)} id="public-toggle" />
              <Label htmlFor="public-toggle" className="text-sm">{form.isPublic ? 'Public' : 'Private'}</Label>
            </div>
          </CardContent>
        </Card>

        <form onSubmit={handleSave} className="space-y-6 animate-slide-in-right">
          {/* Personal Info */}
          <Card className="card-elevated">
            <CardHeader><CardTitle className="flex items-center gap-2"><UserIcon className="h-5 w-5 text-primary" />Personal Information</CardTitle></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label>Full Name</Label>
                <Input value={form.fullName} onChange={e => set('fullName', e.target.value)} required />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Bio</Label>
                <Textarea value={form.bio} onChange={e => set('bio', e.target.value)} rows={3} placeholder="Tell us about yourself..." />
              </div>
              <div className="space-y-2">
                <Label>Avatar URL</Label>
                <Input value={form.avatarUrl} onChange={e => set('avatarUrl', e.target.value)} placeholder="https://..." />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />Location</Label>
                <Input value={form.location} onChange={e => set('location', e.target.value)} placeholder="City, Country" />
              </div>
            </CardContent>
          </Card>

          {/* Education */}
          <Card className="card-elevated">
            <CardHeader><CardTitle className="flex items-center gap-2"><GraduationCap className="h-5 w-5 text-primary" />Education</CardTitle></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>Graduation Year</Label>
                <Input type="number" value={form.graduationYear} onChange={e => set('graduationYear', e.target.value)} placeholder="2020" min="1950" max="2030" />
              </div>
              <div className="space-y-2">
                <Label>Department</Label>
                <Input value={form.department} onChange={e => set('department', e.target.value)} placeholder="Computer Science" />
              </div>
              <div className="space-y-2">
                <Label>Degree</Label>
                <Input value={form.degree} onChange={e => set('degree', e.target.value)} placeholder="B.Tech, M.Tech..." />
              </div>
            </CardContent>
          </Card>

          {/* Professional */}
          <Card className="card-elevated">
            <CardHeader><CardTitle className="flex items-center gap-2"><Briefcase className="h-5 w-5 text-primary" />Professional</CardTitle></CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Job Title</Label>
                <Input value={form.jobTitle} onChange={e => set('jobTitle', e.target.value)} placeholder="Software Engineer" />
              </div>
              <div className="space-y-2">
                <Label>Current Company</Label>
                <Input value={form.currentCompany} onChange={e => set('currentCompany', e.target.value)} placeholder="Google" />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label className="flex items-center gap-1"><Linkedin className="h-3.5 w-3.5" />LinkedIn URL</Label>
                <Input value={form.linkedinUrl} onChange={e => set('linkedinUrl', e.target.value)} placeholder="https://linkedin.com/in/yourprofile" />
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button type="submit" disabled={saving} className="gap-2">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Changes
            </Button>
            <Button type="button" variant="outline" onClick={logout}>Logout</Button>
          </div>
        </form>
      </main>
    </div>
  );
}

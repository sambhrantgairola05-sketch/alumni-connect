import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Users, Briefcase, CalendarDays, MessageSquare, Megaphone, LayoutDashboard, User, LogOut, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLocation } from 'react-router-dom';

function AlumniLogo() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="AlumniConnect logo">
      <circle cx="16" cy="16" r="16" fill="hsl(224 78% 33%)" />
      <path d="M16 7L8 11v5c0 4.4 3.4 8.5 8 9.5 4.6-1 8-5.1 8-9.5v-5L16 7z" fill="white" fillOpacity="0.15" stroke="white" strokeWidth="1.2" strokeLinejoin="round"/>
      <path d="M9 13.5l7-3.5 7 3.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="13" y="14" width="6" height="5" rx="1" fill="white" fillOpacity="0.9"/>
      <path d="M23 13.5v4" stroke="white" strokeWidth="1.4" strokeLinecap="round"/>
      <circle cx="23" cy="18.5" r="1" fill="white"/>
    </svg>
  );
}

const navLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/directory', label: 'Directory', icon: Users },
  { to: '/jobs', label: 'Jobs', icon: Briefcase },
  { to: '/events', label: 'Events', icon: CalendarDays },
  { to: '/messages', label: 'Messages', icon: MessageSquare },
  { to: '/announcements', label: 'Announcements', icon: Megaphone },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  const NavItem = ({ to, label, icon: Icon }: { to: string; label: string; icon: any }) => (
    <Link
      to={to}
      onClick={() => setOpen(false)}
      className={cn(
        'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
        location.pathname === to
          ? 'bg-primary/10 text-primary'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
      )}
    >
      <Icon className="h-4 w-4" /> {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-heading text-lg font-bold text-primary">
          <AlumniLogo /> AlumniConnect
        </Link>

        {/* Desktop Nav */}
        {user && (
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map(l => <NavItem key={l.to} {...l} />)}
          </nav>
        )}

        {/* Right Side */}
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 rounded-full p-0">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={user.avatarUrl} />
                      <AvatarFallback className="bg-primary/10 text-primary font-bold">
                        {user.fullName?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <div className="px-3 py-2">
                    <p className="text-sm font-medium truncate">{user.fullName}</p>
                    <p className="text-xs text-muted-foreground truncate capitalize">{user.role}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild><Link to="/profile" className="cursor-pointer"><User className="mr-2 h-4 w-4" />My Profile</Link></DropdownMenuItem>
                  {user.role === 'admin' && (
                    <DropdownMenuItem asChild><Link to="/admin" className="cursor-pointer"><Shield className="mr-2 h-4 w-4" />Admin Panel</Link></DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Mobile Menu */}
              <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden"><Menu className="h-5 w-5" /></Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64 pt-10">
                  <div className="flex flex-col gap-1">
                    {navLinks.map(l => <NavItem key={l.to} {...l} />)}
                    {user.role === 'admin' && (
                      <NavItem to="/admin" label="Admin Panel" icon={Shield} />
                    )}
                  </div>
                </SheetContent>
              </Sheet>
            </>
          ) : (
            <Button asChild size="sm"><Link to="/auth">Sign In</Link></Button>
          )}
        </div>
      </div>
    </header>
  );
}

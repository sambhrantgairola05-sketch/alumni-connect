import { GraduationCap } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="container py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="flex items-center gap-2 font-heading text-lg font-bold text-primary">
              <GraduationCap className="h-6 w-6" />
              AlumniConnect
            </Link>
            <p className="text-sm text-muted-foreground">
              Building lifelong professional networks for alumni worldwide.
            </p>
          </div>
          <div>
            <h4 className="mb-3 font-heading text-sm font-semibold">Platform</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/directory" className="hover:text-foreground">Directory</Link></li>
              <li><Link to="/jobs" className="hover:text-foreground">Jobs</Link></li>
              <li><Link to="/events" className="hover:text-foreground">Events</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 font-heading text-sm font-semibold">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><span>About Us</span></li>
              <li><span>Contact</span></li>
              <li><span>Privacy Policy</span></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 font-heading text-sm font-semibold">Connect</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><span>Twitter</span></li>
              <li><span>LinkedIn</span></li>
              <li><span>Facebook</span></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t pt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} AlumniConnect. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

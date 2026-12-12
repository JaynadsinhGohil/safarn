import { ForgotPasswordForm } from '@/components/features/auth/ForgotPasswordForm';
import { PlaneTakeoff } from 'lucide-react';
import { Link } from 'react-router-dom';

export function ForgotPassword() {
  return (
    <div className="min-h-screen bg-background relative flex items-center justify-center p-4">
      {/* Decorative Background */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-to-b from-primary/10 to-transparent rounded-full blur-3xl opacity-50 animate-pulse" />
        <div className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-gradient-to-t from-blue-500/10 to-transparent rounded-full blur-3xl opacity-50" />
      </div>

      <div className="z-10 w-full">
        <Link to="/" className="absolute top-6 left-6 flex items-center gap-2 text-foreground/80 hover:text-foreground transition-colors group">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            <PlaneTakeoff className="w-5 h-5 text-primary" />
          </div>
          <span className="font-heading font-bold text-xl tracking-tight hidden sm:block">Safarn</span>
        </Link>
        <ForgotPasswordForm />
      </div>
    </div>
  );
}

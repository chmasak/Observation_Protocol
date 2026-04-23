import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';

export default function PageNotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <div className="inline-flex items-center gap-2 border border-accent/30 bg-accent/5 px-4 py-1.5 mb-6">
          <AlertTriangle className="w-3.5 h-3.5 text-accent" />
          <span className="font-mono text-xs text-accent tracking-widest">ERROR 404</span>
        </div>
        <h1 className="font-mono text-3xl font-bold text-foreground mb-2">SIGNAL LOST</h1>
        <p className="font-mono text-xs text-muted-foreground mb-8">
          The requested observation feed could not be located.
          This sector may have been redacted.
        </p>
        <Link to="/">
          <button className="font-mono text-xs tracking-widest uppercase px-8 py-3 border border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground transition-all">
            Return to Base
          </button>
        </Link>
      </div>
    </div>
  );
}
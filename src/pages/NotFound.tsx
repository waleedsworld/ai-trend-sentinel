import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Compass, Home } from "lucide-react";

const NotFound = () => {
  return (
    <div className="min-h-screen flex w-full items-center justify-center bg-background text-foreground p-6">
      <div className="max-w-md w-full text-center animate-fade-in">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Compass className="h-8 w-8" />
        </div>
        <h1 className="text-6xl font-bold text-primary">404</h1>
        <p className="mt-3 text-lg font-medium">This trade route doesn&apos;t exist</p>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you were charting has drifted off the map. Let&apos;s get you back to the dashboard.
        </p>
        <Button asChild className="mt-6">
          <Link to="/">
            <Home className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;

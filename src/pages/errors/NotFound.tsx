import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import lostIllustration from '@/assets/illustrations/lost-404.png';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background page-enter">
      <div className="text-center">
        <img src={lostIllustration} alt="Lost person" className="mx-auto mb-6 w-60 h-60 object-contain" />
        <h1 className="mb-4 text-6xl font-bold text-foreground">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">Oops! Looks like you're lost</p>
        <a href="/" className="text-primary font-medium underline hover:text-primary/90">
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;

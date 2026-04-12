import { useState, useEffect } from 'react';

type Route = {
  path: string;
  component: React.ComponentType;
};

type UseRouterReturn = {
  currentPath: string;
  navigate: (path: string) => void;
  params: Record<string, string>;
};

export function useRouter(routes: Route[]): UseRouterReturn {
  const [currentPath, setCurrentPath] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    return hash || '/';
  });
  const [params, setParams] = useState<Record<string, string>>({});

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '') || '/';
      setCurrentPath(hash);
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    // Find matching route and extract params
    for (const route of routes) {
      const pattern = route.path.replace(/:/g, '([^/]+)');
      const regex = new RegExp(`^${pattern}$`);
      const match = currentPath.match(regex);

      if (match) {
        const paramNames = (route.path.match(/:/g) || []).map((_, i) =>
          (route.path.match(/:\w+/g) || [])[i]?.slice(1) || `param${i}`
        );
        const extractedParams: Record<string, string> = {};
        paramNames.forEach((name, i) => {
          extractedParams[name] = match[i + 1] || '';
        });
        setParams(extractedParams);
        return;
      }
    }
    setParams({});
  }, [currentPath, routes]);

  const navigate = (path: string) => {
    window.location.hash = path;
  };

  return { currentPath, navigate, params };
}

export function Router({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

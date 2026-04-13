import { useEffect, useMemo, useState } from 'react';

export type RouteDefinition = {
  path: string;
};

type UseRouterReturn = {
  currentPath: string;
  navigate: (path: string) => void;
  params: Record<string, string>;
};

export function matchRoute(routePath: string, currentPath: string): boolean {
  const pattern = routePath.replace(/:(\w+)/g, '([^/]+)');
  const regex = new RegExp(`^${pattern}$`);
  return regex.test(currentPath);
}

export function extractRouteParams(
  routePath: string,
  currentPath: string
): Record<string, string> {
  const pattern = routePath.replace(/:(\w+)/g, '([^/]+)');
  const regex = new RegExp(`^${pattern}$`);
  const match = currentPath.match(regex);

  if (!match) return {};

  const paramNames = (routePath.match(/:\w+/g) || []).map((name) =>
    name.slice(1)
  );

  return paramNames.reduce<Record<string, string>>((acc, name, index) => {
    acc[name] = match[index + 1] || '';
    return acc;
  }, {});
}

export function useRouter(routes: RouteDefinition[]): UseRouterReturn {
  const [currentPath, setCurrentPath] = useState(() => {
    // Handle both hash-based URLs (legacy) and path-based URLs
    // Path-based: /clients, /permits/device/123
    // Hash-based legacy: #/clients, #/permits/device/123
    const hash = window.location.hash.replace('#', '');
    const pathname = window.location.pathname.replace(/^\//, '/') || '/';
    return hash || pathname;
  });

  useEffect(() => {
    const handlePopState = () => {
      const path =
        window.location.hash.replace('#', '') ||
        window.location.pathname.replace(/^\//, '/') ||
        '/';
      setCurrentPath(path || '/');
    };

    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as Element).closest('a');
      if (!target) return;
      const href = target.getAttribute('href');
      if (!href || href.startsWith('http') || href.startsWith('mailto')) return;
      if (href === '#' || href.startsWith('#')) return;
      e.preventDefault();
      const normalizedPath = href.startsWith('/') ? href : `/${href}`;
      window.history.pushState(null, '', normalizedPath);
      setCurrentPath(normalizedPath);
    };

    window.addEventListener('popstate', handlePopState);
    document.addEventListener('click', handleAnchorClick);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('click', handleAnchorClick);
    };
  }, []);

  const params = useMemo(() => {
    const matchedRoute = routes.find((route) =>
      matchRoute(route.path, currentPath)
    );
    return matchedRoute
      ? extractRouteParams(matchedRoute.path, currentPath)
      : {};
  }, [currentPath, routes]);

  const navigate = (path: string) => {
    // Best practice: pushState for SPA navigation without page reload
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    window.history.pushState(null, '', normalizedPath);
    setCurrentPath(normalizedPath);
  };

  return { currentPath, navigate, params };
}

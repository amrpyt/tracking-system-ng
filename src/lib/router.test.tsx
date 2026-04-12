import { describe, it, expect } from 'vitest';

// Test pure routing functions
// Re-implement for unit testing without React

type Route = { path: string };

function matchRoute(routePath: string, currentPath: string): boolean {
  const pattern = routePath.replace(/:(\w+)/g, '([^/]+)');
  const regex = new RegExp(`^${pattern}$`);
  return regex.test(currentPath);
}

function extractParams(routePath: string, currentPath: string): Record<string, string> {
  const pattern = routePath.replace(/:(\w+)/g, '([^/]+)');
  const regex = new RegExp(`^${pattern}$`);
  const match = currentPath.match(regex);

  if (!match) return {};

  const paramNames = (routePath.match(/:\w+/g) || []).map((p: string) => p.slice(1));
  const params: Record<string, string> = {};
  paramNames.forEach((name: string, i: number) => {
    params[name] = match[i + 1] || '';
  });
  return params;
}

describe('Router', () => {
  describe('matchRoute', () => {
    it('should match exact paths', () => {
      expect(matchRoute('/clients', '/clients')).toBe(true);
      expect(matchRoute('/permits', '/permits')).toBe(true);
    });

    it('should not match different paths', () => {
      expect(matchRoute('/clients', '/permits')).toBe(false);
      expect(matchRoute('/clients', '/client')).toBe(false);
    });

    it('should match paths with params', () => {
      expect(matchRoute('/clients/:id', '/clients/123')).toBe(true);
      expect(matchRoute('/permits/:id', '/permits/abc')).toBe(true);
    });

    it('should not match paths with wrong param count', () => {
      expect(matchRoute('/clients/:id', '/clients/123/extra')).toBe(false);
    });

    it('should match root path', () => {
      expect(matchRoute('/', '/')).toBe(true);
    });
  });

  describe('extractParams', () => {
    it('should extract single param', () => {
      const params = extractParams('/clients/:id', '/clients/123');
      expect(params).toEqual({ id: '123' });
    });

    it('should extract multiple params', () => {
      const params = extractParams('/clients/:clientId/permits/:permitId', '/clients/c1/permits/p1');
      expect(params).toEqual({ clientId: 'c1', permitId: 'p1' });
    });

    it('should return empty for non-matching path', () => {
      const params = extractParams('/clients/:id', '/permits/123');
      expect(params).toEqual({});
    });

    it('should extract string params', () => {
      const params = extractParams('/permits/:id', '/permits/abc-123');
      expect(params.id).toBe('abc-123');
    });

    it('should return empty object for no params in route', () => {
      const params = extractParams('/clients', '/clients');
      expect(params).toEqual({});
    });
  });
});
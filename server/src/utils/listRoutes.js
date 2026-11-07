function joinPath(prefix, segment) {
  const left = String(prefix || '').replace(/\/$/, '');
  if (!segment || segment === '/') return left || '/';
  const right = segment.startsWith('/') ? segment : `/${segment}`;
  const joined = `${left}${right}`.replace(/\/{2,}/g, '/');
  return joined || '/';
}

function mountPath(layer) {
  if (typeof layer.path === 'string' && layer.path) return layer.path;
  if (layer.regexp?.fast_slash) return '';
  const source = layer.regexp?.source;
  if (!source || source === '^\\/?(?=\\/|$)') return '';
  let path = source
    .replace(/^\^/, '')
    .replace(/\\\/\?\(\?=\\\/\|\$\)$/, '')
    .replace(/\(\?=\\\/\|\$\)$/, '')
    .replace(/\\\//g, '/')
    .replace(/\$$/, '');
  if (path === '/' || path === '') return '';
  if (!path.startsWith('/')) path = `/${path}`;
  return path.replace(/\/$/, '');
}

export function listExpressRoutes(app) {
  const routes = [];

  function walk(stack, prefix) {
    if (!Array.isArray(stack)) return;
    for (const layer of stack) {
      if (layer.route) {
        const methods = Object.keys(layer.route.methods).filter(
          (method) => layer.route.methods[method] && method !== '_all',
        );
        for (const method of methods) {
          routes.push(`${method.toUpperCase()} ${joinPath(prefix, layer.route.path)}`);
        }
      } else if (layer.name === 'router' && layer.handle?.stack) {
        walk(layer.handle.stack, joinPath(prefix, mountPath(layer)));
      }
    }
  }

  walk(app._router?.stack, '');
  return [...new Set(routes)].sort();
}

export function requiresSessionAuth(routeKey) {
  const [, path] = routeKey.split(' ');
  if (!path) return false;
  return (
    path.startsWith('/api/admin')
    || path.startsWith('/api/auth/me')
    || path.startsWith('/api/auth/verify-email')
    || path === '/api/auth/change-password'
  );
}

export function isNonJsonRoute(routeKey) {
  return (
    routeKey.includes('/documents/') && routeKey.includes('/download')
  );
}

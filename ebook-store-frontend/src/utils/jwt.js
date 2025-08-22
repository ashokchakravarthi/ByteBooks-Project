import  {jwtDecode}  from 'jwt-decode';

export function decodeToken(token) {
  if (!token) return null;
  try { return jwtDecode(token); } catch { return null; }
}

export function isExpired(token) {
  const d = decodeToken(token);
  return d?.exp ? (Date.now() / 1000 > d.exp) : false;
}

export function getRoles(token) {
  const d = decodeToken(token);
  let roles = d?.roles ?? d?.authorities ?? [];
  if (typeof roles === 'string') roles = [roles];
  if (!Array.isArray(roles)) roles = [];

  const scope = d?.scope ?? d?.scopes;
  if (typeof scope === 'string') roles = roles.concat(scope.split(' '));

  return [...new Set(roles)];
}

export function isAdmin(token) {
  const roles = getRoles(token);
  return roles.includes('ADMIN') || roles.includes('ROLE_ADMIN');
}

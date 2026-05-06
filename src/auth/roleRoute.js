export function roleToRoute(role) {
  if (role === 'INVESTOR') return '/investor';
  if (role === 'ADMIN') return '/admin';
  if (role === 'CSD_OPERATOR') return '/csd';
  return '/';
}

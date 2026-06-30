import { Navigate, Location } from 'react-router-dom';
import React from 'react';

const WHITE_LIST = ['/login', '/register', '/forgot-password'];

export function isAuthenticated(): boolean {
  return !!localStorage.getItem('token');
}

export interface GuardProps {
  children: React.ReactNode;
  location?: Location;
}

export function AuthGuard({ children }: GuardProps): React.ReactElement {
  if (!isAuthenticated()) {
    return React.createElement(Navigate, { to: '/login', replace: true });
  }
  return React.createElement(React.Fragment, null, children);
}

export function GuestGuard({ children }: GuardProps): React.ReactElement {
  if (isAuthenticated()) {
    return React.createElement(Navigate, { to: '/', replace: true });
  }
  return React.createElement(React.Fragment, null, children);
}

export function isWhitelisted(pathname: string): boolean {
  return WHITE_LIST.some((route) => pathname.startsWith(route));
}

export function checkAuth(pathname: string): { needLogin: boolean; needRedirect: boolean } {
  const authenticated = isAuthenticated();
  const whitelisted = isWhitelisted(pathname);

  if (!authenticated && !whitelisted) {
    return { needLogin: true, needRedirect: false };
  }

  if (authenticated && whitelisted) {
    return { needLogin: false, needRedirect: true };
  }

  return { needLogin: false, needRedirect: false };
}

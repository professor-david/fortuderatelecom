import { useLocation } from 'react-router-dom';
import { NavListProps } from '../components/nav-section/types';

// ----------------------------------------------------------------------

type ReturnType = {
  active: boolean;
  isExternalLink: boolean;
  hasActiveChild: boolean;
};

export default function useActiveNavigation(data: NavListProps): ReturnType {
  const location = useLocation();
  const pathname = location.pathname;

  // Check if current path is external
  const isExternalLink = data.path?.includes('http') || false;

  // Check if current item is active (skip if path is "#")
  // exact: true avoids parent routes like /documentation matching /documentation/data
  const isCurrentActive =
    data.path !== '#' &&
    (data.exact
      ? pathname === data.path
      : pathname === data.path || pathname.startsWith(`${data.path}/`));

  // Check if any child is active
  const hasActiveChild = data.children ? checkChildrenActive(data.children, pathname) : false;

  // Item is active if it's directly active OR has an active child
  const active = isCurrentActive || hasActiveChild;

  return {
    active,
    isExternalLink,
    hasActiveChild,
  };
}

// Helper function to recursively check if any child is active
function checkChildrenActive(children: NavListProps[], pathname: string): boolean {
  return children.some((child) => {
    // Check if this child is active
    if (child.path !== '#' && pathname.startsWith(child.path || '')) {
      return true;
    }
    
    // Recursively check grandchildren
    if (child.children) {
      return checkChildrenActive(child.children, pathname);
    }
    
    return false;
  });
}

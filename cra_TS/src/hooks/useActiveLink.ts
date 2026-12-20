import { useLocation } from 'react-router-dom';

// ----------------------------------------------------------------------

type ReturnType = {
  active: boolean;
  isExternalLink: boolean;
};

export default function useActiveLink(path: string, deep = true): ReturnType {
  const location = useLocation();
  const pathname = location.pathname;
  const asPath = location.pathname + location.search;

  const checkPath = path.startsWith('#');

  // Don't add trailing slash for better path matching
  const currentPath = path;

  const normalActive =
    (!checkPath && pathname === currentPath) || (!checkPath && asPath === currentPath);

  const deepActive =
    (!checkPath && pathname.startsWith(currentPath)) || (!checkPath && asPath.startsWith(currentPath));

  return {
    active: deep ? deepActive : normalActive,
    isExternalLink: path.includes('http'),
  };
}

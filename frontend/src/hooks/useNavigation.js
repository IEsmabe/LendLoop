import { useCallback, useEffect, useState } from "react";

function getCurrentPath() {
  return window.location.pathname;
}

export default function useNavigation() {
  const [path, setPath] = useState(getCurrentPath);

  const navigate = useCallback((nextPath) => {
    window.history.pushState({}, "", nextPath);
    setPath(getCurrentPath());
  }, []);

  useEffect(() => {
    const handlePopState = () => setPath(getCurrentPath());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  return { path, navigate };
}

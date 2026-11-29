// Preload lazy subpage chunks during idle time or link hover for 0ms transition latency
const prefetched = new Set();

export const prefetchRoute = (path) => {
  if (prefetched.has(path)) return;
  prefetched.add(path);

  if (path === '/tours') {
    import('../pages/ToursPage');
  } else if (path === '/pharaohs') {
    import('../pages/PharaohsPage');
  } else if (path === '/camps') {
    import('../pages/LearningCampsPage');
  } else if (path === '/gallery') {
    import('../pages/GalleryPage');
  } else if (path === '/contact') {
    import('../pages/ContactPage');
  }
};

export const prefetchOnIdle = () => {
  if (typeof window === 'undefined') return;
  // Defer subpage chunk downloads until after initial load & LCP settle (5s delay, staggered)
  const timer = setTimeout(() => {
    const runner = window.requestIdleCallback || ((cb) => setTimeout(cb, 500));
    const routes = ['/tours', '/pharaohs', '/camps', '/gallery', '/contact'];
    let idx = 0;
    const fetchNext = () => {
      if (idx < routes.length) {
        runner(() => {
          prefetchRoute(routes[idx++]);
          setTimeout(fetchNext, 1200); // Stagger each subpage to avoid blocking main thread
        });
      }
    };
    fetchNext();
  }, 5000);
  return () => clearTimeout(timer);
};

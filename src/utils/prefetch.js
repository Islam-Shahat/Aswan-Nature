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
  const runner = window.requestIdleCallback || ((cb) => setTimeout(cb, 1400));
  runner(() => {
    prefetchRoute('/tours');
    prefetchRoute('/pharaohs');
    prefetchRoute('/camps');
    prefetchRoute('/gallery');
    prefetchRoute('/contact');
  });
};

(() => {
  const current = new URL(window.location.href);
  const params = new URLSearchParams(current.search);
  const cleaned = [...params].filter(([name, value]) => name !== "utm_source" || value !== "chatgpt.com");

  if (cleaned.length !== params.size) {
    const search = new URLSearchParams(cleaned).toString();
    const address = current.pathname + (search ? `?${search}` : "") + current.hash;
    window.history.replaceState(window.history.state, "", address);
  }
})();

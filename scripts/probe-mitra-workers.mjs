const endpoints = [
  ["primary", "https://ecat-mitra-api.ecat007.workers.dev"],
  ["standby", "https://ecat-mitra.ecat007.workers.dev"]
];

for (const [name, base] of endpoints) {
  for (const path of ["/health", "/", "/chat"]) {
    const url = base + path;
    try {
      const response = await fetch(url, {
        method: "GET",
        headers: { Origin: "https://e-cat007.github.io" },
        cache: "no-store",
        signal: AbortSignal.timeout(7000)
      });
      const body = await response.text();
      process.stdout.write(
        name + " GET " + path + " -> HTTP " + response.status +
        " · " + body.replace(/\\s+/g, " ").slice(0, 240) + "\n"
      );
    } catch (error) {
      process.stdout.write(name + " GET " + path + " -> " + (error?.message || "network error") + "\n");
    }
  }
}

// Preloaded into each server so that the benchmark can read its CPU usage
process.on('message', message => {
  if (message !== 'cpu-usage') return;

  const { user, system } = process.cpuUsage();
  process.send?.((user + system) / 1000);
});

export function exportToCSV(state) {
  let csv = "Type,ID,Stat1,Stat2\n";

  // Node stats
  for (const [id, node] of Object.entries(state.nodes)) {
    csv += `Node,${id},Generated: ${node.packetsGenerated},Queue: ${node.packetsInQueue.length}\n`;
  }

  // Link stats
  for (const link of state.links) {
    csv += `Link,${link.from}->${link.to},Load: ${link.currentLoad},Capacity: ${link.capacity}\n`;
  }

  // Create blob
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  // Trigger download
  const linkElem = document.createElement("a");
  linkElem.href = url;
  linkElem.download = "network-stats.csv";
  linkElem.click();

  // Cleanup
  URL.revokeObjectURL(url);
}

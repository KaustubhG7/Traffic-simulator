
const express = require("express");
const cors = require("cors");
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

let simulationInterval = null;
let trafficRates = { A: 2, B: 1, C: 1 };
let links = [
  { from: "A", to: "B", capacity: 100 },
  { from: "A", to: "C", capacity: 80 },
  { from: "B", to: "D", capacity: 70 },
  { from: "C", to: "D", capacity: 90 },
  { from: "C", to: "E", capacity: 100 },
  { from: "D", to: "E", capacity: 60 }
];

let networkState = {
  simulationTime: 0,
  isRunning: false,
  links: JSON.parse(JSON.stringify(links)),
  nodes: {},
  packets: [],
  activePaths: []
};

function resetNetwork() {
  networkState.simulationTime = 0;
  networkState.isRunning = false;
  networkState.links = JSON.parse(JSON.stringify(links));
  networkState.packets = [];
  networkState.nodes = {};
  networkState.activePaths = [];

  const nodesSet = new Set();
  links.forEach(link => {
    nodesSet.add(link.from);
    nodesSet.add(link.to);
  });

  for (let node of nodesSet) {
    networkState.nodes[node] = {
      id: node,
      packetsGenerated: 0,
      packetsInQueue: []
    };
  }
}
resetNetwork();

function buildGraph(links) {
  const graph = {};
  for (const { from, to } of links) {
    if (!graph[from]) graph[from] = [];
    graph[from].push(to);
  }
  return graph;
}

function dijkstra(start, end, graph) {
  const distances = {};
  const prev = {};
  const pq = [];

  for (const node in graph) {
    distances[node] = Infinity;
    prev[node] = null;
  }
  distances[start] = 0;
  pq.push({ node: start, cost: 0 });

  while (pq.length > 0) {
    pq.sort((a, b) => a.cost - b.cost);
    const { node: current } = pq.shift();

    if (current === end) break;

    for (const neighbor of graph[current] || []) {
      const alt = distances[current] + 1;
      if (alt < distances[neighbor]) {
        distances[neighbor] = alt;
        prev[neighbor] = current;
        pq.push({ node: neighbor, cost: alt });
      }
    }
  }

  const path = [];
  let u = end;
  while (prev[u]) {
    path.unshift(u);
    u = prev[u];
  }
  if (distances[end] < Infinity) {
    path.unshift(start);
  }
  return path;
}

function simulateStep() {
  networkState.simulationTime += 1;
  networkState.activePaths = [];

  const graph = buildGraph(links);
  for (let node of Object.keys(trafficRates)) {
    let rate = trafficRates[node];
    for (let i = 0; i < rate; i++) {
      const dests = Object.keys(networkState.nodes).filter(n => n !== node);
      const dest = dests[Math.floor(Math.random() * dests.length)];
      const path = dijkstra(node, dest, graph);
      if (path.length === 0) continue;

      networkState.activePaths.push(path);

      const packet = { source: node, dest, path, position: 0, current: node };
      networkState.packets.push(packet);
      networkState.nodes[node].packetsGenerated++;
    }
  }

  const remainingPackets = [];

  for (let packet of networkState.packets) {
    const curr = packet.path[packet.position];
    const next = packet.path[packet.position + 1];
    if (!next) continue;

    const link = networkState.links.find(l => l.from === curr && l.to === next);
    if (link && link.currentLoad < link.capacity) {
      link.currentLoad++;
      packet.position++;
      packet.current = next;
      if (next !== packet.dest) {
        remainingPackets.push(packet);
      }
    } else {
      networkState.nodes[curr].packetsInQueue.push(packet);
    }
  }

  networkState.packets = remainingPackets;

  for (let link of networkState.links) {
    link.currentLoad = 0;
  }
}

app.get("/api/state", (req, res) => res.json(networkState));

app.post("/api/start", (req, res) => {
  if (!networkState.isRunning) {
    simulationInterval = setInterval(simulateStep, 1000);
    networkState.isRunning = true;
  }
  res.sendStatus(200);
});

app.post("/api/pause", (req, res) => {
  clearInterval(simulationInterval);
  networkState.isRunning = false;
  res.sendStatus(200);
});

app.post("/api/reset", (req, res) => {
  clearInterval(simulationInterval);
  resetNetwork();
  res.sendStatus(200);
});

app.post("/api/set-traffic", (req, res) => {
  trafficRates = req.body;
  res.sendStatus(200);
});

app.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`));

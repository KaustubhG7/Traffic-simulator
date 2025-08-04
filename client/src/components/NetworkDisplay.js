import React from "react";
import ForceGraph2D from "react-force-graph-2d";

export default function NetworkDisplay({ nodes, links, activePaths }) {
  const activeLinkSet = new Set();

  if (Array.isArray(activePaths)) {
    for (const path of activePaths) {
      for (let i = 0; i < path.length - 1; i++) {
        activeLinkSet.add(`${path[i]}-${path[i + 1]}`);
      }
    }
  }

  const graphData = {
    nodes: Object.keys(nodes).map((id) => ({ id })),
    links: links.map((link) => ({
      source: link.from,
      target: link.to,
      highlight: activeLinkSet.has(`${link.from}-${link.to}`)
    }))
  };

  return (
    <ForceGraph2D
      graphData={graphData}
      nodeAutoColorBy="id"
      linkDirectionalArrowLength={6}
      linkDirectionalArrowRelPos={1}
      linkWidth={(link) => (link.highlight ? 4 : 1)}
      linkColor={(link) => (link.highlight ? "red" : "#aaa")}
      nodeCanvasObject={(node, ctx, globalScale) => {
        const label = node.id;
        const fontSize = 14 / globalScale;
        ctx.font = `${fontSize}px Sans-Serif`;
        ctx.fillStyle = "#333";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, node.x, node.y);
      }}
    />
  );
}

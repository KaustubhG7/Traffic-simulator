import React from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Tooltip, Legend);

export default function LiveChart({ data }) {
  const chartData = {
    labels: Array.from({ length: data.length }, (_, i) => `T-${data.length - i}`),
    datasets: [
      {
        label: "Active Packets",
        data: data,
        fill: false,
        borderColor: "rgba(75,192,192,1)",
        tension: 0.3,
      },
    ],
  };

  const options = {
    responsive: true,
    scales: {
      y: {
        min: 0,
        title: { display: true, text: "Packets" },
      },
      x: {
        title: { display: true, text: "Seconds Ago" },
      },
    },
  };

  return <Line data={chartData} options={options} />;
}

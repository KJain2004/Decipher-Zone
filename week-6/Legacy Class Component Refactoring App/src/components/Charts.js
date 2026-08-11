import React, { Component } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Bar, Pie } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

class Charts extends Component {
  render() {
    const { hashrateData, issueData, fleetData } = this.props;

    const lineData = {
      labels: hashrateData.labels,
      datasets: [
        {
          label: "Hashrate (EH/s)",
          data: hashrateData.values,
          borderColor: "#16a34a",
          backgroundColor: "rgba(22, 163, 74, 0.1)",
          fill: true,
          tension: 0.4,
          pointRadius: 2,
          pointHoverRadius: 6,
        },
      ],
    };

    const lineOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { maxTicksLimit: 8, color: "#6b7280", font: { size: 11 } },
        },
        y: {
          grid: { color: "rgba(0,0,0,0.05)" },
          ticks: { color: "#6b7280", font: { size: 11 } },
        },
      },
    };

    const barData = {
      labels: issueData.labels,
      datasets: [
        {
          label: "Issues",
          data: issueData.values,
          backgroundColor: [
            "#ef4444",
            "#f97316",
            "#eab308",
            "#3b82f6",
            "#8b5cf6",
            "#14b8a6",
          ],
          borderRadius: 6,
        },
      ],
    };

    const barOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: "#6b7280", font: { size: 11 } },
        },
        y: {
          grid: { color: "rgba(0,0,0,0.05)" },
          ticks: { color: "#6b7280", font: { size: 11 } },
        },
      },
    };

    const pieData = {
      labels: fleetData.labels,
      datasets: [
        {
          data: fleetData.values,
          backgroundColor: ["#16a34a", "#eab308", "#ef4444"],
          borderWidth: 2,
          borderColor: "#ffffff",
        },
      ],
    };

    const pieOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: "#6b7280",
            font: { size: 12 },
            padding: 16,
          },
        },
      },
    };

    return (
      <div className="charts-grid">
        <div className="chart-card chart-card-wide">
          <div className="chart-card-header">
            <h3 className="chart-card-title">Hashrate Over Time</h3>
            <span className="chart-card-sub">Last 30 days</span>
          </div>
          <div className="chart-container">
            <Line data={lineData} options={lineOptions} />
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h3 className="chart-card-title">Issues by Category</h3>
            <span className="chart-card-sub">Current month</span>
          </div>
          <div className="chart-container">
            <Bar data={barData} options={barOptions} />
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <h3 className="chart-card-title">Fleet Status</h3>
            <span className="chart-card-sub">All rigs</span>
          </div>
          <div className="chart-container">
            <Pie data={pieData} options={pieOptions} />
          </div>
        </div>
      </div>
    );
  }
}

export default Charts;
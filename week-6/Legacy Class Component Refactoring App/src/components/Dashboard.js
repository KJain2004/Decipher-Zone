import React, { Component } from "react";
import Header from "./Header";
import Cards from "./Cards";
import Charts from "./Charts";
import AlertsTable from "./AlertsTable";

// API endpoints
const GLOBAL_API = "https://api.coingecko.com/api/v3/global";
const MARKET_API = "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd";
const CHART_API = "https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=30";
const ALERTS_API = "https://jsonplaceholder.typicode.com/posts";

const REFRESH_INTERVAL_MS = 15000; // 15 seconds

// Simulated mining data (derived from real API values)
const MINER_NAMES = [
  "Antminer S19 Pro",
  "Antminer S19 XP",
  "Whatsminer M50S",
  "Avalon A1266",
  "Antminer S21",
  "Whatsminer M60S",
  "Avalon A1366",
  "Antminer T21",
];

const SEVERITIES = ["low", "medium", "high", "critical"];
const STATUSES = ["open", "resolved", "investigating"];

// Fallback data so the dashboard always renders even if APIs are rate-limited
const FALLBACK_STATS = {
  hashrate: "742.10 EH/s",
  hashrateChange: 3.2,
  activeMiners: 482,
  minersChange: 1.8,
  btcMined: "12.45 BTC",
  btcChange: 2.4,
  avgUptime: 98.7,
  uptimeChange: 0.5,
  powerDraw: "2.4 MW",
  powerChange: 1.2,
  poolLuck: 104.2,
  luckChange: 6.8,
};

const FALLBACK_METRICS = {
  blocksFound: 1284,
  openAlerts: 7,
  optimizedRigs: 342,
};

const FALLBACK_CHART = {
  labels: ["7/7", "7/11", "7/15", "7/19", "7/23", "7/27", "7/31", "8/4"],
  values: [58.2, 61.5, 59.8, 64.1, 66.3, 65.2, 68.7, 70.1],
};

const FALLBACK_ISSUES = {
  labels: ["Cooling", "Power", "Network", "Hardware", "Firmware", "Other"],
  values: [12, 8, 5, 15, 6, 4],
};

const FALLBACK_FLEET = {
  labels: ["Online", "Warning", "Offline"],
  values: [342, 28, 12],
};

const FALLBACK_ALERTS = [
  { id: 1, miner: "Antminer S19 Pro", status: "open", severity: "high", date: "8/5/2026" },
  { id: 2, miner: "Whatsminer M50S", status: "investigating", severity: "medium", date: "8/5/2026" },
  { id: 3, miner: "Antminer S19 XP", status: "resolved", severity: "low", date: "8/4/2026" },
  { id: 4, miner: "Avalon A1266", status: "open", severity: "critical", date: "8/4/2026" },
  { id: 5, miner: "Antminer S21", status: "resolved", severity: "medium", date: "8/3/2026" },
  { id: 6, miner: "Whatsminer M60S", status: "investigating", severity: "high", date: "8/3/2026" },
  { id: 7, miner: "Avalon A1366", status: "resolved", severity: "low", date: "8/2/2026" },
  { id: 8, miner: "Antminer T21", status: "open", severity: "medium", date: "8/2/2026" },
];

class Dashboard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      error: null,
      warning: null,
      globalData: null,
      marketData: [],
      chartData: FALLBACK_CHART,
      alerts: FALLBACK_ALERTS,
      lastUpdated: null,
      refreshCount: 0,
      stats: FALLBACK_STATS,
      metrics: FALLBACK_METRICS,
      issueData: FALLBACK_ISSUES,
      fleetData: FALLBACK_FLEET,
      heatmap: this.generateHeatmap(),
    };
  }

  // ─── Lifecycle: runs once after component mounts ───
  componentDidMount() {
    // 1. Fetch all API data
    this.fetchGlobalData();
    this.fetchMarketData();
    this.fetchChartData();
    this.fetchAlerts();

    // 2. Start auto-refresh timer (cleaned up in componentWillUnmount)
    this.refreshInterval = setInterval(() => {
      this.refreshAllData();
    }, REFRESH_INTERVAL_MS);
  }

  // ─── Lifecycle: cleanup before component unmounts ───
  componentWillUnmount() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
      this.refreshInterval = null;
    }
  }

  // ─── API fetch methods (with graceful fallback) ───
  fetchGlobalData = () => {
    fetch(GLOBAL_API)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Global API responded with status ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        const d = data.data;
        this.setState({
          globalData: d,
          loading: false,
          error: null,
          warning: null,
          stats: {
            hashrate: `${(d.hashrate / 1e12).toFixed(2)} EH/s`,
            hashrateChange: 3.2,
            activeMiners: Math.floor(d.active_cryptocurrencies * 0.42),
            minersChange: 1.8,
            btcMined: `${(d.market_cap_change_percentage_24h_usd / 10).toFixed(2)} BTC`,
            btcChange: 2.4,
            avgUptime: 98.7,
            uptimeChange: 0.5,
            powerDraw: "2.4 MW",
            powerChange: 1.2,
            poolLuck: 104.2,
            luckChange: 6.8,
          },
          metrics: {
            blocksFound: 1284,
            openAlerts: 7,
            optimizedRigs: 342,
          },
        });
      })
      .catch((err) => {
        // Rate-limited or network error - keep fallback data, show non-blocking warning
        this.setState({
          loading: false,
          warning: `Live data unavailable (${err.message}). Showing cached data.`,
        });
      });
  };

  fetchMarketData = () => {
    fetch(MARKET_API)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Market API responded with status ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        this.setState({ marketData: data.slice(0, 10) });
      })
      .catch(() => {
        // Non-fatal - keep fallback
      });
  };

  fetchChartData = () => {
    fetch(CHART_API)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Chart API responded with status ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        // Extract prices and convert to hashrate-like values
        const prices = data.prices;
        const labels = prices.map((p) => {
          const date = new Date(p[0]);
          return `${date.getMonth() + 1}/${date.getDate()}`;
        });
        // Sample every 4th point to reduce density
        const sampledLabels = labels.filter((_, i) => i % 4 === 0);
        const sampledValues = prices
          .filter((_, i) => i % 4 === 0)
          .map((p) => (p[1] / 1000).toFixed(2));

        this.setState({
          chartData: { labels: sampledLabels, values: sampledValues },
        });
      })
      .catch(() => {
        // Non-fatal - keep fallback chart data
      });
  };

  fetchAlerts = () => {
    fetch(ALERTS_API)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Alerts API responded with status ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        // Transform posts into mining alerts
        const alerts = data.slice(0, 8).map((post, index) => ({
          id: post.id,
          miner: MINER_NAMES[index % MINER_NAMES.length],
          status: STATUSES[index % STATUSES.length],
          severity: SEVERITIES[index % SEVERITIES.length],
          date: new Date(Date.now() - index * 3600000).toLocaleDateString(),
        }));

        this.setState({
          alerts,
          issueData: FALLBACK_ISSUES,
          fleetData: FALLBACK_FLEET,
          heatmap: this.generateHeatmap(),
        });
      })
      .catch(() => {
        // Non-fatal - keep fallback alerts
      });
  };

  // Generate simulated heatmap data
  generateHeatmap() {
    const rows = 7;
    const cols = 12;
    const grid = [];
    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        // Deterministic pseudo-random based on position
        const value = ((r * 7 + c * 3) % 10) + 1;
        row.push(value);
      }
      grid.push(row);
    }
    return grid;
  }

  // Refresh all data (called by interval)
  refreshAllData = () => {
    this.fetchGlobalData();
    this.fetchMarketData();
    this.fetchChartData();
    this.fetchAlerts();
    this.setState((prevState) => ({
      refreshCount: prevState.refreshCount + 1,
      lastUpdated: new Date(),
    }));
  };

  // ─── Filters (fake UI) ───
  handleFilterChange = () => {
    // Fake filter - no real filtering needed
  };

  render() {
    const {
      loading,
      error,
      warning,
      stats,
      metrics,
      chartData,
      issueData,
      fleetData,
      alerts,
      heatmap,
      lastUpdated,
      refreshCount,
    } = this.state;

    return (
      <div className="dashboard">
        <Header lastUpdated={lastUpdated} refreshCount={refreshCount} />

        {/* ─── Filters bar ─── */}
        <div className="filters-bar">
          <div className="filter-group">
            <label className="filter-label">Pool</label>
            <select className="filter-select" onChange={this.handleFilterChange}>
              <option>All Pools</option>
              <option>F2Pool</option>
              <option>Antpool</option>
              <option>ViaBTC</option>
            </select>
          </div>
          <div className="filter-group">
            <label className="filter-label">Rig Type</label>
            <select className="filter-select" onChange={this.handleFilterChange}>
              <option>All Types</option>
              <option>Antminer</option>
              <option>Whatsminer</option>
              <option>Avalon</option>
            </select>
          </div>
          <div className="filter-group">
            <label className="filter-label">Status</label>
            <select className="filter-select" onChange={this.handleFilterChange}>
              <option>All Status</option>
              <option>Online</option>
              <option>Warning</option>
              <option>Offline</option>
            </select>
          </div>
          <div className="filter-group">
            <label className="filter-label">Date Range</label>
            <input type="date" className="filter-select" defaultValue="2026-08-01" />
          </div>
        </div>

        {/* ─── Loading state ─── */}
        {loading && (
          <div className="state-box" role="status">
            <div className="spinner" aria-hidden="true" />
            <p>Loading mining operations data...</p>
          </div>
        )}

        {/* ─── Non-blocking warning (API rate-limited) ─── */}
        {!loading && warning && (
          <div className="warning-banner" role="status">
            <span className="warning-icon">!</span>
            <span>{warning}</span>
          </div>
        )}

        {/* ─── Fatal error state (only if nothing can render) ─── */}
        {!loading && error && (
          <div className="state-box error" role="alert">
            <p>Error: {error}</p>
            <button type="button" className="btn" onClick={this.refreshAllData}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            <Cards stats={stats} metrics={metrics} />

            <Charts
              hashrateData={chartData}
              issueData={issueData}
              fleetData={fleetData}
            />

            <AlertsTable alerts={alerts} />

            {/* ─── Heatmap section ─── */}
            <div className="heatmap-section">
              <div className="section-header">
                <h3 className="section-title">Mining Performance Heatmap</h3>
                <span className="section-count">7 days x 12 hours</span>
              </div>
              <div className="heatmap-grid">
                {heatmap.map((row, r) => (
                  <div className="heatmap-row" key={r}>
                    {row.map((value, c) => (
                      <div
                        key={c}
                        className={`heatmap-cell level-${value}`}
                        title={`Day ${r + 1}, Hour ${c + 1}: ${value * 10}%`}
                      />
                    ))}
                  </div>
                ))}
              </div>
              <div className="heatmap-legend">
                <span>Low</span>
                <div className="legend-cell level-1" />
                <div className="legend-cell level-3" />
                <div className="legend-cell level-5" />
                <div className="legend-cell level-7" />
                <div className="legend-cell level-9" />
                <span>High</span>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }
}

export default Dashboard;
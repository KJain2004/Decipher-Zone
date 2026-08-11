import React, { Component } from "react";

class Cards extends Component {
  render() {
    const { stats, metrics } = this.props;

    return (
      <div className="cards-section">
        {/* ─── 6 Stat Cards ─── */}
        <div className="cards-grid">
          <div className="stat-card">
            <div className="stat-icon green">H</div>
            <div className="stat-info">
              <span className="stat-label">Total Hashrate</span>
              <span className="stat-value">{stats.hashrate}</span>
              <span className="stat-change up">+{stats.hashrateChange}%</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">M</div>
            <div className="stat-info">
              <span className="stat-label">Active Miners</span>
              <span className="stat-value">{stats.activeMiners}</span>
              <span className="stat-change up">+{stats.minersChange}%</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">B</div>
            <div className="stat-info">
              <span className="stat-label">BTC Mined YTD</span>
              <span className="stat-value">{stats.btcMined}</span>
              <span className="stat-change up">+{stats.btcChange}%</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">U</div>
            <div className="stat-info">
              <span className="stat-label">Avg Uptime</span>
              <span className="stat-value">{stats.avgUptime}%</span>
              <span className="stat-change up">+{stats.uptimeChange}%</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon red">P</div>
            <div className="stat-info">
              <span className="stat-label">Power Draw</span>
              <span className="stat-value">{stats.powerDraw} MW</span>
              <span className="stat-change down">-{stats.powerChange}%</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon teal">L</div>
            <div className="stat-info">
              <span className="stat-label">Pool Luck</span>
              <span className="stat-value">{stats.poolLuck}%</span>
              <span className="stat-change up">+{stats.luckChange}%</span>
            </div>
          </div>
        </div>

        {/* ─── 3 Metric Cards ─── */}
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-icon">B</span>
              <span className="metric-label">Total Blocks Found</span>
            </div>
            <span className="metric-value">{metrics.blocksFound}</span>
            <span className="metric-sub">All time</span>
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-icon">A</span>
              <span className="metric-label">Open Alerts</span>
            </div>
            <span className="metric-value">{metrics.openAlerts}</span>
            <span className="metric-sub">Require attention</span>
          </div>

          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-icon">O</span>
              <span className="metric-label">Optimized Rigs</span>
            </div>
            <span className="metric-value">{metrics.optimizedRigs}</span>
            <span className="metric-sub">Running at peak</span>
          </div>
        </div>
      </div>
    );
  }
}

export default Cards;
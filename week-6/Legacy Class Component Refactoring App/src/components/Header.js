import React, { Component } from "react";

class Header extends Component {
  render() {
    const { lastUpdated, refreshCount } = this.props;

    return (
      <header className="mining-header">
        <div className="header-content">
          <div className="header-left">
            <div className="header-logo">
              <span className="header-logo-icon">B</span>
            </div>
            <div>
              <h1 className="header-title">BITCOIN MINING OPERATIONS DASHBOARD</h1>
              <p className="header-subtitle">
                Real-time monitoring of mining fleet performance and network metrics
              </p>
            </div>
          </div>
          <div className="header-right">
            <div className="live-indicator">
              <span className="live-dot" />
              <span>LIVE</span>
            </div>
            <div className="refresh-info">
              <span className="refresh-badge">Auto-refresh: 15s</span>
              {lastUpdated && (
                <span className="last-updated">
                  Last refresh {lastUpdated.toLocaleTimeString()} - {refreshCount}{" "}
                  refresh{refreshCount === 1 ? "" : "es"}
                </span>
              )}
            </div>
          </div>
        </div>
      </header>
    );
  }
}

export default Header;
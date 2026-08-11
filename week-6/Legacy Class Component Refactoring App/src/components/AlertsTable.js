import React, { Component } from "react";

const STATUS_COLORS = {
  open: "red",
  resolved: "green",
  investigating: "yellow",
};

class AlertsTable extends Component {
  render() {
    const { alerts } = this.props;

    return (
      <div className="alerts-section">
        <div className="section-header">
          <h3 className="section-title">Alerts</h3>
          <span className="section-count">{alerts.length} alerts</span>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Alert ID</th>
                <th>Miner</th>
                <th>Status</th>
                <th>Severity</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((alert) => (
                <tr key={alert.id}>
                  <td data-label="Alert ID">
                    <span className="alert-id">#{alert.id}</span>
                  </td>
                  <td data-label="Miner">{alert.miner}</td>
                  <td data-label="Status">
                    <span className={`status-badge ${STATUS_COLORS[alert.status] || "gray"}`}>
                      {alert.status}
                    </span>
                  </td>
                  <td data-label="Severity">
                    <span className={`severity-badge ${alert.severity}`}>
                      {alert.severity}
                    </span>
                  </td>
                  <td data-label="Date">{alert.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
}

export default AlertsTable;
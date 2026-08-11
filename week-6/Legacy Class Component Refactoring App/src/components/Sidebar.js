import React, { Component } from "react";

const MENU_ITEMS = [
  { id: "overview", label: "Overview", icon: "O" },
  { id: "miners", label: "Miners", icon: "M" },
  { id: "pools", label: "Pools", icon: "P" },
  { id: "alerts", label: "Alerts", icon: "A" },
  { id: "reports", label: "Reports", icon: "R" },
  { id: "settings", label: "Settings", icon: "S" }
];

class Sidebar extends Component {
  render() {
    const { activeMenu, collapsed, onMenuClick, onToggle } = this.props;

    return (
      <aside className={"sidebar" + (collapsed ? " collapsed" : "")}>
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">B</span>
            {!collapsed && <span className="logo-text">MineOps</span>}
          </div>
          <button
            type="button"
            className="collapse-btn"
            onClick={onToggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? ">" : "<"}
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Sidebar navigation">
          {MENU_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={"menu-item" + (activeMenu === item.id ? " active" : "")}
              onClick={() => onMenuClick(item.id)}
              title={collapsed ? item.label : undefined}
            >
              <span className="menu-icon" aria-hidden="true">
                {item.icon}
              </span>
              {!collapsed && <span className="menu-label">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          {!collapsed && (
            <div className="sidebar-user">
              <div className="avatar">A</div>
              <div className="user-info">
                <span className="user-name">Admin</span>
                <span className="user-role">Fleet Manager</span>
              </div>
            </div>
          )}
        </div>
      </aside>
    );
  }
}

export default Sidebar;
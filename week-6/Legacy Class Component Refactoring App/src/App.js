import React, { Component } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import "./App.css";

class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      sidebarCollapsed: false,
      activeMenu: "overview",
    };
  }

  toggleSidebar = () => {
    this.setState((prevState) => ({ sidebarCollapsed: !prevState.sidebarCollapsed }));
  };

  handleMenuClick = (menu) => {
    this.setState({ activeMenu: menu });
  };

  render() {
    const { sidebarCollapsed, activeMenu } = this.state;

    return (
      <div className={`app ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}>
        <Sidebar
          activeMenu={activeMenu}
          collapsed={sidebarCollapsed}
          onMenuClick={this.handleMenuClick}
          onToggle={this.toggleSidebar}
        />

        <div className="main-wrapper">
          <main className="content-area">
            {activeMenu === "overview" && <Dashboard />}
            {activeMenu !== "overview" && (
              <div className="placeholder-page">
                <h2>{activeMenu.charAt(0).toUpperCase() + activeMenu.slice(1)}</h2>
                <p>This section is coming soon.</p>
              </div>
            )}
          </main>
        </div>
      </div>
    );
  }
}

export default App;
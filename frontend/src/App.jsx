import React from "react";
import "./App.css";

const App = () => {
  return (
    <div className="dashboard-layout">
      <aside className="dashboard-layout__sidebar">
        <div className="sidebar-placeholder">Sidebar Zone</div>
      </aside>
      <main className="dashboard-layout__content">
        <div className="content-placeholder">Main View Zone</div>
      </main>
    </div>
  );
};

export default App;

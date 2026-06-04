import React from "react";
import "./Sidebar.css";

const Sidebar = () => {
  return (
    <div className="sidebar">
      <div className="sidebar__brand">
        <div className="sidebar__logo-icon"></div>
        <span className="sidebar__brand-name">AetherDocs</span>
      </div>

      <div className="sidebar__nav">
        <div className="sidebar__section">
          <span className="sidebar__section-title">GET STARTED</span>
          <ul className="sidebar__list">
            <li className="sidebar__item sidebar__item--active">Welcome</li>
            <li className="sidebar__item">Search</li>
            <li className="sidebar__item">Manage Plans</li>
            <li className="sidebar__item">Updates & FAQ</li>
            <li className="sidebar__item">Settings</li>
          </ul>
        </div>

        <div className="sidebar__section">
          <span className="sidebar__section-title">AI TOOLS</span>
          <ul className="sidebar__list">
            <li className="sidebar__item">AI Community</li>
            <li className="sidebar__item">AI Images</li>
            <li className="sidebar__item">AI Development</li>
          </ul>
        </div>

        <div className="sidebar__section">
          <span className="sidebar__section-title">CHAT LIST</span>
          <div className="sidebar__accordion">
            <div className="sidebar__accordion-header">Prompt History</div>
            <ul className="sidebar__list">
              <li className="sidebar__item sidebar__item--chat">
                Lam the nao de lay access token...
              </li>
              <li className="sidebar__item sidebar__item--chat">
                Lam the nao de lay access token...
              </li>
              <li className="sidebar__item sidebar__item--chat">
                Lam the nao de lay access token...
              </li>
            </ul>
            <button className="sidebar__load-more">Load More</button>
          </div>
        </div>
      </div>

      <div className="sidebar__footer">
        <div className="sidebar__upgrade-card">
          <div className="sidebar__upgrade-header">
            <span className="sidebar__upgrade-title">
              Unlock Premium Features
            </span>
          </div>
          <p className="sidebar__upgrade-text">
            Upgrade to our premium plan to access a world of advanced features
            and enhance your chat experience with AI.
          </p>
          <button className="sidebar__upgrade-button">Upgrade to Pro</button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

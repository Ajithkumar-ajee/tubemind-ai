import { useState } from "react";
import {
  LayoutDashboard,
  Lightbulb,
  FileText,
  Settings,
  Bell,
  Search,
  Plus,
  TrendingUp,
  Users,
  Video,
  Clock3,
  ArrowUpRight,
  Sparkles,
  Menu,
  Play,
} from "lucide-react";

import "./App.scss";
import { researchYouTubeChannel } from "./services/api";
import ResearchResults from "./components/ResearchResults";

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [channel, setChannel] = useState("");
  const [notice, setNotice] = useState("");

  const [researchLoading, setResearchLoading] = useState(false);
  const [researchData, setResearchData] = useState(null);
  const [researchError, setResearchError] = useState("");

  const navigation = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Channel Research", icon: Play },
    { name: "Content Ideas", icon: Lightbulb },
    { name: "My Reports", icon: FileText },
  ];

  const stats = [
    { title: "Channels Analyzed", value: "—", icon: Play },
    { title: "Videos Researched", value: "—", icon: Video },
    { title: "Content Opportunities", value: "—", icon: Lightbulb },
    { title: "Saved Reports", value: "—", icon: FileText },
  ];

  const handleResearch = async () => {
    if (!channel.trim()) {
      setResearchError("Enter a YouTube channel name or URL.");
      return;
    }

    try {
      setResearchLoading(true);
      setResearchError("");
      // setResearchData(null);

      const result = await researchYouTubeChannel(channel);

      if (!result.success) {
        throw new Error(result.message);
      }

      setResearchData(result);

      console.log("TubeMind Research:", result.data);
    } catch (error) {
      setResearchError(
        error.response?.data?.message || error.message || "Research failed.",
      );
    } finally {
      setResearchLoading(false);
    }
  };

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Sparkles size={22} />
          </div>
          <div>
            <h2>
              TubeMind<span> AI</span>
            </h2>
            <p>Creator Intelligence</p>
          </div>
        </div>

        <div className="nav-section">
          <p className="nav-heading">WORKSPACE</p>

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(item.name);
                  setNotice("");
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>

        <div className="sidebar-bottom">
          <button className="nav-item">
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="user-profile">
            <div className="avatar">A</div>
            <div>
              <h4>My Workspace</h4>
              <p>Free Plan</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Header */}
        <header className="topbar">
          <div className="mobile-brand">
            <Menu size={22} />
            <strong>TubeMind AI</strong>
          </div>

          <div className="breadcrumb">
            Workspace / <span>{activePage}</span>
          </div>

          <div className="topbar-right">
            <button className="icon-button">
              <Bell size={20} />
            </button>

            <div className="avatar">A</div>
          </div>
        </header>

        {/* Page Content */}
        <div className="dashboard-container">
          <section className="welcome-section">
            <div>
              <p className="eyebrow">CREATOR INTELLIGENCE PLATFORM</p>
              <h1>
                Welcome to TubeMind <span>AI</span>
              </h1>
              <p className="subtitle">
                Research smarter. Discover opportunities. Create better content.
              </p>
            </div>

            <div className="date-label">
              <Clock3 size={16} />
              Your research workspace
            </div>
          </section>

          {/* Research Section */}
          <section className="research-panel">
            <div className="research-heading">
              <div className="research-icon">
                <Sparkles size={22} />
              </div>

              <div>
                <h2>Start Your YouTube Research</h2>
                <p>Discover what makes successful channels work.</p>
              </div>
            </div>

            <div className="research-input">
              <Search size={20} />

              <input
                type="text"
                placeholder="Paste YouTube channel URL or enter a niche..."
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleResearch();
                }}
              />

              <button onClick={handleResearch}>
                <Search size={17} />
                {researchLoading ? "Analyzing..." : "Analyze Channel"}
              </button>
            </div>

            {researchError && <p>{researchError}</p>}
            <div className="research-options">
              <span>Try:</span>
              <button onClick={() => setChannel("Horror storytelling")}>
                Horror storytelling
              </button>
              <button onClick={() => setChannel("Personal finance")}>
                Personal finance
              </button>
              <button onClick={() => setChannel("Technology")}>
                Technology
              </button>
            </div>
          </section>
          {researchData && <ResearchResults data={researchData} />}

          {/* Statistics */}
          {/* <section className="stats-section">
            <div className="section-heading">
              <div>
                <h2>Research Overview</h2>
                <p>Your channel intelligence at a glance.</p>
              </div>
              <span className="demo-label">Awaiting data</span>
            </div>

            <div className="stats-grid">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div className="stat-card" key={stat.title}>
                    <div className="stat-top">
                      <div className="stat-icon">
                        <Icon size={21} />
                      </div>
                      <ArrowUpRight size={17} />
                    </div>

                    <h3>{stat.value}</h3>
                    <p>{stat.title}</p>
                  </div>
                );
              })}
            </div>
          </section> */}

          {/* Recent Research */}
          {/* <section className="recent-section">
            <div className="section-heading">
              <div>
                <h2>Recent Research</h2>
                <p>Your previously analyzed channels will appear here.</p>
              </div>
              <button className="view-button">
                View all <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="empty-state">
              <div className="empty-icon">
                <TrendingUp size={30} />
              </div>

              <h3>No research yet</h3>
              <p>Start by entering a YouTube channel or niche above.</p>

              <button
                className="empty-button"
                onClick={() =>
                  document.querySelector(".research-input input")?.focus()
                }
              >
                <Plus size={17} />
                Start researching
              </button>
            </div>
          </section> */}

          <footer>TubeMind AI © 2026 · Built for creators</footer>
        </div>
      </main>
    </div>
  );
}

export default App;

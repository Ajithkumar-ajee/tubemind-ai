import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import "./ResearchResults.scss";

const formatNumber = (number = 0) => {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(number);
};

const ResearchResults = ({ data }) => {
  if (!data) return null;

  const { data: channel, analytics, intelligence, aiAnalysis } = data;
  const analysis = aiAnalysis?.analysis;

  const overview = analytics?.overview || {};
  const videos = analytics?.videos || [];
  const topVideos = intelligence?.outlierVideos || [];

  const chartData = [...videos]
    .reverse()
    .slice(-10)
    .map((video, index) => ({
      name:
        video.title.length > 22
          ? `${video.title.slice(0, 22)}...`
          : video.title,
      views: video.views || 0,
      index: index + 1,
    }));

  const stats = [
    {
      label: "Subscribers",
      value: formatNumber(channel?.subscribers),
    },
    {
      label: "Total Channel Views",
      value: formatNumber(channel?.totalViews),
    },
    {
      label: "Average Video Views",
      value: formatNumber(overview.averageViews),
    },
    {
      label: "Engagement Rate",
      value: `${overview.engagementRate || 0}%`,
    },
  ];

  return (
    <section className="research-results">
      {/* Channel profile */}
      <div className="research-channel">
        <img
          src={channel?.thumbnail}
          alt={channel?.title}
          className="research-channel-image"
        />

        <div>
          <h2>{channel?.title}</h2>
          <p>
            {channel?.country} · {formatNumber(channel?.totalVideos)} videos
          </p>
        </div>
      </div>

      {/* KPI cards */}
      <div className="research-stats">
        {stats.map((stat) => (
          <div className="research-stat-card" key={stat.label}>
            <p>{stat.label}</p>
            <h3>{stat.value}</h3>
          </div>
        ))}
      </div>

      {/* Video performance chart */}
      <div className="research-panel">
        <div className="research-panel-header">
          <div>
            <h3>Recent Video Performance</h3>
            <p>Views across the latest 10 analyzed videos</p>
          </div>
        </div>

        <div className="research-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#303442" />

              <XAxis dataKey="index" stroke="#9298aa" tickLine={false} />

              <YAxis
                stroke="#9298aa"
                tickFormatter={formatNumber}
                tickLine={false}
              />

              <Tooltip
                formatter={(value) => [formatNumber(value), "Views"]}
                contentStyle={{
                  background: "#202433",
                  border: "1px solid #363c4d",
                  borderRadius: "8px",
                  color: "#fff",
                }}
              />

              <Bar dataKey="views" fill="#8b7cff" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top videos */}
      <div className="research-panel">
        <h3>High-performing videos</h3>
        <p className="research-panel-description">
          Videos receiving at least 2× the sample median views.
        </p>

        {topVideos.length > 0 ? (
          <div className="research-video-list">
            {topVideos.slice(0, 5).map((video) => (
              <div className="research-video-item" key={video.title}>
                <div className="research-video-title">
                  <strong>{video.title}</strong>
                  <span>{video.formatCandidate}</span>
                </div>

                <div className="research-video-views">
                  {formatNumber(video.views)} views
                  <span>{video.performanceVsMedian}× median</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="research-empty">
            No significant outlier videos found in this sample.
          </p>
        )}
      </div>

      {analysis && (
        <section className="ai-research">
          <div className="ai-research__header">
            <div>
              <h2>TubeMind AI Research</h2>
              <p>AI-powered channel insights and content strategy</p>
            </div>

            <span>
              {aiAnalysis.provider} · {aiAnalysis.model}
            </span>
          </div>

          <div className="ai-research__summary">
            <h3>Channel Summary</h3>
            <p>{analysis.channelSummary}</p>
          </div>

          <div className="ai-research__section">
            <h3>Winning Patterns</h3>

            <div className="ai-research__grid">
              {analysis.winningPatterns?.length > 0 ? (
                analysis.winningPatterns.map((item, index) => (
                  <article className="pattern-card" key={index}>
                    <h4>{item.keyword || "Content pattern"}</h4>

                    <div className="pattern-stats">
                      <div>
                        <strong>{item.videoCount}</strong>
                        <span>Videos</span>
                      </div>

                      <div>
                        <strong>
                          {Number(item.averageViews || 0).toLocaleString(
                            "en-IN",
                          )}
                        </strong>
                        <span>Average views</span>
                      </div>

                      <div>
                        <strong>
                          {Number(
                            item.performanceVsChannelAverage || 0,
                          ).toFixed(2)}
                          x
                        </strong>
                        <span>Channel average</span>
                      </div>
                    </div>

                    <p className="pattern-card__titles">
                      {item.videoTitles?.slice(0, 2).join(" • ")}
                    </p>
                  </article>
                ))
              ) : (
                <p>No winning patterns identified yet.</p>
              )}
            </div>
          </div>

          <div className="ai-research__section">
            <h3>Content Gaps</h3>
            {analysis.contentGaps?.map((item, index) => (
              <p key={index}>{item}</p>
            ))}
          </div>

          <div className="ai-research__section">
            <h3>Shorts Ideas</h3>
            {analysis.shortsIdeas?.length > 0 ? (
              analysis.shortsIdeas?.map((item, index) => (
                <article key={index}>
                  <h4>{item.title}</h4>
                  <p>{item.concept}</p>
                  <small>{item.reason}</small>
                </article>
              ))
            ) : (
              <p>Shorts ideas are unavailable in this analysis.</p>
            )}
          </div>

          <div className="ai-research__section">
            <h3>Long-form Ideas</h3>
            {analysis.longFormIdeas?.length > 0 ? (
              analysis.longFormIdeas?.map((item, index) => (
                <article key={index}>
                  <h4>{item.title}</h4>
                  <p>{item.concept}</p>
                  <small>{item.reason}</small>
                </article>
              ))
            ) : (
              <p>Long-form Ideas are unavailable in this analysis.</p>
            )}
          </div>

          <div className="ai-research__section">
            <h3>7-Day Content Plan</h3>
            {analysis.sevenDayPlan?.map((item, index) => (
              <p key={index}>{item}</p>
            ))}
          </div>

          <div className="ai-research__section">
            <h3>Evidence Notes</h3>
            {analysis.evidenceNotes?.map((item, index) => (
              <p key={index}>{item}</p>
            ))}
          </div>
        </section>
      )}
    </section>
  );
};

export default ResearchResults;

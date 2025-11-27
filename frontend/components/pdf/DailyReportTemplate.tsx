import React from 'react';

interface ReportMetrics {
  platform: string;
  followers: number;
  engagement: number;
  reach: number;
  impressions: number;
  posts: number;
  likes: number;
  comments: number;
  shares: number;
}

interface TopPost {
  id: string;
  platform: string;
  title: string;
  likes: number;
  comments: number;
  shares: number;
  engagement: number;
}

interface DailyReportTemplateProps {
  report: {
    id: string;
    title: string;
    startDate: string;
    endDate: string;
    accountName: string;
    generatedAt: string;
    metrics?: {
      instagram?: ReportMetrics;
      facebook?: ReportMetrics;
      youtube?: ReportMetrics;
    };
    topPosts?: TopPost[];
    notes?: string;
  };
}

export const DailyReportTemplate: React.FC<DailyReportTemplateProps> = ({
  report,
}) => {
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const metrics = report.metrics || {};
  const topPosts = report.topPosts || [];

  return (
    <div
      style={{
        fontFamily:
          'system-ui, -apple-system, sans-serif',
        color: '#1f2937',
        lineHeight: '1.6',
      }}
    >
      {/* Cover Page */}
      <div
        style={{
          pageBreakAfter: 'always',
          padding: '60px 40px',
          textAlign: 'center',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <div style={{ marginBottom: '40px' }}>
          <div
            style={{
              fontSize: '48px',
              fontWeight: '700',
              letterSpacing: '-1px',
              marginBottom: '16px',
            }}
          >
            Daily Social Report
          </div>
          <div style={{ fontSize: '24px', opacity: '0.9' }}>
            {report.accountName}
          </div>
        </div>

        <div
          style={{
            fontSize: '18px',
            marginBottom: '60px',
            opacity: '0.85',
          }}
        >
          <div style={{ marginBottom: '8px' }}>
            {formatDate(report.startDate)}
          </div>
          <div style={{ opacity: '0.7', fontSize: '14px' }}>
            Generated on {formatDate(report.generatedAt)}
          </div>
        </div>

        <div
          style={{
            fontSize: '14px',
            opacity: '0.8',
            borderTop: '1px solid rgba(255,255,255,0.2)',
            paddingTop: '40px',
            marginTop: '60px',
          }}
        >
          Performance Metrics & Insights
        </div>
      </div>

      {/* Content Page */}
      <div style={{ pageBreakAfter: 'always', padding: '40px' }}>
        {/* Summary Section */}
        <div style={{ marginBottom: '40px' }}>
          <h1
            style={{
              fontSize: '32px',
              fontWeight: '700',
              marginBottom: '8px',
              color: '#111827',
            }}
          >
            {report.title}
          </h1>
          <div
            style={{
              fontSize: '14px',
              color: '#6b7280',
              marginBottom: '24px',
            }}
          >
            Report Period: {formatDate(report.startDate)} to{' '}
            {formatDate(report.endDate)}
          </div>
        </div>

        {/* KPI Cards */}
        <div style={{ marginBottom: '40px' }}>
          <h2
            style={{
              fontSize: '24px',
              fontWeight: '600',
              marginBottom: '20px',
              color: '#111827',
              borderBottom: '2px solid #e5e7eb',
              paddingBottom: '12px',
            }}
          >
            Key Performance Indicators
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '16px',
            }}
          >
            {/* Instagram Card */}
            {metrics.instagram && (
              <div
                style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '20px',
                  background: '#fafafa',
                }}
              >
                <div
                  style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#e1306c',
                    marginBottom: '16px',
                  }}
                >
                  📷 Instagram
                </div>
                <div style={{ fontSize: '13px', color: '#6b7280' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                    }}
                  >
                    <span>Followers:</span>
                    <span style={{ fontWeight: '600' }}>
                      {formatNumber(metrics.instagram.followers)}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                    }}
                  >
                    <span>Engagement:</span>
                    <span style={{ fontWeight: '600' }}>
                      {formatNumber(metrics.instagram.engagement)}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                    }}
                  >
                    <span>Reach:</span>
                    <span style={{ fontWeight: '600' }}>
                      {formatNumber(metrics.instagram.reach)}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Posts:</span>
                    <span style={{ fontWeight: '600' }}>
                      {metrics.instagram.posts}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Facebook Card */}
            {metrics.facebook && (
              <div
                style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '20px',
                  background: '#fafafa',
                }}
              >
                <div
                  style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#1877f2',
                    marginBottom: '16px',
                  }}
                >
                  f Facebook
                </div>
                <div style={{ fontSize: '13px', color: '#6b7280' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                    }}
                  >
                    <span>Followers:</span>
                    <span style={{ fontWeight: '600' }}>
                      {formatNumber(metrics.facebook.followers)}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                    }}
                  >
                    <span>Engagement:</span>
                    <span style={{ fontWeight: '600' }}>
                      {formatNumber(metrics.facebook.engagement)}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                    }}
                  >
                    <span>Reach:</span>
                    <span style={{ fontWeight: '600' }}>
                      {formatNumber(metrics.facebook.reach)}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Posts:</span>
                    <span style={{ fontWeight: '600' }}>
                      {metrics.facebook.posts}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* YouTube Card */}
            {metrics.youtube && (
              <div
                style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '20px',
                  background: '#fafafa',
                }}
              >
                <div
                  style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#ff0000',
                    marginBottom: '16px',
                  }}
                >
                  ▶ YouTube
                </div>
                <div style={{ fontSize: '13px', color: '#6b7280' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                    }}
                  >
                    <span>Subscribers:</span>
                    <span style={{ fontWeight: '600' }}>
                      {formatNumber(metrics.youtube.followers)}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                    }}
                  >
                    <span>Views:</span>
                    <span style={{ fontWeight: '600' }}>
                      {formatNumber(metrics.youtube.reach)}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                    }}
                  >
                    <span>Engagement:</span>
                    <span style={{ fontWeight: '600' }}>
                      {formatNumber(metrics.youtube.engagement)}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span>Videos:</span>
                    <span style={{ fontWeight: '600' }}>
                      {metrics.youtube.posts}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Top Posts Section */}
        {topPosts.length > 0 && (
          <div style={{ marginBottom: '40px' }}>
            <h2
              style={{
                fontSize: '24px',
                fontWeight: '600',
                marginBottom: '20px',
                color: '#111827',
                borderBottom: '2px solid #e5e7eb',
                paddingBottom: '12px',
              }}
            >
              Top Performing Posts
            </h2>

            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '13px',
              }}
            >
              <thead>
                <tr
                  style={{
                    backgroundColor: '#f3f4f6',
                    borderBottom: '2px solid #d1d5db',
                  }}
                >
                  <th
                    style={{
                      padding: '12px',
                      textAlign: 'left',
                      fontWeight: '600',
                      color: '#374151',
                    }}
                  >
                    Platform
                  </th>
                  <th
                    style={{
                      padding: '12px',
                      textAlign: 'left',
                      fontWeight: '600',
                      color: '#374151',
                    }}
                  >
                    Post Title
                  </th>
                  <th
                    style={{
                      padding: '12px',
                      textAlign: 'right',
                      fontWeight: '600',
                      color: '#374151',
                    }}
                  >
                    Likes
                  </th>
                  <th
                    style={{
                      padding: '12px',
                      textAlign: 'right',
                      fontWeight: '600',
                      color: '#374151',
                    }}
                  >
                    Comments
                  </th>
                  <th
                    style={{
                      padding: '12px',
                      textAlign: 'right',
                      fontWeight: '600',
                      color: '#374151',
                    }}
                  >
                    Shares
                  </th>
                  <th
                    style={{
                      padding: '12px',
                      textAlign: 'right',
                      fontWeight: '600',
                      color: '#374151',
                    }}
                  >
                    Engagement
                  </th>
                </tr>
              </thead>
              <tbody>
                {topPosts.map((post, index) => (
                  <tr
                    key={post.id}
                    style={{
                      borderBottom: '1px solid #e5e7eb',
                      backgroundColor:
                        index % 2 === 0 ? '#ffffff' : '#f9fafb',
                    }}
                  >
                    <td style={{ padding: '12px' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '4px 8px',
                          backgroundColor: '#f3f4f6',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: '500',
                          textTransform: 'capitalize',
                        }}
                      >
                        {post.platform}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <div
                        style={{
                          maxWidth: '300px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {post.title}
                      </div>
                    </td>
                    <td
                      style={{
                        padding: '12px',
                        textAlign: 'right',
                        fontWeight: '500',
                      }}
                    >
                      {formatNumber(post.likes)}
                    </td>
                    <td
                      style={{
                        padding: '12px',
                        textAlign: 'right',
                        fontWeight: '500',
                      }}
                    >
                      {formatNumber(post.comments)}
                    </td>
                    <td
                      style={{
                        padding: '12px',
                        textAlign: 'right',
                        fontWeight: '500',
                      }}
                    >
                      {formatNumber(post.shares)}
                    </td>
                    <td
                      style={{
                        padding: '12px',
                        textAlign: 'right',
                        fontWeight: '600',
                        color: '#667eea',
                      }}
                    >
                      {formatNumber(post.engagement)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Notes Section */}
        {report.notes && (
          <div
            style={{
              backgroundColor: '#f0f9ff',
              border: '1px solid #bfdbfe',
              borderRadius: '8px',
              padding: '16px',
              marginBottom: '40px',
            }}
          >
            <h3
              style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#1e40af',
                marginBottom: '8px',
              }}
            >
              📝 Notes & Insights
            </h3>
            <p
              style={{
                fontSize: '14px',
                color: '#1e3a8a',
                whiteSpace: 'pre-wrap',
                margin: 0,
              }}
            >
              {report.notes}
            </p>
          </div>
        )}

        {/* Footer */}
        <div
          style={{
            borderTop: '1px solid #e5e7eb',
            paddingTop: '20px',
            marginTop: '40px',
            fontSize: '12px',
            color: '#9ca3af',
            textAlign: 'center',
          }}
        >
          <p style={{ margin: '0 0 4px 0' }}>Daily Social Reports</p>
          <p style={{ margin: 0 }}>
            Generated on {formatDate(report.generatedAt)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default DailyReportTemplate;

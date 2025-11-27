'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  BarChart3,
  Plus,
  LogOut,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Clock,
  Download,
  Eye,
} from 'lucide-react';

interface User {
  id: string;
  email: string;
  name: string;
  tenantId: string;
  tenant: { id: string; name: string };
}

interface Account {
  id: string;
  platform: string;
  accountName: string;
  accountId: string;
  isConnected: boolean;
}

interface Report {
  id: string;
  title: string;
  reportType: string;
  startDate: string;
  endDate: string;
  accountName: string;
  platform: string;
  status: string;
  htmlUrl?: string;
  pdfUrl?: string;
}

interface ReportMetrics {
  summary: {
    totalImpressions: number;
    totalEngagement: number;
    engagementRate: number;
  };
  top_posts: Array<{
    id: string;
    content: string;
    likes: number;
    comments: number;
    shares: number;
  }>;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportHtml, setReportHtml] = useState<string | null>(null);
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');

  // Fetch user profile
  const fetchUser = async () => {
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include',
      });

      if (!response.ok) {
        if (response.status === 401) {
          router.push('/');
          return;
        }
        throw new Error('Failed to fetch user');
      }

      const userData = await response.json();
      setUser(userData);
    } catch (err) {
      console.error('Error fetching user:', err);
      setError('Failed to load user profile');
      router.push('/');
    }
  };

  // Fetch accounts
  const fetchAccounts = async () => {
    try {
      const response = await fetch('/api/accounts', {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch accounts');
      }

      const accountsData = await response.json();
      setAccounts(Array.isArray(accountsData) ? accountsData : accountsData.data || []);
    } catch (err) {
      console.error('Error fetching accounts:', err);
      setError('Failed to load accounts');
    }
  };

  // Fetch reports
  const fetchReports = async () => {
    try {
      const response = await fetch('/api/reports?limit=5&offset=0', {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch reports');
      }

      const reportsData = await response.json();
      setReports(Array.isArray(reportsData) ? reportsData : reportsData.data || []);
    } catch (err) {
      console.error('Error fetching reports:', err);
      setError('Failed to load reports');
    }
  };

  // Initial data load
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      await Promise.all([fetchUser(), fetchAccounts(), fetchReports()]);
      setLoading(false);
    };

    loadData();
  }, []);

  // Generate report
  const handleGenerateReport = async () => {
    if (!selectedAccountId) {
      setError('Please select an account');
      return;
    }

    setIsGeneratingReport(true);
    setError(null);

    try {
      const response = await fetch('/api/reports/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/html',
        },
        credentials: 'include',
        body: JSON.stringify({
          accountId: selectedAccountId,
          format: 'html',
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate report');
      }

      const html = await response.text();
      setReportHtml(html);
      setShowReportModal(true);
      
      // Refresh reports after generating
      await fetchReports();
    } catch (err) {
      console.error('Error generating report:', err);
      setError('Failed to generate report');
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    // Clear auth token from cookies (optional - depends on server-side logout)
    document.cookie = 'authToken=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    router.push('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-blue-400 animate-spin mx-auto mb-4" />
          <p className="text-slate-300">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-slate-300">Please log in to continue</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-blue-400" />
            <div>
              <h1 className="text-2xl font-bold text-white">Daily Reports</h1>
              <p className="text-sm text-slate-400">{user.tenant.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-slate-300">{user.name}</span>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-700 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <p className="text-red-300">{error}</p>
          </div>
        )}

        {/* Connected Accounts Section */}
        <section className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">Connected Accounts</h2>
            <button className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
              <Plus className="w-4 h-4" />
              Connect Account
            </button>
          </div>

          {accounts.length === 0 ? (
            <div className="bg-slate-800 rounded-lg p-8 text-center border border-slate-700">
              <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
              <p className="text-slate-400">No connected accounts yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {accounts.map((account) => (
                <div
                  key={account.id}
                  className="bg-slate-800 border border-slate-700 rounded-lg p-4 hover:border-blue-600 transition-colors cursor-pointer"
                  onClick={() => setSelectedAccountId(account.id)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-white font-semibold">{account.accountName}</p>
                      <p className="text-sm text-slate-400 capitalize">{account.platform}</p>
                    </div>
                    {account.isConnected && (
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    )}
                  </div>
                  <p className="text-xs text-slate-500">ID: {account.accountId}</p>
                  {selectedAccountId === account.id && (
                    <div className="mt-3 pt-3 border-t border-slate-700">
                      <p className="text-xs text-blue-400 font-semibold">✓ Selected</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Generate Report Section */}
        {accounts.length > 0 && (
          <section className="mb-8 bg-slate-800 border border-slate-700 rounded-lg p-6">
            <h3 className="text-xl font-bold text-white mb-4">Generate New Report</h3>
            <div className="flex gap-4">
              <select
                value={selectedAccountId}
                onChange={(e) => setSelectedAccountId(e.target.value)}
                className="flex-1 px-4 py-2 bg-slate-700 border border-slate-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select an account...</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.accountName} ({account.platform})
                  </option>
                ))}
              </select>
              <button
                onClick={handleGenerateReport}
                disabled={!selectedAccountId || isGeneratingReport}
                className="inline-flex items-center gap-2 px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-semibold"
              >
                {isGeneratingReport ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <BarChart3 className="w-4 h-4" />
                    Run Report Now
                  </>
                )}
              </button>
            </div>
          </section>
        )}

        {/* Recent Reports Section */}
        <section>
          <h2 className="text-2xl font-bold text-white mb-6">Recent Reports</h2>

          {reports.length === 0 ? (
            <div className="bg-slate-800 rounded-lg p-8 text-center border border-slate-700">
              <BarChart3 className="w-12 h-12 text-slate-400 mx-auto mb-3" />
              <p className="text-slate-400">No reports generated yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((report) => (
                <div
                  key={report.id}
                  className="bg-slate-800 border border-slate-700 rounded-lg p-4 hover:border-blue-600 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-white font-semibold">{report.title}</h3>
                        <span className="text-xs px-2 py-1 bg-blue-900 text-blue-300 rounded capitalize">
                          {report.reportType}
                        </span>
                        <span className="text-xs px-2 py-1 bg-slate-700 text-slate-300 rounded capitalize">
                          {report.platform}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400">
                        {report.accountName} •{' '}
                        {new Date(report.startDate).toLocaleDateString()} to{' '}
                        {new Date(report.endDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {report.status === 'completed' ? (
                        <>
                          <button className="p-2 hover:bg-slate-700 rounded-lg transition-colors" title="View Report">
                            <Eye className="w-5 h-5 text-slate-400 hover:text-blue-400" />
                          </button>
                          {report.pdfUrl && (
                            <button className="p-2 hover:bg-slate-700 rounded-lg transition-colors" title="Download PDF">
                              <Download className="w-5 h-5 text-slate-400 hover:text-green-400" />
                            </button>
                          )}
                        </>
                      ) : (
                        <Clock className="w-5 h-5 text-yellow-400" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Report Modal */}
      {showReportModal && reportHtml && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-slate-700">
              <h2 className="text-xl font-bold text-white">Generated Report</h2>
              <button
                onClick={() => {
                  setShowReportModal(false);
                  setReportHtml(null);
                }}
                className="text-slate-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Modal Body - iframe */}
            <div className="flex-1 overflow-hidden">
              <iframe
                title="Report Preview"
                srcDoc={reportHtml}
                className="w-full h-full border-0"
                sandbox="allow-same-origin"
              />
            </div>

            {/* Modal Footer */}
            <div className="flex justify-end gap-3 p-6 border-t border-slate-700 bg-slate-800">
              <button
                onClick={() => {
                  setShowReportModal(false);
                  setReportHtml(null);
                }}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
              >
                Close
              </button>
              <a
                href={`data:text/html;charset=utf-8,${encodeURIComponent(reportHtml)}`}
                download="report.html"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Download HTML
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

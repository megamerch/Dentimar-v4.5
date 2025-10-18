import { useState, useEffect } from 'react';
import { Database, Shield, Activity, HardDrive, Play, Copy, CheckCircle, AlertCircle } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import ProtectedRoute from '../../components/admin/ProtectedRoute';
import { supabase } from '../../lib/supabase';

interface TableInfo {
  table_name: string;
  row_count: number;
}

interface RLSPolicy {
  schemaname: string;
  tablename: string;
  policyname: string;
  permissive: string;
  roles: string[];
  cmd: string;
  qual: string;
  with_check: string;
}

interface StorageInfo {
  bucket_name: string;
  file_count: number;
  total_size: number;
}

export default function DebugToolsPage() {
  const [activeTab, setActiveTab] = useState<'database' | 'security' | 'system'>('database');
  const [sqlQuery, setSqlQuery] = useState('');
  const [queryResult, setQueryResult] = useState<any>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [queryLoading, setQueryLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const [tables, setTables] = useState<TableInfo[]>([]);
  const [rlsPolicies, setRLSPolicies] = useState<RLSPolicy[]>([]);
  const [storageInfo, setStorageInfo] = useState<StorageInfo[]>([]);
  const [authStatus, setAuthStatus] = useState<any>(null);

  useEffect(() => {
    if (activeTab === 'database') {
      loadTableInfo();
    } else if (activeTab === 'security') {
      loadSecurityInfo();
    } else if (activeTab === 'system') {
      loadSystemInfo();
    }
  }, [activeTab]);

  const loadTableInfo = async () => {
    if (!supabase) return;

    const { data, error } = await supabase.rpc('get_table_info');
    if (!error && data) {
      setTables(data);
    }
  };

  const loadSecurityInfo = async () => {
    if (!supabase) return;

    const { data: policies } = await supabase.rpc('get_rls_policies');
    if (policies) {
      setRLSPolicies(policies);
    }

    const { data: { user } } = await supabase.auth.getUser();
    const { data: { session } } = await supabase.auth.getSession();

    setAuthStatus({
      user: user ? {
        id: user.id,
        email: user.email,
        role: user.role,
        created_at: user.created_at
      } : null,
      session: session ? {
        expires_at: session.expires_at,
        token_type: session.token_type
      } : null
    });
  };

  const loadSystemInfo = async () => {
    if (!supabase) return;

    const { data } = await supabase.rpc('get_storage_info');
    if (data) {
      setStorageInfo(data);
    }
  };

  const executeQuery = async () => {
    if (!supabase || !sqlQuery.trim()) return;

    setQueryLoading(true);
    setQueryError(null);
    setQueryResult(null);

    try {
      const { data, error } = await supabase.rpc('execute_sql', {
        query_text: sqlQuery
      });

      if (error) {
        setQueryError(error.message);
      } else {
        setQueryResult(data);
      }
    } catch (err) {
      setQueryError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setQueryLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const quickQueries = [
    { label: 'List All Tables', query: "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;" },
    { label: 'Recent Appointments', query: "SELECT * FROM appointments ORDER BY created_at DESC LIMIT 10;" },
    { label: 'Storage Buckets', query: "SELECT name, public, file_size_limit, allowed_mime_types FROM storage.buckets;" },
    { label: 'Active Admin Users', query: "SELECT id, email, created_at FROM admin_users ORDER BY created_at DESC;" },
  ];

  return (
    <ProtectedRoute>
      <AdminLayout currentPage="debug-tools">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Debug Tools</h1>
          <p className="text-gray-600 mt-2">Database queries, security monitoring, and system diagnostics</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="border-b border-gray-200">
            <nav className="flex">
              <button
                onClick={() => setActiveTab('database')}
                className={`px-6 py-4 font-medium transition-colors flex items-center gap-2 ${
                  activeTab === 'database'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Database className="w-5 h-5" />
                Database
              </button>
              <button
                onClick={() => setActiveTab('security')}
                className={`px-6 py-4 font-medium transition-colors flex items-center gap-2 ${
                  activeTab === 'security'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Shield className="w-5 h-5" />
                Security
              </button>
              <button
                onClick={() => setActiveTab('system')}
                className={`px-6 py-4 font-medium transition-colors flex items-center gap-2 ${
                  activeTab === 'system'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Activity className="w-5 h-5" />
                System
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'database' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">SQL Query Executor</h2>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Quick Queries
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {quickQueries.map((q, idx) => (
                        <button
                          key={idx}
                          onClick={() => setSqlQuery(q.query)}
                          className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded transition-colors"
                        >
                          {q.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      SQL Query
                    </label>
                    <textarea
                      value={sqlQuery}
                      onChange={(e) => setSqlQuery(e.target.value)}
                      placeholder="Enter SQL query..."
                      className="w-full h-32 px-4 py-2 border border-gray-300 rounded-lg font-mono text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <button
                    onClick={executeQuery}
                    disabled={queryLoading || !sqlQuery.trim()}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                  >
                    <Play className="w-4 h-4" />
                    {queryLoading ? 'Executing...' : 'Execute Query'}
                  </button>

                  {queryError && (
                    <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <h3 className="font-semibold text-red-900">Query Error</h3>
                          <p className="text-sm text-red-700 mt-1 font-mono">{queryError}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {queryResult && (
                    <div className="mt-4 border border-gray-200 rounded-lg overflow-hidden">
                      <div className="bg-gray-50 px-4 py-2 border-b border-gray-200 flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">
                          Results ({Array.isArray(queryResult) ? queryResult.length : 1} rows)
                        </span>
                        <button
                          onClick={() => copyToClipboard(JSON.stringify(queryResult, null, 2))}
                          className="flex items-center gap-1 px-2 py-1 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                        >
                          {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          {copied ? 'Copied!' : 'Copy'}
                        </button>
                      </div>
                      <div className="p-4 overflow-auto max-h-96">
                        <pre className="text-xs font-mono text-gray-800">
                          {JSON.stringify(queryResult, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>

                {tables.length > 0 && (
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Database Tables</h2>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Table Name</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Row Count</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {tables.map((table, idx) => (
                            <tr key={idx} className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm font-mono text-gray-900">{table.table_name}</td>
                              <td className="px-4 py-3 text-sm text-gray-600">{table.row_count.toLocaleString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Authentication Status</h2>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <pre className="text-xs font-mono text-gray-800 overflow-auto">
                      {JSON.stringify(authStatus, null, 2)}
                    </pre>
                  </div>
                </div>

                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Row Level Security Policies</h2>
                  {rlsPolicies.length > 0 ? (
                    <div className="space-y-4">
                      {rlsPolicies.map((policy, idx) => (
                        <div key={idx} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="font-semibold text-gray-900">{policy.policyname}</h3>
                              <p className="text-sm text-gray-600">
                                {policy.schemaname}.{policy.tablename}
                              </p>
                            </div>
                            <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded">
                              {policy.cmd}
                            </span>
                          </div>
                          <div className="text-sm space-y-1">
                            <p className="text-gray-600">
                              <span className="font-medium">Type:</span> {policy.permissive}
                            </p>
                            <p className="text-gray-600">
                              <span className="font-medium">Roles:</span> {policy.roles.join(', ')}
                            </p>
                            {policy.qual && (
                              <div className="mt-2">
                                <p className="font-medium text-gray-700">USING:</p>
                                <pre className="text-xs font-mono bg-gray-50 p-2 rounded mt-1 overflow-auto">
                                  {policy.qual}
                                </pre>
                              </div>
                            )}
                            {policy.with_check && (
                              <div className="mt-2">
                                <p className="font-medium text-gray-700">WITH CHECK:</p>
                                <pre className="text-xs font-mono bg-gray-50 p-2 rounded mt-1 overflow-auto">
                                  {policy.with_check}
                                </pre>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-600">No RLS policies found or unable to load policies.</p>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'system' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Storage Information</h2>
                  {storageInfo.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Bucket Name</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">File Count</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Total Size</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {storageInfo.map((bucket, idx) => (
                            <tr key={idx} className="hover:bg-gray-50">
                              <td className="px-4 py-3 text-sm font-mono text-gray-900">{bucket.bucket_name}</td>
                              <td className="px-4 py-3 text-sm text-gray-600">{bucket.file_count.toLocaleString()}</td>
                              <td className="px-4 py-3 text-sm text-gray-600">
                                {(bucket.total_size / 1024 / 1024).toFixed(2)} MB
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-600">No storage information available.</p>
                  )}
                </div>

                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <HardDrive className="w-5 h-5" />
                    System Metrics
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-sm text-blue-700 font-medium">Database Status</p>
                      <p className="text-2xl font-bold text-blue-900 mt-1">Connected</p>
                    </div>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <p className="text-sm text-green-700 font-medium">Storage Status</p>
                      <p className="text-2xl font-bold text-green-900 mt-1">Active</p>
                    </div>
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <p className="text-sm text-purple-700 font-medium">Auth Status</p>
                      <p className="text-2xl font-bold text-purple-900 mt-1">
                        {authStatus?.user ? 'Authenticated' : 'Guest'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
}

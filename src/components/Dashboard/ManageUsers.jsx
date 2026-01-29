import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';

const ManageUsers = ({ user }) => {
  const [users, setUsers] = useState([]);
  const [accessControl, setAccessControl] = useState([]);
  const [systemStats, setSystemStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('users');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [usersRes, accessRes, statsRes] = await Promise.all([
        adminAPI.getUsers(),
        adminAPI.getAccessControl(),
        adminAPI.getStats(),
      ]);

      setUsers(usersRes.data?.users || []);
      setAccessControl(accessRes.data?.accessControlRules || []);
      setSystemStats(statsRes.data?.stats || null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (userId, newRole) => {
    if (!window.confirm(`Change this user's role to ${newRole}?`)) return;

    try {
      await adminAPI.updateUserRole(userId, newRole);
      setSuccess('Role updated successfully');
      fetchData();
      setTimeout(() => setSuccess(''), 3400);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update role');
    }
  };

  const toggleUserStatus = async (userId, isActive) => {
    const action = isActive ? 'deactivate' : 'activate';
    if (!window.confirm(`Are you sure you want to ${action} this user?`)) return;

    try {
      await adminAPI.updateUserStatus(userId, !isActive);
      setSuccess(`User ${action}d successfully`);
      fetchData();
      setTimeout(() => setSuccess(''), 3400);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-950 to-black">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-purple-500 border-opacity-70 mx-auto mb-6"></div>
          <p className="text-gray-300 text-xl font-medium">Loading Admin Panel...</p>
        </div>
      </div>
    );
  }

  if (user.role !== 'admin' && user.role !== 'manager') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-950 to-black p-6">
        <div className="bg-gray-900/60 backdrop-blur-lg rounded-2xl shadow-2xl p-10 text-center max-w-lg w-full border border-gray-700/50">
          <div className="mx-auto mb-6 h-20 w-20 bg-red-900/30 rounded-full flex items-center justify-center border border-red-700/40">
            <svg className="h-10 w-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-white mb-3">Access Denied</h2>
          <p className="text-gray-400">You do not have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-indigo-950 to-purple-950 text-gray-100 px-4 sm:px-6 lg:px-8 py-10">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-10 flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="h-14 w-14 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35z" />
            </svg>
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
              {user.role === 'admin' ? 'Admin Dashboard' : 'User Management'}
            </h1>
            <p className="text-gray-400 mt-2">Manage users, roles, permissions & system overview</p>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-8 p-5 bg-red-950/40 border border-red-700/50 rounded-xl flex items-center gap-4">
            <svg className="h-6 w-6 text-red-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM8.707 7.293a1 1 0 00-1.414 1.414L10 9.586l2.707-2.293a1 1 0 011.414 1.414L11.414 11l2.293 2.293a1 1 0 01-1.414 1.414L10 12.414l-2.293 2.293a1 1 0 01-1.414-1.414L8.586 11 6.293 8.707a1 1 0 011.414-1.414z" clipRule="evenodd" />
            </svg>
            <span className="text-red-200">{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-8 p-5 bg-green-950/40 border border-green-700/50 rounded-xl flex items-center gap-4 animate-pulse-once">
            <svg className="h-6 w-6 text-green-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <span className="text-green-200">{success}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-3 mb-10">
          {['users', 'access', user.role === 'admin' && 'stats']
            .filter(Boolean)
            .map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-7 py-3 rounded-xl font-medium transition-all duration-300 shadow-md transform hover:scale-105 ${
                  activeTab === tab
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-indigo-500/40 ring-1 ring-indigo-400/30'
                    : 'bg-gray-800/40 text-gray-300 hover:bg-gray-700/50 border border-gray-600/50'
                }`}
              >
                {tab === 'users' && '👥 Users'}
                {tab === 'access' && '🔐 Access Control'}
                {tab === 'stats' && '📊 Statistics'}
              </button>
            ))}
        </div>

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <div className="bg-gray-900/40 backdrop-blur-lg border border-gray-700/50 rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-900/70 to-purple-900/70 p-6 border-b border-gray-700/60">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                User Management
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-700/50">
                <thead className="bg-black/30">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">User</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Role</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Last Login</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Created</th>
                    {user.role === 'admin' && (
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Actions</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700/30 bg-black/20">
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={user.role === 'admin' ? 7 : 6} className="px-6 py-10 text-center text-gray-500">
                        No users found
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-800/30 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold shadow-md">
                              {u.username?.charAt(0)?.toUpperCase() || '?'}
                            </div>
                            <div>
                              <div className="font-medium text-white">{u.username}</div>
                              {u.id === user.id && (
                                <span className="text-xs text-indigo-400 font-medium">You</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-300 text-sm">{u.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {user.role === 'admin' && u.id !== user.id ? (
                            <select
                              value={u.role}
                              onChange={(e) => updateUserRole(u.id, e.target.value)}
                              className="bg-gray-900 border border-gray-600 text-white rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                              <option value="user">User</option>
                              <option value="manager">Manager</option>
                              <option value="admin">Admin</option>
                            </select>
                          ) : (
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold ${
                                u.role === 'admin'
                                  ? 'bg-red-900/70 text-red-300 border border-red-700/50'
                                  : u.role === 'manager'
                                  ? 'bg-blue-900/70 text-blue-300 border border-blue-700/50'
                                  : 'bg-green-900/70 text-green-300 border border-green-700/50'
                              }`}
                            >
                              {u.role.toUpperCase()}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold ${
                              u.isActive
                                ? 'bg-green-900/70 text-green-300 border border-green-700/50'
                                : 'bg-red-900/70 text-red-300 border border-red-700/50'
                            }`}
                          >
                            {u.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                          {u.lastLogin ? new Date(u.lastLogin).toLocaleString() : 'Never'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        {user.role === 'admin' && (
                          <td className="px-6 py-4 whitespace-nowrap">
                            {u.id !== user.id ? (
                              <button
                                onClick={() => toggleUserStatus(u.id, u.isActive)}
                                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                                  u.isActive
                                    ? 'bg-red-900/60 hover:bg-red-800/70 text-red-200 border border-red-700/50'
                                    : 'bg-green-900/60 hover:bg-green-800/70 text-green-200 border border-green-700/50'
                                }`}
                              >
                                {u.isActive ? 'Deactivate' : 'Activate'}
                              </button>
                            ) : (
                              <span className="text-gray-600 text-sm italic">Current user</span>
                            )}
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="p-6 bg-black/30 border-t border-gray-700/50">
              <h3 className="text-lg font-semibold text-indigo-300 mb-4">Role Overview</h3>
              <div className="grid md:grid-cols-3 gap-5">
                <div className="bg-red-950/40 p-5 rounded-xl border border-red-800/30">
                  <h4 className="font-bold text-red-400 mb-2">Admin</h4>
                  <p className="text-sm text-gray-300">Full access • User & system management</p>
                </div>
                <div className="bg-blue-950/40 p-5 rounded-xl border border-blue-800/30">
                  <h4 className="font-bold text-blue-400 mb-2">Manager</h4>
                  <p className="text-sm text-gray-300">Manage contacts • View users</p>
                </div>
                <div className="bg-green-950/40 p-5 rounded-xl border border-green-800/30">
                  <h4 className="font-bold text-green-400 mb-2">User</h4>
                  <p className="text-sm text-gray-300">Send & receive messages</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ACCESS CONTROL TAB */}
        {activeTab === 'access' && (
          <div className="bg-gray-900/40 backdrop-blur-lg border border-gray-700/50 rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-purple-900/70 to-indigo-900/70 p-6 border-b border-gray-700/60">
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Access Control (RBAC)
              </h2>
            </div>

            <div className="p-6">
              <div className="bg-indigo-950/40 border-l-4 border-indigo-500 p-5 rounded-xl mb-8">
                <p className="text-indigo-200 text-sm">
                  Role-Based Access Control matrix — shows allowed actions per role and resource.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700/50">
                  <thead className="bg-black/30">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Role</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Resource</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Permissions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700/30 bg-black/20">
                    {accessControl.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="px-6 py-10 text-center text-gray-500">
                          No access rules defined
                        </td>
                      </tr>
                    ) : (
                      accessControl.map((rule, index) => (
                        <tr key={index} className="hover:bg-gray-800/30">
                          <td className="px-6 py-5">
                            <span
                              className={`px-4 py-1.5 rounded-lg font-bold text-sm ${
                                rule.subject === 'admin'
                                  ? 'bg-red-900/70 text-red-200'
                                  : rule.subject === 'manager'
                                  ? 'bg-blue-900/70 text-blue-200'
                                  : 'bg-green-900/70 text-green-200'
                              }`}
                            >
                              {rule.subject.toUpperCase()}
                            </span>
                          </td>
                          <td className="px-6 py-5 font-medium capitalize text-gray-200">{rule.object}</td>
                          <td className="px-6 py-5">
                            <div className="flex flex-wrap gap-2">
                              {rule.permissions.map((perm) => (
                                <span
                                  key={perm}
                                  className="px-3 py-1 bg-green-900/60 text-green-300 rounded-full text-xs font-medium border border-green-700/50"
                                >
                                  {perm.toUpperCase()}
                                </span>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-6 bg-black/30 border-t border-gray-700/50">
              <h3 className="text-lg font-semibold text-purple-300 mb-5">RBAC Components</h3>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-gray-900/50 p-5 rounded-xl border border-gray-700/40">
                  <h4 className="font-bold text-gray-200 mb-3">Subjects</h4>
                  <ul className="space-y-2 text-sm text-gray-300">
                    <li>• Admin — full control</li>
                    <li>• Manager — elevated access</li>
                    <li>• User — standard permissions</li>
                  </ul>
                </div>
                <div className="bg-gray-900/50 p-5 rounded-xl border border-gray-700/40">
                  <h4 className="font-bold text-gray-200 mb-3">Objects</h4>
                  <ul className="space-y-2 text-sm text-gray-300">
                    <li>• Contacts — messages & forms</li>
                    <li>• Users — accounts & roles</li>
                    <li>• Settings — system configuration</li>
                  </ul>
                </div>
                <div className="bg-gray-900/50 p-5 rounded-xl border border-gray-700/40">
                  <h4 className="font-bold text-gray-200 mb-3">Permissions</h4>
                  <ul className="space-y-2 text-sm text-gray-300">
                    <li>• Create • Read • Update • Delete</li>
                    <li>• Manage — full ownership</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STATISTICS TAB – Admin only */}
        {activeTab === 'stats' && user.role === 'admin' && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Users Card */}
            {systemStats?.users && (
              <div className="bg-gradient-to-br from-blue-950/60 to-indigo-950/60 rounded-2xl border border-indigo-800/40 shadow-xl overflow-hidden">
                <div className="p-6 bg-gradient-to-r from-blue-900/50 to-indigo-900/50 border-b border-indigo-700/50">
                  <h3 className="text-xl font-bold text-white flex items-center gap-3">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1z" />
                    </svg>
                    Users Overview
                  </h3>
                </div>
                <div className="p-6">
                  <div className="text-center mb-8">
                    <div className="text-6xl font-extrabold text-indigo-300">{systemStats.users.total}</div>
                    <div className="text-gray-400 mt-2 font-medium">Total Users</div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-green-950/40 p-4 rounded-xl border border-green-800/30">
                      <span className="text-gray-200">Active</span>
                      <span className="text-2xl font-bold text-green-400">{systemStats.users.active}</span>
                    </div>
                    <div className="flex justify-between items-center bg-red-950/40 p-4 rounded-xl border border-red-800/30">
                      <span className="text-gray-200">Inactive</span>
                      <span className="text-2xl font-bold text-red-400">
                        {systemStats.users.total - systemStats.users.active}
                      </span>
                    </div>
                    <div className="pt-5 border-t border-gray-700/40">
                      <h4 className="font-semibold text-gray-200 mb-3">By Role</h4>
                      {systemStats.users.byRole?.map((role) => (
                        <div key={role._id} className="flex justify-between py-2 text-sm">
                          <span className="capitalize text-gray-300">{role._id}</span>
                          <span className="font-bold text-white">{role.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Placeholder for other stats cards */}
            <div className="bg-gradient-to-br from-purple-950/60 to-pink-950/60 rounded-2xl border border-purple-800/40 shadow-xl p-8 flex items-center justify-center text-gray-400 text-center">
              Contact Statistics<br />(implementation pending)
            </div>

            <div className="bg-gradient-to-br from-green-950/60 to-emerald-950/60 rounded-2xl border border-green-800/40 shadow-xl p-8 flex items-center justify-center text-gray-400 text-center">
              Security Features Overview<br />(implementation pending)
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageUsers;
import React, { useEffect, useState } from 'react';
import { authAPI } from '../../services/api';

const SecuritySettings = ({ user, onUserUpdate }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [mfaEnabled, setMfaEnabled] = useState(!!user?.mfaEnabled);

  // Setup flow
  const [qrCode, setQrCode] = useState(null);
  const [secret, setSecret] = useState(null);
  const [token, setToken] = useState('');

  // Disable flow
  const [password, setPassword] = useState('');

  const refreshMe = async () => {
    const me = await authAPI.getMe();
    const nextUser = me.data?.user;
    if (nextUser) {
      setMfaEnabled(!!nextUser.mfaEnabled);
      onUserUpdate?.(nextUser);
    }
  };

  useEffect(() => {
    setMfaEnabled(!!user?.mfaEnabled);
  }, [user]);

  const handleStartSetup = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await authAPI.mfaSetup();
      setQrCode(res.data.qrCode);
      setSecret(res.data.secret);
      setSuccess(res.data.message || 'MFA setup started');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to start MFA setup');
    } finally {
      setLoading(false);
    }
  };

  const handleEnable = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await authAPI.mfaEnable(token);
      setSuccess(res.data.message || '2-step verification enabled');
      setToken('');
      setQrCode(null);
      setSecret(null);
      await refreshMe();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to enable MFA');
    } finally {
      setLoading(false);
    }
  };

  const handleDisable = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await authAPI.mfaDisable(password);
      setSuccess(res.data.message || '2-step verification disabled');
      setPassword('');
      await refreshMe();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to disable MFA');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-950 px-4 sm:px-6 lg:px-8 py-10">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold text-white mb-2">🔐 Security Settings</h1>
          <p className="text-purple-200 text-lg">
            Enable or disable optional 2-step verification using an Authenticator app (TOTP codes change every ~30 seconds).
          </p>
        </div>

        {(error || success) && (
          <div className="mb-6">
            {error && (
              <div className="p-4 bg-white border-l-4 border-red-500 rounded-xl shadow-md text-red-800">
                <strong>Error:</strong> {error}
              </div>
            )}
            {success && (
              <div className="p-4 bg-white border-l-4 border-green-500 rounded-xl shadow-md text-green-800 mt-3">
                <strong>Success:</strong> {success}
              </div>
            )}
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">2-Step Verification (Authenticator)</h2>
              <p className="text-gray-600 mt-1">
                Status: <span className={`font-semibold ${mfaEnabled ? 'text-green-600' : 'text-gray-700'}`}>{mfaEnabled ? 'Enabled' : 'Disabled'}</span>
              </p>
            </div>
          </div>

          {!mfaEnabled ? (
            <div className="mt-6">
              <button
                onClick={handleStartSetup}
                disabled={loading}
                className="px-6 py-3 bg-gradient-to-r from-primary-500 to-secondary-500 text-white font-bold rounded-xl shadow-lg hover:from-primary-600 hover:to-secondary-600 disabled:opacity-50"
              >
                {loading ? 'Starting…' : 'Enable 2-Step Verification'}
              </button>

              {(qrCode || secret) && (
                <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="p-6 rounded-2xl border border-gray-200 bg-gray-50">
                    <h3 className="text-lg font-bold text-gray-900 mb-3">Scan QR Code</h3>
                    {qrCode ? (
                      <img src={qrCode} alt="MFA QR" className="max-w-full rounded-xl border border-gray-200 bg-white p-2" />
                    ) : (
                      <p className="text-gray-600">QR code not available.</p>
                    )}
                    <p className="text-sm text-gray-600 mt-3">
                      Use Google Authenticator / Microsoft Authenticator and scan the QR.
                    </p>
                  </div>

                  <div className="p-6 rounded-2xl border border-gray-200 bg-gray-50">
                    <h3 className="text-lg font-bold text-gray-900 mb-3">Verify & Activate</h3>
                    <p className="text-sm text-gray-600 mb-3">
                      Enter the 6-digit code from your Authenticator app.
                    </p>

                    {secret && (
                      <div className="mb-4">
                        <div className="text-xs text-gray-500 mb-1">Secret (base32)</div>
                        <div className="font-mono text-xs bg-white border border-gray-200 rounded-lg p-3 break-all">{secret}</div>
                      </div>
                    )}

                    <form onSubmit={handleEnable}>
                      <input
                        value={token}
                        onChange={(e) => setToken(e.target.value.replace(/[^0-9]/g, ''))}
                        maxLength={6}
                        required
                        placeholder="123456"
                        className="w-full px-4 py-3 text-center text-2xl tracking-widest border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                      <button
                        type="submit"
                        disabled={loading}
                        className="mt-4 w-full px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg disabled:opacity-50"
                      >
                        {loading ? 'Enabling…' : 'Confirm & Enable'}
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-6">
              <div className="p-4 rounded-xl bg-yellow-50 border border-yellow-200 text-yellow-900">
                <p className="font-semibold">2-step verification is enabled.</p>
                <p className="text-sm mt-1">On your next login you must enter the Authenticator 6-digit code.</p>
              </div>

              <form onSubmit={handleDisable} className="mt-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm password to disable</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="mt-4 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-lg disabled:opacity-50"
                >
                  {loading ? 'Disabling…' : 'Disable 2-Step Verification'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SecuritySettings;

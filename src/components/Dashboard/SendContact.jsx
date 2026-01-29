import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { contactAPI, adminAPI } from '../../services/api';

const SendContact = ({ user }) => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({
    recipientId: '',
    subject: '',
    message: '',
    priority: 'medium'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await adminAPI.getUsers();
      const filteredUsers = response.data.users.filter(u => u.id !== user.id);
      setUsers(filteredUsers);
    } catch (err) {
      console.error('Failed to load users:', err);
      setError('Could not load recipient list');
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await contactAPI.send(formData);
      setSuccess('Message sent successfully! Encrypted & signed');
      
      setFormData({
        recipientId: '',
        subject: '',
        message: '',
        priority: 'medium'
      });

      setTimeout(() => {
        navigate('/contacts/sent');
      }, 1800);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-950 px-4 sm:px-6 lg:px-8 py-10">
      <div className="max-w-4xl mx-auto">

        {/* Header - matches dashboard welcome style */}
        <div className="mb-10 text-center sm:text-left">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-3">
            Send Secure Message ✉️🔒
          </h1>
          <p className="text-purple-200 text-lg md:text-xl">
            Welcome back, {user.username}! Your message will be encrypted and digitally signed.
          </p>
        </div>

        {/* Error / Success alerts - dashboard-like styling */}
        {error && (
          <div className="mb-8 p-5 bg-white/95 border-l-4 border-red-500 rounded-xl shadow-md text-red-800">
            <strong className="block mb-1">Error</strong>
            {error}
          </div>
        )}

        {success && (
          <div className="mb-8 p-5 bg-white/95 border-l-4 border-green-500 rounded-xl shadow-md text-green-800 animate-fade-in">
            <strong className="block mb-1">Success</strong>
            {success}
          </div>
        )}

        {/* White card - matches dashboard card appearance */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">

          {/* Card header with gradient - consistent with dashboard accents */}
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-7 text-white">
            <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
              <span className="text-3xl md:text-4xl">✉️</span>
              New Secure Contact
            </h2>
          </div>

          {/* Form content */}
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 md:p-10 space-y-6 md:space-y-8">
            {/* Recipient */}
            <div>
              <label className="block text-gray-700 font-medium mb-2 text-base md:text-lg">
                Recipient <span className="text-red-600">*</span>
              </label>
              <select
                name="recipientId"
                value={formData.recipientId}
                onChange={handleChange}
                required
                className="w-full border border-gray-300 rounded-xl px-4 py-3 md:px-5 md:py-3.5 text-base focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all bg-white shadow-sm"
              >
                <option value="">Select recipient...</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>
                    {u.username} • {u.email} • {u.role}
                  </option>
                ))}
              </select>
            </div>

            {/* Subject */}
            <div>
              <label className="block text-gray-700 font-medium mb-2 text-base md:text-lg">
                Subject <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                maxLength={200}
                placeholder="Enter subject..."
                className="w-full border border-gray-300 rounded-xl px-4 py-3 md:px-5 md:py-3.5 text-base focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all bg-white shadow-sm placeholder-gray-500"
              />
            </div>

            {/* Priority */}
            <div>
              <label className="block text-gray-700 font-medium mb-2 text-base md:text-lg">
                Priority
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 md:px-5 md:py-3.5 text-base focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all bg-white shadow-sm"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            {/* Message */}
            <div>
              <label className="block text-gray-700 font-medium mb-2 text-base md:text-lg">
                Message <span className="text-red-600">*</span>
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows={8}
                placeholder="Type your message here... (will be encrypted)"
                className="w-full border border-gray-300 rounded-xl px-4 py-3 md:px-5 md:py-4 text-base focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all bg-white shadow-sm placeholder-gray-500 resize-y min-h-[140px] md:min-h-[180px]"
              />
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4 md:pt-6">
              <button
                type="submit"
                disabled={loading || !formData.recipientId || !formData.subject.trim() || !formData.message.trim()}
                className={`flex-1 py-3.5 md:py-4 px-6 md:px-8 rounded-2xl font-semibold text-base md:text-lg transition-all shadow-md ${
                  loading
                    ? 'bg-gray-400 cursor-not-allowed text-gray-700'
                    : 'bg-purple-600 hover:bg-purple-700 text-white hover:shadow-purple-500/40'
                }`}
              >
                {loading ? 'Sending...' : '🔒 Send Encrypted Message'}
              </button>

              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="flex-1 sm:flex-none py-3.5 md:py-4 px-6 md:px-8 rounded-2xl font-semibold bg-gray-200 hover:bg-gray-300 text-gray-800 border border-gray-300 transition-all text-base md:text-lg"
              >
                Cancel
              </button>
            </div>
          </form>

          {/* Security features section */}
          <div className="px-6 sm:px-8 md:px-10 py-6 border-t border-gray-200 bg-gray-50">
            <h3 className="text-lg md:text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <span className="text-2xl">🛡️</span>
              Security Features
            </h3>
            <div className="grid sm:grid-cols-2 gap-3 md:gap-4 text-sm md:text-base text-gray-700">
              <div>• AES-256-CBC encryption</div>
              <div>• HMAC-SHA256 digital signature</div>
              <div>• SHA-256 message hash</div>
              <div>• QR metadata encoding</div>
              <div className="sm:col-span-2">• Only sender and recipient can decrypt</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SendContact;
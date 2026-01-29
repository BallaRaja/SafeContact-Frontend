import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { contactAPI } from '../../services/api';

const ViewContacts = ({ user }) => {
  const { type } = useParams(); // 'received' or 'sent'
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchContacts();
  }, [type, page]);

  const fetchContacts = async () => {
    setLoading(true);
    setError('');
    try {
      const response = type === 'received'
        ? await contactAPI.getReceived({ page, limit: 10 })
        : await contactAPI.getSent({ page, limit: 10 });

      setContacts(response.data.contacts || []);
      setTotalPages(response.data.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const viewContactDetails = async (contactId) => {
    try {
      const response = await contactAPI.getById(contactId);
      setSelectedContact(response.data.contact);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load message details');
    }
  };

  const deleteContact = async (contactId) => {
    if (!window.confirm('Delete this message permanently?')) return;

    try {
      await contactAPI.delete(contactId);
      setContacts(contacts.filter(c => c.id !== contactId));
      if (selectedContact?.id === contactId) setSelectedContact(null);
      alert('Message deleted');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete');
    }
  };

  const getPriorityBadge = (priority) => {
    const map = {
      low:    { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Low' },
      medium: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Medium' },
      high:   { bg: 'bg-red-100', text: 'text-red-800', label: 'High' }
    };
    return map[priority?.toLowerCase()] || { bg: 'bg-gray-100', text: 'text-gray-800', label: priority || 'Unknown' };
  };

  // Helper to safely get sender/recipient display info
  const getPartyDisplay = (party, fallback = 'Unknown') => {
    if (!party) return { name: fallback, email: '—' };
    return {
      name: party.username || party.email?.split('@')[0] || fallback,
      email: party.email || '—'
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-950 flex items-center justify-center">
        <div className="text-white text-xl flex items-center gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-white"></div>
          Loading messages...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-950 px-4 sm:px-6 lg:px-8 py-10">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mb-3">
            {type === 'received' ? '📥 Received Messages' : '📤 Sent Messages'}
          </h1>
          <p className="text-purple-200 text-lg">
            {type === 'received'
              ? 'Messages sent to you (decrypted on open)'
              : 'Your outgoing encrypted messages'}
          </p>
        </div>

        {error && (
          <div className="mb-8 p-5 bg-white border-l-4 border-red-500 rounded-xl shadow-md text-red-800">
            <strong>Error:</strong> {error}
          </div>
        )}

        {contacts.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-2xl p-12 text-center">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">No messages yet</h3>
            <p className="text-gray-600 mb-8 text-lg">
              {type === 'received'
                ? "You haven't received any secure messages yet."
                : "You haven't sent any secure messages yet."}
            </p>
            {type === 'sent' && (
              <button
                onClick={() => navigate('/send-contact')}
                className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-2xl font-semibold text-lg shadow-lg shadow-purple-500/30 transition-all"
              >
                Send Your First Message →
              </button>
            )}
          </div>
        ) : (
          <div className="grid lg:grid-cols-5 gap-6">

            {/* Left – Contact List */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 text-white">
                  <h3 className="text-xl md:text-2xl font-bold">
                    {type === 'received' ? 'Inbox' : 'Sent'} ({contacts.length})
                  </h3>
                </div>

                <div className="divide-y divide-gray-200 max-h-[70vh] overflow-y-auto">
                  {contacts.map((contact) => {
                    const badge = getPriorityBadge(contact.priority);
                    const isSelected = selectedContact?.id === contact.id;

                    const otherParty = type === 'received' ? contact.sender : contact.recipient;
                    const { name, email } = getPartyDisplay(otherParty, type === 'received' ? 'Unknown sender' : 'Unknown recipient');

                    return (
                      <div
                        key={contact.id}
                        onClick={() => viewContactDetails(contact.id)}
                        className={`p-5 cursor-pointer hover:bg-purple-50 transition-colors ${
                          isSelected ? 'bg-purple-50 border-l-4 border-purple-600' : ''
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div className="font-semibold text-gray-900">
                            {name}
                            <span className="text-sm text-gray-500 ml-2">({email})</span>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${badge.bg} ${badge.text}`}>
                            {badge.label}
                          </span>
                        </div>

                        <div className="text-gray-800 font-medium mb-1.5 truncate">
                          {contact.subject || '(No subject)'}
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-3">
                            {!contact.isRead && type === 'received' && (
                              <span className="px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                                New
                              </span>
                            )}
                            <span className="text-gray-500">
                              {new Date(contact.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between p-5 border-t border-gray-200 bg-gray-50">
                    <button
                      className="px-5 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 transition"
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      ← Previous
                    </button>
                    <span className="text-gray-700 font-medium">
                      Page {page} of {totalPages}
                    </span>
                    <button
                      className="px-5 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 transition"
                      onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                    >
                      Next →
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right – Detail View */}
            <div className="lg:col-span-3">
              {selectedContact ? (
                <div className="bg-white rounded-3xl shadow-2xl p-6 md:p-8 lg:p-10">
                  <h3 className="text-2xl font-bold text-gray-900 mb-6">Message Details</h3>

                  <div className="space-y-5 text-gray-800">
                    <div className="flex justify-between py-3 border-b border-gray-100">
                      <strong className="w-24">From:</strong>
                      <span>
                        {getPartyDisplay(selectedContact.sender, 'Unknown sender').name} 
                        ({getPartyDisplay(selectedContact.sender).email})
                      </span>
                    </div>
                    <div className="flex justify-between py-3 border-b border-gray-100">
                      <strong className="w-24">To:</strong>
                      <span>
                        {getPartyDisplay(selectedContact.recipient, 'Unknown recipient').name} 
                        ({getPartyDisplay(selectedContact.recipient).email})
                      </span>
                    </div>
                    <div className="flex justify-between py-3 border-b border-gray-100">
                      <strong className="w-24">Subject:</strong>
                      <span className="font-medium">{selectedContact.subject || '(No subject)'}</span>
                    </div>
                    <div className="flex justify-between py-3 border-b border-gray-100">
                      <strong className="w-24">Priority:</strong>
                      <span className={`px-4 py-1 rounded-full text-sm font-medium ${
                        getPriorityBadge(selectedContact.priority).bg + ' ' + getPriorityBadge(selectedContact.priority).text
                      }`}>
                        {getPriorityBadge(selectedContact.priority).label}
                      </span>
                    </div>
                    <div className="flex justify-between py-3 border-b border-gray-100">
                      <strong className="w-24">Status:</strong>
                      <span>
                        {selectedContact.isRead ? (
                          <span className="px-4 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                            Read
                          </span>
                        ) : (
                          <span className="px-4 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                            Unread
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between py-3 border-b border-gray-100">
                      <strong className="w-24">Sent:</strong>
                      <span>{new Date(selectedContact.createdAt).toLocaleString()}</span>
                    </div>
                    {selectedContact.readAt && (
                      <div className="flex justify-between py-3 border-b border-gray-100">
                        <strong className="w-24">Read at:</strong>
                        <span>{new Date(selectedContact.readAt).toLocaleString()}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-8">
                    <strong className="block text-lg mb-3 text-gray-900">Message (Decrypted):</strong>
                    <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200 whitespace-pre-wrap text-gray-800 leading-relaxed">
                      {selectedContact.message || '(No message content)'}
                    </div>
                  </div>

                  <div className="mt-8 p-6 bg-green-50/50 border border-green-200 rounded-2xl">
                    <strong className="block text-lg mb-4 text-gray-900 flex items-center gap-2">
                      <span className="text-xl">🛡️</span>
                      Security Verification
                    </strong>
                    <div className="space-y-3 text-gray-800">
                      <div className="flex items-center gap-3">
                        {selectedContact.signatureValid ? '✅ Valid' : '❌ Invalid'} Digital Signature
                      </div>
                      <div className="flex items-center gap-3">
                        ✅ Message Hash: {selectedContact.messageHash?.substring(0, 16) || '—'}...
                      </div>
                      <div className="flex items-center gap-3">
                        ✅ Encryption: AES-256-CBC
                      </div>
                    </div>
                  </div>

                  {selectedContact.qrCode && (
                    <div className="mt-8">
                      <strong className="block text-lg mb-3 text-gray-900">QR Code (Metadata)</strong>
                      <div className="inline-block p-4 bg-white border border-gray-200 rounded-2xl shadow-sm">
                        <img
                          src={selectedContact.qrCode}
                          alt="Contact QR Code"
                          className="max-w-[220px] h-auto"
                        />
                      </div>
                    </div>
                  )}

                  <div className="mt-10 flex flex-wrap gap-4">
                    {(user?.role === 'admin' || user?.role === 'manager') && (
                      <button
                        onClick={() => deleteContact(selectedContact.id)}
                        className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-medium shadow-md transition-all"
                      >
                        Delete Message
                      </button>
                    )}
                    <button
                      onClick={() => setSelectedContact(null)}
                      className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-3 rounded-xl font-medium border border-gray-300 transition-all"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-3xl shadow-2xl p-12 text-center text-gray-600">
                  <h3 className="text-2xl font-bold text-gray-800 mb-4">Select a message</h3>
                  <p className="text-lg">
                    Click any message from the list on the left to view its content and security details.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewContacts;
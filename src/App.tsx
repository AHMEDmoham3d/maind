import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { supabase, type Contact } from './lib/supabase';
import ContactList from './components/ContactList';
import ContactDetail from './components/ContactDetail';
import AddContactModal from './components/AddContactModal';
import MapView from './components/MapView';

function App() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    try {
      const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setContacts(data || []);
    } catch (error) {
      console.error('Error loading contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddContact = () => {
    setShowAddModal(true);
  };

  const handleContactAdded = () => {
    loadContacts();
    setShowAddModal(false);
  };

  const handleContactSelect = (contact: Contact) => {
    setSelectedContact(contact);
  };

  const handleBack = () => {
    setSelectedContact(null);
  };

  const handleShowMap = () => {
    setShowMap(true);
  };

  const handleCloseMap = () => {
    setShowMap(false);
  };

  if (showMap) {
    return <MapView contacts={contacts} onClose={handleCloseMap} />;
  }

  if (selectedContact) {
    return (
      <ContactDetail
        contact={selectedContact}
        onBack={handleBack}
        onUpdate={loadContacts}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-md mx-auto bg-white min-h-screen shadow-xl">
        <div className="sticky top-0 z-10 bg-gradient-to-r from-slate-800 to-slate-900 text-white p-4 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-2xl font-bold">Partnerships</h1>
            <button
              onClick={handleAddContact}
              className="bg-emerald-500 hover:bg-emerald-600 text-white p-3 rounded-full shadow-lg transition-all transform hover:scale-105 active:scale-95"
            >
              <Plus size={24} />
            </button>
          </div>
          <p className="text-slate-300 text-sm">Track your outreach progress</p>
        </div>

        <div className="p-4">
          <button
            onClick={handleShowMap}
            className="w-full mb-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-3 px-4 rounded-xl font-semibold shadow-md transition-all transform hover:scale-[1.02] active:scale-[0.98]"
          >
            View Partnership Map
          </button>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-300 border-t-slate-800"></div>
            </div>
          ) : (
            <ContactList
              contacts={contacts}
              onSelectContact={handleContactSelect}
            />
          )}
        </div>

        {showAddModal && (
          <AddContactModal
            onClose={() => setShowAddModal(false)}
            onContactAdded={handleContactAdded}
          />
        )}
      </div>
    </div>
  );
}

export default App;

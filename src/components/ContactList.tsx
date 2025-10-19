import { Building2, Dumbbell, Heart } from 'lucide-react';
import type { Contact } from '../lib/supabase';

interface ContactListProps {
  contacts: Contact[];
  onSelectContact: (contact: Contact) => void;
}

function ContactList({ contacts, onSelectContact }: ContactListProps) {
  const getIcon = (type: string) => {
    switch (type) {
      case 'clinic':
        return <Building2 size={24} className="text-blue-500" />;
      case 'gym':
        return <Dumbbell size={24} className="text-emerald-500" />;
      case 'hospital':
        return <Heart size={24} className="text-red-500" />;
      default:
        return <Building2 size={24} className="text-gray-500" />;
    }
  };

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'clinic':
        return 'bg-blue-100 text-blue-700';
      case 'gym':
        return 'bg-emerald-100 text-emerald-700';
      case 'hospital':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  if (contacts.length === 0) {
    return (
      <div className="text-center py-12">
        <Building2 size={64} className="mx-auto text-slate-300 mb-4" />
        <p className="text-slate-500 text-lg font-medium mb-2">No contacts yet</p>
        <p className="text-slate-400 text-sm">Tap the + button to add your first contact</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {contacts.map((contact) => (
        <button
          key={contact.id}
          onClick={() => onSelectContact(contact)}
          className="w-full bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all transform hover:scale-[1.02] active:scale-[0.98] text-left"
        >
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-1">
              {contact.image_url ? (
                <img
                  src={contact.image_url}
                  alt={contact.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-slate-200"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
                  {getIcon(contact.type)}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-slate-800 text-lg mb-1 truncate">
                {contact.name}
              </h3>
              {contact.specialty && (
                <p className="text-slate-600 text-sm mb-2">{contact.specialty}</p>
              )}
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-full ${getTypeBadgeColor(
                    contact.type
                  )}`}
                >
                  {contact.type.charAt(0).toUpperCase() + contact.type.slice(1)}
                </span>
                {contact.address && (
                  <span className="text-xs text-slate-500 truncate">
                    {contact.address}
                  </span>
                )}
              </div>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}

export default ContactList;

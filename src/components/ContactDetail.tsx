import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Calendar,
  FileText,
  Image as ImageIcon,
  Edit2,
  Plus,
  Trash2,
  Camera,
} from 'lucide-react';
import { supabase, type Contact, type ContactTracking } from '../lib/supabase';
import TrackingSection from './detail/TrackingSection';
import ArticlesSection from './detail/ArticlesSection';
import ImagesSection from './detail/ImagesSection';
import ServicesSection from './detail/ServicesSection';
import NotesSection from './detail/NotesSection';
import AppointmentsSection from './detail/AppointmentsSection';
import ImageUploadModal from './ImageUploadModal';

interface ContactDetailProps {
  contact: Contact;
  onBack: () => void;
  onUpdate: () => void;
}

function ContactDetail({ contact, onBack, onUpdate }: ContactDetailProps) {
  const [tracking, setTracking] = useState<ContactTracking | null>(null);
  const [activeTab, setActiveTab] = useState<'tracking' | 'articles' | 'images' | 'services' | 'notes' | 'appointments'>('tracking');
  const [loading, setLoading] = useState(true);
  const [showImageModal, setShowImageModal] = useState(false);

  useEffect(() => {
    loadTracking();
  }, [contact.id]);

  const loadTracking = async () => {
    try {
      const { data, error } = await supabase
        .from('contact_tracking')
        .select('*')
        .eq('contact_id', contact.id)
        .maybeSingle();

      if (error) throw error;
      setTracking(data);
    } catch (error) {
      console.error('Error loading tracking:', error);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'tracking', label: 'Tracking', icon: Edit2 },
    { id: 'articles', label: 'Articles', icon: FileText },
    { id: 'images', label: 'Images', icon: ImageIcon },
    { id: 'services', label: 'Services', icon: Plus },
    { id: 'notes', label: 'Notes', icon: FileText },
    { id: 'appointments', label: 'Meetings', icon: Calendar },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-md mx-auto bg-white min-h-screen shadow-xl">
        <div className="sticky top-0 z-10 bg-gradient-to-r from-slate-800 to-slate-900 text-white">
          <div className="p-4">
            <button
              onClick={onBack}
              className="mb-4 p-2 hover:bg-slate-700 rounded-full transition-colors"
            >
              <ArrowLeft size={24} />
            </button>

            <div className="flex items-start gap-4">
              <div className="relative">
                {contact.image_url ? (
                  <img
                    src={contact.image_url}
                    alt={contact.name}
                    className="w-20 h-20 rounded-full object-cover border-4 border-white/20 shadow-lg"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-slate-700 flex items-center justify-center border-4 border-white/20 shadow-lg">
                    <span className="text-3xl font-bold text-white">
                      {contact.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                <button
                  onClick={() => setShowImageModal(true)}
                  className="absolute -bottom-1 -right-1 bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-full shadow-lg transition-all transform hover:scale-110 active:scale-95"
                >
                  <Camera size={16} />
                </button>
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold mb-1">{contact.name}</h1>
                {contact.specialty && (
                  <p className="text-slate-300 text-sm mb-1">{contact.specialty}</p>
                )}
                <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-medium">
                  {contact.type.charAt(0).toUpperCase() + contact.type.slice(1)}
                </span>
              </div>
            </div>

            {contact.address && (
              <p className="mt-3 text-slate-300 text-sm">{contact.address}</p>
            )}
          </div>

          <div className="flex overflow-x-auto scrollbar-hide border-t border-white/10">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 min-w-[100px] py-3 px-2 text-xs font-semibold transition-all ${
                  activeTab === tab.id
                    ? 'bg-white/20 text-white border-b-2 border-white'
                    : 'text-slate-300 hover:bg-white/10'
                }`}
              >
                <tab.icon size={16} className="mx-auto mb-1" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-300 border-t-slate-800"></div>
            </div>
          ) : (
            <>
              {activeTab === 'tracking' && (
                <TrackingSection
                  contactId={contact.id}
                  tracking={tracking}
                  onUpdate={loadTracking}
                />
              )}
              {activeTab === 'articles' && <ArticlesSection contactId={contact.id} />}
              {activeTab === 'images' && <ImagesSection contactId={contact.id} />}
              {activeTab === 'services' && <ServicesSection contactId={contact.id} />}
              {activeTab === 'notes' && <NotesSection contactId={contact.id} />}
              {activeTab === 'appointments' && <AppointmentsSection contactId={contact.id} />}
            </>
          )}
        </div>

        {showImageModal && (
          <ImageUploadModal
            contactId={contact.id}
            onClose={() => setShowImageModal(false)}
            onImageUploaded={() => {
              setShowImageModal(false);
              onUpdate();
            }}
          />
        )}
      </div>
    </div>
  );
}

export default ContactDetail;

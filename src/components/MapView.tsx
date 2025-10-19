import { ArrowLeft, MapPin, Building2, Dumbbell, Heart } from 'lucide-react';
import type { Contact } from '../lib/supabase';

interface MapViewProps {
  contacts: Contact[];
  onClose: () => void;
}

function MapView({ contacts, onClose }: MapViewProps) {
  const contactsWithLocation = contacts.filter(
    (c) => c.latitude !== null && c.longitude !== null
  );

  const getIcon = (type: string) => {
    switch (type) {
      case 'clinic':
        return <Building2 size={20} className="text-blue-500" />;
      case 'gym':
        return <Dumbbell size={20} className="text-emerald-500" />;
      case 'hospital':
        return <Heart size={20} className="text-red-500" />;
      default:
        return <Building2 size={20} className="text-gray-500" />;
    }
  };

  const getMarkerColor = (type: string) => {
    switch (type) {
      case 'clinic':
        return 'bg-blue-500';
      case 'gym':
        return 'bg-emerald-500';
      case 'hospital':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const centerLat =
    contactsWithLocation.length > 0
      ? contactsWithLocation.reduce((sum, c) => sum + (c.latitude || 0), 0) /
        contactsWithLocation.length
      : 0;

  const centerLng =
    contactsWithLocation.length > 0
      ? contactsWithLocation.reduce((sum, c) => sum + (c.longitude || 0), 0) /
        contactsWithLocation.length
      : 0;

  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${centerLng - 0.1},${centerLat - 0.1},${centerLng + 0.1},${centerLat + 0.1}&layer=mapnik&marker=${centerLat},${centerLng}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-md mx-auto bg-white min-h-screen shadow-xl">
        <div className="sticky top-0 z-10 bg-gradient-to-r from-slate-800 to-slate-900 text-white p-4 shadow-lg">
          <button
            onClick={onClose}
            className="mb-4 p-2 hover:bg-slate-700 rounded-full transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex items-center gap-2 mb-2">
            <MapPin size={28} />
            <h1 className="text-2xl font-bold">Partnership Map</h1>
          </div>
          <p className="text-slate-300 text-sm">
            {contactsWithLocation.length} location{contactsWithLocation.length !== 1 ? 's' : ''} marked
          </p>
        </div>

        <div className="p-4">
          {contactsWithLocation.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center shadow-sm">
              <MapPin size={64} className="mx-auto text-slate-300 mb-4" />
              <h3 className="font-semibold text-slate-800 text-lg mb-2">
                No Locations Yet
              </h3>
              <p className="text-slate-600 text-sm">
                Add latitude and longitude coordinates to your contacts to see them on the map
              </p>
            </div>
          ) : (
            <>
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-md mb-4">
                <iframe
                  src={mapUrl}
                  className="w-full h-96 border-0"
                  title="Partnership Map"
                />
                <div className="p-3 bg-slate-50 border-t border-slate-200">
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${centerLat}&mlon=${centerLng}#map=12/${centerLat}/${centerLng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    View larger map →
                  </a>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-slate-800 text-lg mb-3">All Locations</h3>
                {contactsWithLocation.map((contact) => (
                  <div
                    key={contact.id}
                    className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex-shrink-0 w-10 h-10 ${getMarkerColor(
                          contact.type
                        )} rounded-full flex items-center justify-center text-white shadow-md`}
                      >
                        {getIcon(contact.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-slate-800 mb-1">
                          {contact.name}
                        </h4>
                        {contact.address && (
                          <p className="text-sm text-slate-600 mb-2 flex items-start gap-1">
                            <MapPin size={14} className="mt-0.5 flex-shrink-0" />
                            <span>{contact.address}</span>
                          </p>
                        )}
                        <p className="text-xs text-slate-500 font-mono">
                          {contact.latitude?.toFixed(6)}, {contact.longitude?.toFixed(6)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default MapView;

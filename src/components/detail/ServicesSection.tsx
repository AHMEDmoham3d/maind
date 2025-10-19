import { useState, useEffect } from 'react';
import { Plus, Trash2, ThumbsUp, ThumbsDown } from 'lucide-react';
import { supabase, type Service } from '../../lib/supabase';

interface ServicesSectionProps {
  contactId: string;
}

function ServicesSection({ contactId }: ServicesSectionProps) {
  const [services, setServices] = useState<Service[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newService, setNewService] = useState({ service_name: '', wanted: true });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadServices();
  }, [contactId]);

  const loadServices = async () => {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setServices(data || []);
    } catch (error) {
      console.error('Error loading services:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddService = async () => {
    if (!newService.service_name.trim()) return;

    try {
      const { error } = await supabase.from('services').insert([
        {
          contact_id: contactId,
          service_name: newService.service_name,
          wanted: newService.wanted,
        },
      ]);

      if (error) throw error;
      setNewService({ service_name: '', wanted: true });
      setShowAddForm(false);
      loadServices();
    } catch (error) {
      console.error('Error adding service:', error);
      alert('Failed to add service');
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!confirm('Delete this service?')) return;

    try {
      const { error } = await supabase.from('services').delete().eq('id', id);

      if (error) throw error;
      loadServices();
    } catch (error) {
      console.error('Error deleting service:', error);
    }
  };

  const wantedServices = services.filter((s) => s.wanted);
  const unwantedServices = services.filter((s) => !s.wanted);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-300 border-t-slate-800"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <button
        onClick={() => setShowAddForm(true)}
        className="w-full py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white rounded-xl font-semibold shadow-md transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
      >
        <Plus size={20} />
        Add Service
      </button>

      {showAddForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
          <input
            type="text"
            value={newService.service_name}
            onChange={(e) => setNewService({ ...newService, service_name: e.target.value })}
            placeholder="Service name"
            className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={() => setNewService({ ...newService, wanted: true })}
              className={`flex-1 py-2 px-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                newService.wanted
                  ? 'bg-emerald-500 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <ThumbsUp size={16} />
              Wanted
            </button>
            <button
              onClick={() => setNewService({ ...newService, wanted: false })}
              className={`flex-1 py-2 px-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                !newService.wanted
                  ? 'bg-red-500 text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <ThumbsDown size={16} />
              Unwanted
            </button>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowAddForm(false)}
              className="flex-1 py-2 border-2 border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleAddService}
              className="flex-1 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-all"
            >
              Add
            </button>
          </div>
        </div>
      )}

      {wantedServices.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <h3 className="font-semibold text-emerald-700 mb-3 flex items-center gap-2">
            <ThumbsUp size={18} />
            Wanted Services
          </h3>
          <div className="space-y-2">
            {wantedServices.map((service) => (
              <div
                key={service.id}
                className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg"
              >
                <span className="text-sm font-medium text-slate-800">
                  {service.service_name}
                </span>
                <button
                  onClick={() => handleDeleteService(service.id)}
                  className="p-1 text-red-500 hover:bg-red-100 rounded transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {unwantedServices.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <h3 className="font-semibold text-red-700 mb-3 flex items-center gap-2">
            <ThumbsDown size={18} />
            Unwanted Services
          </h3>
          <div className="space-y-2">
            {unwantedServices.map((service) => (
              <div
                key={service.id}
                className="flex items-center justify-between p-3 bg-red-50 rounded-lg"
              >
                <span className="text-sm font-medium text-slate-800">
                  {service.service_name}
                </span>
                <button
                  onClick={() => handleDeleteService(service.id)}
                  className="p-1 text-red-500 hover:bg-red-100 rounded transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {services.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-500">No services yet</p>
        </div>
      )}
    </div>
  );
}

export default ServicesSection;

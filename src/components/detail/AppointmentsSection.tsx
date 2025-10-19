import { useState, useEffect } from 'react';
import { Plus, Trash2, Check, Calendar } from 'lucide-react';
import { supabase, type Appointment } from '../../lib/supabase';

interface AppointmentsSectionProps {
  contactId: string;
}

function AppointmentsSection({ contactId }: AppointmentsSectionProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAppointment, setNewAppointment] = useState({
    appointment_date: '',
    notes: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAppointments();
  }, [contactId]);

  const loadAppointments = async () => {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .eq('contact_id', contactId)
        .order('appointment_date', { ascending: true });

      if (error) throw error;
      setAppointments(data || []);
    } catch (error) {
      console.error('Error loading appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAppointment = async () => {
    if (!newAppointment.appointment_date) return;

    try {
      const { error } = await supabase.from('appointments').insert([
        {
          contact_id: contactId,
          appointment_date: newAppointment.appointment_date,
          notes: newAppointment.notes,
        },
      ]);

      if (error) throw error;
      setNewAppointment({ appointment_date: '', notes: '' });
      setShowAddForm(false);
      loadAppointments();
    } catch (error) {
      console.error('Error adding appointment:', error);
      alert('Failed to add appointment');
    }
  };

  const handleToggleCompleted = async (appointment: Appointment) => {
    try {
      const { error } = await supabase
        .from('appointments')
        .update({
          completed: !appointment.completed,
        })
        .eq('id', appointment.id);

      if (error) throw error;
      loadAppointments();
    } catch (error) {
      console.error('Error updating appointment:', error);
    }
  };

  const handleDeleteAppointment = async (id: string) => {
    if (!confirm('Delete this appointment?')) return;

    try {
      const { error } = await supabase.from('appointments').delete().eq('id', id);

      if (error) throw error;
      loadAppointments();
    } catch (error) {
      console.error('Error deleting appointment:', error);
    }
  };

  const upcomingAppointments = appointments.filter((a) => !a.completed);
  const completedAppointments = appointments.filter((a) => a.completed);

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
        Add Appointment
      </button>

      {showAddForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Date & Time
            </label>
            <input
              type="datetime-local"
              value={newAppointment.appointment_date}
              onChange={(e) =>
                setNewAppointment({ ...newAppointment, appointment_date: e.target.value })
              }
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Notes
            </label>
            <textarea
              value={newAppointment.notes}
              onChange={(e) =>
                setNewAppointment({ ...newAppointment, notes: e.target.value })
              }
              rows={3}
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
              placeholder="Appointment notes..."
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowAddForm(false)}
              className="flex-1 py-2 border-2 border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleAddAppointment}
              className="flex-1 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-all"
            >
              Add
            </button>
          </div>
        </div>
      )}

      {upcomingAppointments.length > 0 && (
        <div>
          <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <Calendar size={18} />
            Upcoming
          </h3>
          <div className="space-y-3">
            {upcomingAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="bg-white border-2 border-blue-200 rounded-xl p-4 shadow-sm"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <p className="font-semibold text-slate-800 mb-1">
                      {new Date(appointment.appointment_date).toLocaleString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </p>
                    {appointment.notes && (
                      <p className="text-sm text-slate-600">{appointment.notes}</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleDeleteAppointment(appointment.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <button
                  onClick={() => handleToggleCompleted(appointment)}
                  className="w-full py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                >
                  <Check size={16} />
                  Mark as Completed
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {completedAppointments.length > 0 && (
        <div>
          <h3 className="font-semibold text-slate-700 mb-3 flex items-center gap-2">
            <Check size={18} />
            Completed
          </h3>
          <div className="space-y-3">
            {completedAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm opacity-75"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="font-semibold text-slate-800 mb-1 line-through">
                      {new Date(appointment.appointment_date).toLocaleString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </p>
                    {appointment.notes && (
                      <p className="text-sm text-slate-600">{appointment.notes}</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleDeleteAppointment(appointment.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {appointments.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-500">No appointments yet</p>
        </div>
      )}
    </div>
  );
}

export default AppointmentsSection;

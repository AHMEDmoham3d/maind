import { useState, useEffect } from 'react';
import { Check, X } from 'lucide-react';
import { supabase, type ContactTracking } from '../../lib/supabase';

interface TrackingSectionProps {
  contactId: string;
  tracking: ContactTracking | null;
  onUpdate: () => void;
}

function TrackingSection({ contactId, tracking, onUpdate }: TrackingSectionProps) {
  const [formData, setFormData] = useState({
    sent_join_request: false,
    approved: false,
    is_interested: null as boolean | null,
    interest_reason: '',
    total_articles_requested: 0,
    free_articles_completed: false,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (tracking) {
      setFormData({
        sent_join_request: tracking.sent_join_request,
        approved: tracking.approved,
        is_interested: tracking.is_interested,
        interest_reason: tracking.interest_reason,
        total_articles_requested: tracking.total_articles_requested,
        free_articles_completed: tracking.free_articles_completed,
      });
    }
  }, [tracking]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const updateData = {
        ...formData,
        join_request_date: formData.sent_join_request ? new Date().toISOString() : tracking?.join_request_date,
        approval_date: formData.approved ? new Date().toISOString() : tracking?.approval_date,
        updated_at: new Date().toISOString(),
      };

      if (tracking) {
        const { error } = await supabase
          .from('contact_tracking')
          .update(updateData)
          .eq('contact_id', contactId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('contact_tracking')
          .insert([{ ...updateData, contact_id: contactId }]);
        if (error) throw error;
      }

      onUpdate();
    } catch (error) {
      console.error('Error saving tracking:', error);
      alert('Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
        <h3 className="font-semibold text-slate-800 mb-4">Request Status</h3>

        <div className="space-y-4">
          <label className="flex items-center justify-between p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors">
            <span className="text-sm font-medium text-slate-700">Sent Join Request</span>
            <input
              type="checkbox"
              checked={formData.sent_join_request}
              onChange={(e) =>
                setFormData({ ...formData, sent_join_request: e.target.checked })
              }
              className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
          </label>

          <label className="flex items-center justify-between p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors">
            <span className="text-sm font-medium text-slate-700">Approved by Contact</span>
            <input
              type="checkbox"
              checked={formData.approved}
              onChange={(e) => setFormData({ ...formData, approved: e.target.checked })}
              className="w-5 h-5 text-emerald-600 rounded focus:ring-2 focus:ring-emerald-500"
            />
          </label>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
        <h3 className="font-semibold text-slate-800 mb-4">Interest Level</h3>

        <div className="flex gap-3 mb-4">
          <button
            onClick={() => setFormData({ ...formData, is_interested: true })}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
              formData.is_interested === true
                ? 'bg-emerald-500 text-white shadow-md'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Check size={20} />
            Interested
          </button>
          <button
            onClick={() => setFormData({ ...formData, is_interested: false })}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
              formData.is_interested === false
                ? 'bg-red-500 text-white shadow-md'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <X size={20} />
            Not Interested
          </button>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Interest Reason
          </label>
          <textarea
            value={formData.interest_reason}
            onChange={(e) =>
              setFormData({ ...formData, interest_reason: e.target.value })
            }
            rows={3}
            className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
            placeholder="Why are they interested or not interested?"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
        <h3 className="font-semibold text-slate-800 mb-4">Article Tracking</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Total Articles Requested
            </label>
            <input
              type="number"
              value={formData.total_articles_requested}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  total_articles_requested: parseInt(e.target.value) || 0,
                })
              }
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              min="0"
            />
          </div>

          <label className="flex items-center justify-between p-3 bg-slate-50 rounded-lg cursor-pointer hover:bg-slate-100 transition-colors">
            <span className="text-sm font-medium text-slate-700">Free Articles Completed</span>
            <input
              type="checkbox"
              checked={formData.free_articles_completed}
              onChange={(e) =>
                setFormData({ ...formData, free_articles_completed: e.target.checked })
              }
              className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
          </label>
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-xl font-semibold shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-[1.02] active:scale-[0.98]"
      >
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  );
}

export default TrackingSection;

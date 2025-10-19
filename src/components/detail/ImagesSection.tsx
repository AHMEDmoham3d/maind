import { useState, useEffect } from 'react';
import { Plus, Trash2, Check } from 'lucide-react';
import { supabase, type Image } from '../../lib/supabase';

interface ImagesSectionProps {
  contactId: string;
}

function ImagesSection({ contactId }: ImagesSectionProps) {
  const [images, setImages] = useState<Image[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newImage, setNewImage] = useState({ image_url: '', description: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadImages();
  }, [contactId]);

  const loadImages = async () => {
    try {
      const { data, error } = await supabase
        .from('images')
        .select('*')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setImages(data || []);
    } catch (error) {
      console.error('Error loading images:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddImage = async () => {
    if (!newImage.image_url.trim()) return;

    try {
      const { error } = await supabase.from('images').insert([
        {
          contact_id: contactId,
          image_url: newImage.image_url,
          description: newImage.description,
        },
      ]);

      if (error) throw error;
      setNewImage({ image_url: '', description: '' });
      setShowAddForm(false);
      loadImages();
    } catch (error) {
      console.error('Error adding image:', error);
      alert('Failed to add image');
    }
  };

  const handleToggleSent = async (image: Image) => {
    try {
      const { error } = await supabase
        .from('images')
        .update({
          sent: !image.sent,
          sent_date: !image.sent ? new Date().toISOString() : null,
        })
        .eq('id', image.id);

      if (error) throw error;
      loadImages();
    } catch (error) {
      console.error('Error updating image:', error);
    }
  };

  const handleDeleteImage = async (id: string) => {
    if (!confirm('Delete this image?')) return;

    try {
      const { error } = await supabase.from('images').delete().eq('id', id);

      if (error) throw error;
      loadImages();
    } catch (error) {
      console.error('Error deleting image:', error);
    }
  };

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
        Add Image
      </button>

      {showAddForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
          <input
            type="url"
            value={newImage.image_url}
            onChange={(e) => setNewImage({ ...newImage, image_url: e.target.value })}
            placeholder="Image URL"
            className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            autoFocus
          />
          <input
            type="text"
            value={newImage.description}
            onChange={(e) => setNewImage({ ...newImage, description: e.target.value })}
            placeholder="Description (optional)"
            className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
          <div className="flex gap-2">
            <button
              onClick={() => setShowAddForm(false)}
              className="flex-1 py-2 border-2 border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleAddImage}
              className="flex-1 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-all"
            >
              Add
            </button>
          </div>
        </div>
      )}

      {images.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-500">No images yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {images.map((image) => (
            <div
              key={image.id}
              className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <img
                    src={image.image_url}
                    alt={image.description}
                    className="w-full h-48 object-cover rounded-lg mb-2"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23ddd" width="100" height="100"/%3E%3Ctext fill="%23999" x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle"%3ENo Image%3C/text%3E%3C/svg%3E';
                    }}
                  />
                  {image.description && (
                    <p className="text-sm text-slate-600">{image.description}</p>
                  )}
                </div>
                <button
                  onClick={() => handleDeleteImage(image.id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors ml-2"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <button
                onClick={() => handleToggleSent(image)}
                className={`w-full py-2 px-3 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 ${
                  image.sent
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Check size={16} />
                {image.sent ? 'Sent' : 'Not Sent'}
              </button>

              {image.sent_date && (
                <p className="text-xs text-slate-500 mt-2 text-center">
                  Sent: {new Date(image.sent_date).toLocaleDateString()}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ImagesSection;

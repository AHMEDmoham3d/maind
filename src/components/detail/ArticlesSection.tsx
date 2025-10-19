import { useState, useEffect } from 'react';
import { Plus, Trash2, Check, X } from 'lucide-react';
import { supabase, type Article } from '../../lib/supabase';

interface ArticlesSectionProps {
  contactId: string;
}

function ArticlesSection({ contactId }: ArticlesSectionProps) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newArticle, setNewArticle] = useState({ title: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadArticles();
  }, [contactId]);

  const loadArticles = async () => {
    try {
      const { data, error } = await supabase
        .from('articles')
        .select('*')
        .eq('contact_id', contactId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setArticles(data || []);
    } catch (error) {
      console.error('Error loading articles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddArticle = async () => {
    if (!newArticle.title.trim()) return;

    try {
      const { error } = await supabase.from('articles').insert([
        {
          contact_id: contactId,
          title: newArticle.title,
        },
      ]);

      if (error) throw error;
      setNewArticle({ title: '' });
      setShowAddForm(false);
      loadArticles();
    } catch (error) {
      console.error('Error adding article:', error);
      alert('Failed to add article');
    }
  };

  const handleToggleSent = async (article: Article) => {
    try {
      const { error } = await supabase
        .from('articles')
        .update({
          sent: !article.sent,
          sent_date: !article.sent ? new Date().toISOString() : null,
        })
        .eq('id', article.id);

      if (error) throw error;
      loadArticles();
    } catch (error) {
      console.error('Error updating article:', error);
    }
  };

  const handleToggleRevision = async (article: Article) => {
    try {
      const { error } = await supabase
        .from('articles')
        .update({
          revision_requested: !article.revision_requested,
        })
        .eq('id', article.id);

      if (error) throw error;
      loadArticles();
    } catch (error) {
      console.error('Error updating article:', error);
    }
  };

  const handleUpdateRevisionNotes = async (articleId: string, notes: string) => {
    try {
      const { error } = await supabase
        .from('articles')
        .update({ revision_notes: notes })
        .eq('id', articleId);

      if (error) throw error;
    } catch (error) {
      console.error('Error updating revision notes:', error);
    }
  };

  const handleDeleteArticle = async (id: string) => {
    if (!confirm('Delete this article?')) return;

    try {
      const { error } = await supabase.from('articles').delete().eq('id', id);

      if (error) throw error;
      loadArticles();
    } catch (error) {
      console.error('Error deleting article:', error);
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
        Add Article
      </button>

      {showAddForm && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <input
            type="text"
            value={newArticle.title}
            onChange={(e) => setNewArticle({ title: e.target.value })}
            placeholder="Article title"
            className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all mb-3"
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={() => setShowAddForm(false)}
              className="flex-1 py-2 border-2 border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleAddArticle}
              className="flex-1 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-all"
            >
              Add
            </button>
          </div>
        </div>
      )}

      {articles.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-500">No articles yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {articles.map((article) => (
            <div
              key={article.id}
              className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm"
            >
              <div className="flex items-start justify-between mb-3">
                <h4 className="font-semibold text-slate-800 flex-1">{article.title}</h4>
                <button
                  onClick={() => handleDeleteArticle(article.id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <div className="flex gap-2 mb-3">
                <button
                  onClick={() => handleToggleSent(article)}
                  className={`flex-1 py-2 px-3 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 ${
                    article.sent
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Check size={16} />
                  {article.sent ? 'Sent' : 'Not Sent'}
                </button>

                <button
                  onClick={() => handleToggleRevision(article)}
                  className={`flex-1 py-2 px-3 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 ${
                    article.revision_requested
                      ? 'bg-amber-500 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {article.revision_requested ? 'Revision Needed' : 'No Revision'}
                </button>
              </div>

              {article.revision_requested && (
                <textarea
                  value={article.revision_notes}
                  onChange={(e) =>
                    handleUpdateRevisionNotes(article.id, e.target.value)
                  }
                  onBlur={() => loadArticles()}
                  rows={2}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                  placeholder="Revision notes..."
                />
              )}

              {article.sent_date && (
                <p className="text-xs text-slate-500 mt-2">
                  Sent: {new Date(article.sent_date).toLocaleDateString()}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ArticlesSection;

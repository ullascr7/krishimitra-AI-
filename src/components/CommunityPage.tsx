import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  MessageCircle,
  Plus,
  Send,
  ThumbsUp,
  X,
} from 'lucide-react';
import type { CropType, Language } from '../types/agri';
import { formatCropLabel, MAIN_CROPS } from '../data/agriData';
import type { CommunityPost, CommunityTopic } from '../data/marketplaceData';

interface CommunityPageProps {
  posts: CommunityPost[];
  region: string;
  defaultCrop: CropType;
  language: Language;
  onAddPost: (post: CommunityPost) => void;
  onToggleLike: (postId: string) => void;
  onAddReply: (postId: string, author: string, text: string) => void;
}

const TOPICS: CommunityTopic[] = ['All', 'Pest Help', 'Watering', 'Market Price', 'Seeds', 'Success Story'];

export function CommunityPage({
  posts,
  region,
  defaultCrop,
  language,
  onAddPost,
  onToggleLike,
  onAddReply,
}: CommunityPageProps) {
  const [topic, setTopic] = useState<CommunityTopic>('All');
  const [showComposer, setShowComposer] = useState(false);
  const [expandedPostId, setExpandedPostId] = useState<string | null>(posts[0]?.id ?? null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  // New post form state
  const [author, setAuthor] = useState('');
  const [postTopic, setPostTopic] = useState<Exclude<CommunityTopic, 'All'>>('Pest Help');
  const [postCrop, setPostCrop] = useState<CropType>(defaultCrop);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const visiblePosts = useMemo(() => {
    return posts.filter((p) => topic === 'All' || p.topic === topic);
  }, [posts, topic]);

  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      author: author.trim() || 'Fellow Farmer',
      location: region,
      topic: postTopic,
      crop: postCrop,
      title: title.trim(),
      body: body.trim(),
      likes: 1,
      likedByMe: true,
      createdAt: 'Just now',
      replies: [],
      isUserOwned: true,
    };
    onAddPost(newPost);
    setExpandedPostId(newPost.id);
    setShowComposer(false);
    setTitle('');
    setBody('');
    setToast('Your question is now posted to the farmer community!');
    setTimeout(() => setToast(null), 3000);
  };

  const handleSendReply = (postId: string) => {
    const text = (replyDrafts[postId] ?? '').trim();
    if (!text) return;
    onAddReply(postId, 'You', text);
    setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  return (
    <div className="space-y-5">
      {toast && (
        <div className="rounded-xl bg-[#0D6B2E] text-white px-4 py-3 text-sm font-medium flex items-center gap-2 shadow-md">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0F172A]">
            {language === 'kn' ? 'ರೈತ ಸಮುದಾಯ' : language === 'hi' ? 'किसान समुदाय' : 'Farmer Community'}
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Ask fellow farmers, share what worked, and read local crop tips
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowComposer(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-sm font-semibold shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Ask Community</span>
        </button>
      </div>

      {/* Topic Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {TOPICS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTopic(item)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
              topic === item
                ? 'bg-[#0D6B2E] text-white'
                : 'bg-white border border-emerald-900/12 text-[#0D6B2E] hover:bg-[#EBF7EC]'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Posts Feed */}
      <div className="space-y-4">
        {visiblePosts.map((post) => {
          const isOpen = expandedPostId === post.id;
          return (
            <article key={post.id} className="glass-panel rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#0F172A]">{post.author}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#0D6B2E]" />
                    {post.location}
                  </span>
                  <span>·</span>
                  <span>{post.createdAt}</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#EBF7EC] text-[#0D6B2E] font-bold">
                  {post.topic} · {post.crop}
                </span>
              </div>

              <div>
                <h3 className="font-display text-base sm:text-lg font-bold text-[#0F172A]">
                  {post.title}
                </h3>
                <p className="text-sm text-slate-700 mt-1 leading-relaxed">{post.body}</p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onToggleLike(post.id)}
                  className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full transition-colors cursor-pointer ${
                    post.likedByMe
                      ? 'bg-[#0D6B2E] text-white'
                      : 'bg-[#F5F8F5] text-slate-700 hover:bg-[#EBF7EC]'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>Helpful ({post.likes})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setExpandedPostId(isOpen ? null : post.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D6B2E] hover:underline cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>
                    {post.replies.length} {post.replies.length === 1 ? 'Reply' : 'Replies'}
                  </span>
                </button>
              </div>

              {isOpen && (
                <div className="pt-3 border-t border-slate-100 space-y-3">
                  {post.replies.length > 0 && (
                    <div className="space-y-2.5">
                      {post.replies.map((rep) => (
                        <div key={rep.id} className="rounded-xl bg-[#F5F9F5] px-4 py-2.5 text-xs sm:text-sm space-y-1">
                          <div className="flex items-center gap-2 text-[11px] text-slate-500">
                            <span className="font-bold text-[#0D6B2E]">{rep.author}</span>
                            <span>·</span>
                            <span>{rep.location}</span>
                            <span>·</span>
                            <span>{rep.createdAt}</span>
                          </div>
                          <p className="text-slate-700">{rep.text}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendReply(post.id);
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={replyDrafts[post.id] ?? ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                      }
                      placeholder="Write a helpful reply..."
                      className="flex-1 px-3.5 py-2 text-sm bg-[#F5F8F5] border border-emerald-900/12 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/30"
                    />
                    <button
                      type="submit"
                      aria-label="Send reply"
                      className="px-3.5 py-2 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Reply</span>
                    </button>
                  </form>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* New Post Modal */}
      {showComposer && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="bg-[#0D6B2E] text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-base">Ask Fellow Farmers</h3>
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                aria-label="Close"
                className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmitPost} className="p-5 space-y-3.5">
              <div className="grid grid-cols-2 gap-2.5">
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Topic</span>
                  <select
                    value={postTopic}
                    onChange={(e) => setPostTopic(e.target.value as Exclude<CommunityTopic, 'All'>)}
                    className="w-full px-2.5 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    {TOPICS.filter((t) => t !== 'All').map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1 text-xs font-semibold text-slate-700">
                  <span>Crop</span>
                  <select
                    value={postCrop}
                    onChange={(e) => setPostCrop(e.target.value as CropType)}
                    className="w-full px-2.5 py-2 border border-slate-200 rounded-xl text-sm bg-white"
                  >
                    {MAIN_CROPS.map((c) => (
                      <option key={c.value} value={c.value}>
                        {formatCropLabel(c.value, language)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Your Name (optional)</span>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g., Suresh from Mandya"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Question / Heading *</span>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Best spacing for hybrid tomato?"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-slate-700">
                <span>Details *</span>
                <textarea
                  rows={3}
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Share what you see in your field so others can help..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm resize-none"
                />
              </label>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#0D6B2E] hover:bg-[#0A5424] text-white text-sm font-bold cursor-pointer"
              >
                Post to Community
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

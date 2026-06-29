import React, { useState, useEffect } from "react";
import {
  Search, Heart, Share2, MessageSquare, BookOpen, User,
  Calendar, Clock, X, Send, Sparkles, ArrowRight, Quote, Star
} from "lucide-react";
import { Blog } from "../types";

export default function BlogResources() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [readingBlog, setReadingBlog] = useState<Blog | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);

  const [blogLikes, setBlogLikes] = useState<Record<string, number>>({});
  const [likedBlogIds, setLikedBlogIds] = useState<string[]>([]);
  const [blogComments, setBlogComments] = useState<Record<string, { author: string; text: string; date: string }[]>>({
    "blog-1": [
      { author: "Sister Abimbola", text: "Truly deeply blessed. Distractions have been eating my prayer mornings. I am carving my strategic quiet altar today!", date: "2026-06-20" },
      { author: "Mirabel Adams", text: "Pastor DDK writes with so much strategic theological precision. Blessed beyond measure.", date: "2026-06-20" }
    ],
    "blog-2": [
      { author: "Grace Odion", text: "This is a timely warning for mothers. The digital space is a battlefield for our kids' souls.", date: "2026-06-19" }
    ]
  });

  const [commentAuthor, setCommentAuthor] = useState("");
  const [commentText, setCommentText] = useState("");

  const categories = ["All", "Devotionals", "Marriage", "Leadership", "Purpose"];

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const response = await fetch("/api/blogs");
      if (response.ok) {
        const data = await response.json();
        setBlogs(data);
        const likesMap: Record<string, number> = {};
        data.forEach((b: Blog) => { likesMap[b.id] = b.likes; });
        setBlogLikes(likesMap);
      }
    } catch (err) { console.error(err); }
  };

  const filteredBlogs = blogs.filter((b) => {
    const matchesCat = selectedCategory === "All" || b.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch =
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.author.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleLikeBlog = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (likedBlogIds.includes(id)) return;
    setLikedBlogIds(prev => [...prev, id]);
    setBlogLikes(prev => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const handleShareBlog = (blog: Blog, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(`${window.location.origin}/?blog=${blog.id}`);
    alert("Article link copied! Share the inspiration.");
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentAuthor.trim() || !commentText.trim() || !readingBlog) return;
    const blogId = readingBlog.id;
    setBlogComments(prev => ({
      ...prev,
      [blogId]: [{ author: commentAuthor, text: commentText, date: new Date().toISOString().split("T")[0] }, ...(prev[blogId] || [])]
    }));
    setCommentAuthor("");
    setCommentText("");
  };

  const featuredBlog = filteredBlogs[0];
  const gridBlogs = filteredBlogs.slice(1);

  const categoryColors: Record<string, string> = {
    "Devotionals": "text-orange-400 bg-orange-500/10 border-orange-500/20",
    "Marriage": "text-rose-400 bg-rose-500/10 border-rose-500/20",
    "Leadership": "text-amber-400 bg-amber-500/10 border-amber-500/20",
    "Purpose": "text-violet-400 bg-violet-500/10 border-violet-500/20",
  };

  return (
    <div className="min-h-screen py-8 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="blogs-index-host">

      {/* Ambient orbs */}
      <div className="orb-amber w-96 h-96 top-0 -right-32 opacity-30" />
      <div className="orb-rose w-72 h-72 bottom-20 -left-20 opacity-25" />

      {/* Hero Header */}
      <div className="text-center space-y-5 max-w-3xl mx-auto mb-12">
        <span className="inline-flex items-center space-x-2 rounded-full bg-gradient-to-r from-orange-500/15 to-amber-500/15 border border-orange-500/25 px-4 py-1.5 text-xs font-bold text-orange-400 tracking-widest uppercase">
          <BookOpen className="h-3.5 w-3.5" />
          <span>Devotionals & Theological Resources</span>
        </span>
        <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white font-serif leading-tight">
          Spiritual <span className="gradient-text-flame">Blog & Resources</span>
        </h2>
        <p className="text-slate-400 text-base leading-relaxed max-w-xl mx-auto">
          Dig deep into seasoned devotionals, study topics, women empowerment teachings, and kingdom wisdom designed to comfort, stretch, and align your spirit.
        </p>
      </div>

      {/* Filter + Search Bar */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 mb-10">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 text-xs font-bold rounded-full border transition-all cursor-pointer ${
                selectedCategory === cat
                  ? "bg-gradient-to-r from-orange-600 to-rose-600 text-white border-transparent shadow-md shadow-orange-900/30"
                  : "glass-card border-white/8 text-slate-400 hover:text-slate-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className={`relative w-full sm:max-w-xs transition-all ${searchFocused ? "ring-1 ring-orange-500/30 rounded-xl" : ""}`}>
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search articles, topics, authors..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 pl-10 pr-4 text-xs text-white placeholder-white/25 input-glow transition-all"
          />
        </div>
      </div>

      {/* Featured article (first result) */}
      {featuredBlog && (
        <div
          onClick={() => setReadingBlog(featuredBlog)}
          className="glass-panel-glow rounded-3xl overflow-hidden cursor-pointer group mb-10 animate-fadeIn"
          id={`blog-featured-${featuredBlog.id}`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2">
            {/* Left: gradient visual */}
            <div className="relative h-56 lg:h-auto bg-gradient-to-br from-orange-900/60 via-rose-900/40 to-slate-900 overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center p-10">
                <Quote className="h-32 w-32 text-orange-500/10" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/40 lg:to-black/60" />
              <div className="absolute bottom-6 left-6">
                <span className={`inline-flex items-center text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border ${categoryColors[featuredBlog.category] || "text-orange-400 bg-orange-500/10 border-orange-500/20"}`}>
                  {featuredBlog.category}
                </span>
              </div>
            </div>

            {/* Right: content */}
            <div className="p-7 md:p-10 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <span className="text-[10px] font-mono uppercase tracking-widest text-slate-600">Featured Article</span>
                <h3 className="text-2xl font-black text-white font-serif leading-snug group-hover:text-orange-300 transition-colors">
                  {featuredBlog.title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed line-clamp-3">{featuredBlog.summary}</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-4 text-xs text-slate-500">
                  <span className="flex items-center space-x-1.5">
                    <User className="h-3.5 w-3.5 text-orange-500" />
                    <span>{featuredBlog.author}</span>
                  </span>
                  <span className="flex items-center space-x-1.5">
                    <Clock className="h-3.5 w-3.5 text-orange-500" />
                    <span>{featuredBlog.readTime}</span>
                  </span>
                  <span className="flex items-center space-x-1.5">
                    <Heart className="h-3.5 w-3.5 text-rose-500" />
                    <span>{blogLikes[featuredBlog.id] || featuredBlog.likes}</span>
                  </span>
                </div>

                <div className="flex items-center space-x-2 text-sm font-bold text-orange-400 group-hover:text-orange-300 transition-colors">
                  <span>Read Full Article</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Article Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {gridBlogs.map((blog) => (
          <article
            key={blog.id}
            onClick={() => setReadingBlog(blog)}
            className="glass-card rounded-3xl overflow-hidden flex flex-col cursor-pointer group"
            id={`blog-post-card-${blog.id}`}
          >
            {/* Category stripe */}
            <div className="h-1 bg-gradient-to-r from-orange-600 to-rose-600" />

            <div className="p-6 flex flex-col flex-1 space-y-4">
              {/* Meta row */}
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border ${categoryColors[blog.category] || "text-orange-400 bg-orange-500/10 border-orange-500/20"}`}>
                  {blog.category}
                </span>
                <span className="flex items-center space-x-1 text-[10px] text-slate-600 font-mono">
                  <Clock className="h-3 w-3" />
                  <span>{blog.readTime}</span>
                </span>
              </div>

              {/* Title + summary */}
              <div className="space-y-2 flex-1">
                <h3 className="text-base font-black text-slate-100 group-hover:text-orange-300 transition-colors font-serif leading-snug line-clamp-2">
                  {blog.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{blog.summary}</p>
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-white/5 flex items-center justify-between">
                <span className="flex items-center space-x-1.5 text-xs text-slate-500 font-semibold">
                  <User className="h-3.5 w-3.5 text-orange-500" />
                  <span>{blog.author}</span>
                </span>

                <div className="flex items-center space-x-3 text-slate-600">
                  <button
                    onClick={(e) => handleLikeBlog(blog.id, e)}
                    className={`flex items-center space-x-1.5 hover:text-rose-400 transition-colors ${likedBlogIds.includes(blog.id) ? "text-rose-400" : ""}`}
                  >
                    <Heart className={`h-4 w-4 ${likedBlogIds.includes(blog.id) ? "fill-current text-rose-500" : ""}`} />
                    <span className="text-xs">{blogLikes[blog.id] || blog.likes}</span>
                  </button>

                  <span className="flex items-center space-x-1.5 text-xs">
                    <MessageSquare className="h-4 w-4" />
                    <span>{(blogComments[blog.id] || []).length}</span>
                  </span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {filteredBlogs.length === 0 && (
        <div className="text-center py-20 border border-dashed border-white/5 rounded-2xl space-y-3">
          <BookOpen className="h-12 w-12 mx-auto text-orange-500/25 animate-pulse" />
          <p className="text-sm text-slate-500">No articles match your selection.</p>
          <button
            onClick={() => { setSelectedCategory("All"); setSearchQuery(""); }}
            className="text-sm text-orange-400 font-bold hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* ===== ARTICLE READER MODAL ===== */}
      {readingBlog && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn"
          id="blog-reader-modal"
          onClick={() => setReadingBlog(null)}
        >
          <div
            className="glass-panel-glow rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl my-8 relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top accent */}
            <div className="h-1.5 bg-gradient-to-r from-orange-600 to-rose-600" />

            {/* Close */}
            <button
              onClick={() => setReadingBlog(null)}
              className="absolute right-4 top-5 z-10 h-8 w-8 flex items-center justify-center rounded-full bg-black/50 border border-white/15 text-slate-400 hover:text-white transition-all"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Header */}
            <div className="px-7 py-7 bg-gradient-to-b from-black/40 to-transparent border-b border-white/5 space-y-4">
              <div className="flex items-center space-x-2">
                <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border ${categoryColors[readingBlog.category] || "text-orange-400 bg-orange-500/10 border-orange-500/20"}`}>
                  {readingBlog.category}
                </span>
              </div>

              <h3 className="text-xl md:text-2xl font-black text-white font-serif leading-snug pr-10">
                {readingBlog.title}
              </h3>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 font-mono">
                <span className="flex items-center space-x-1.5">
                  <User className="h-3.5 w-3.5 text-orange-500" />
                  <span>{readingBlog.author}</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <Calendar className="h-3.5 w-3.5 text-orange-500" />
                  <span>{readingBlog.date}</span>
                </span>
                <span className="flex items-center space-x-1.5">
                  <Clock className="h-3.5 w-3.5 text-orange-500" />
                  <span>{readingBlog.readTime}</span>
                </span>
              </div>
            </div>

            {/* Article body + comments */}
            <div className="max-h-[55vh] overflow-y-auto">
              {/* Content */}
              <div className="px-7 py-6 space-y-4 border-b border-white/5">
                <div className="text-sm text-slate-200 leading-relaxed whitespace-pre-line font-sans">
                  {readingBlog.content}
                </div>
              </div>

              {/* Action bar */}
              <div className="px-7 py-4 border-b border-white/5 flex items-center space-x-3">
                <button
                  onClick={(e) => handleLikeBlog(readingBlog.id, e)}
                  className={`flex items-center space-x-2 rounded-full px-4 py-2 border text-xs font-bold transition-all ${
                    likedBlogIds.includes(readingBlog.id)
                      ? "bg-rose-500/15 border-rose-500/35 text-rose-400"
                      : "glass-card border-white/8 text-slate-400 hover:text-rose-400"
                  }`}
                >
                  <Heart className={`h-4 w-4 ${likedBlogIds.includes(readingBlog.id) ? "fill-current" : ""}`} />
                  <span>Bless Altar ({blogLikes[readingBlog.id] || readingBlog.likes})</span>
                </button>

                <button
                  onClick={(e) => handleShareBlog(readingBlog, e)}
                  className="flex items-center space-x-2 rounded-full px-4 py-2 border border-white/8 glass-card text-xs font-bold text-slate-400 hover:text-white transition-all"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Share</span>
                </button>
              </div>

              {/* Comments section */}
              <div className="px-7 py-6 space-y-5">
                <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center space-x-2">
                  <MessageSquare className="h-4 w-4 text-orange-500" />
                  <span>Community Reflections ({(blogComments[readingBlog.id] || []).length})</span>
                </h4>

                {/* Comment form */}
                <form onSubmit={handlePostComment} className="glass-panel rounded-2xl p-4 space-y-3">
                  <p className="text-[10px] font-mono tracking-widest text-slate-600 uppercase">Share your reflection</p>
                  <input
                    type="text" required
                    placeholder="Your name (e.g. Sister Deborah)"
                    value={commentAuthor}
                    onChange={(e) => setCommentAuthor(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/30 py-2 px-3.5 text-xs text-white placeholder-white/20 input-glow transition-all"
                  />
                  <div className="relative">
                    <textarea
                      rows={2} required
                      placeholder="Write your spiritual reflection on this article..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-black/30 py-2 px-3.5 pr-12 text-xs text-white placeholder-white/20 input-glow resize-none transition-all"
                    />
                    <button
                      type="submit"
                      className="absolute right-2 bottom-2 rounded-lg bg-orange-600 hover:bg-orange-500 px-2.5 py-1.5 text-white transition-colors"
                    >
                      <Send className="h-3 w-3" />
                    </button>
                  </div>
                </form>

                {/* Comment list */}
                <div className="space-y-3">
                  {(blogComments[readingBlog.id] || []).length === 0 ? (
                    <p className="text-xs text-slate-600 italic text-center py-4">Be the first to share a reflection.</p>
                  ) : (
                    (blogComments[readingBlog.id] || []).map((comm, i) => (
                      <div key={i} className="glass-card rounded-2xl p-4 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <div className="h-6 w-6 rounded-full bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center text-[9px] font-black text-white shrink-0">
                              {comm.author[0]}
                            </div>
                            <span className="text-xs font-bold text-orange-400">{comm.author}</span>
                          </div>
                          <span className="text-[10px] text-slate-600 font-mono">{comm.date}</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed pl-8">{comm.text}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

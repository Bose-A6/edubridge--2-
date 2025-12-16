import React, { useState, useEffect } from 'react';
import { VideoItem } from '../types';
import { MOCK_VIDEOS } from '../constants';
import { Play, Film, Loader2, AlertCircle, X, ExternalLink } from 'lucide-react';

// Helper to extract YouTube ID
const getYoutubeId = (url: string) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

interface VideoPlayerProps {
  video: VideoItem;
  onClose: () => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ video, onClose }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const youtubeId = getYoutubeId(video.url);

  // Reset state on video change
  useEffect(() => {
    setIsLoading(true);
    setHasError(false);
  }, [video.id]);

  if (hasError) {
    return (
      <div className="w-full h-full bg-slate-900 flex flex-col items-center justify-center text-slate-400 p-4 text-center">
        <AlertCircle size={32} className="mb-2 text-red-400" />
        <p className="font-medium text-white">Unable to play video</p>
        <p className="text-sm mb-4">The source might be unavailable.</p>
        <button 
          onClick={onClose}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm transition-colors text-white"
        >
          Close Player
        </button>
      </div>
    );
  }

  // Construct safe embed URL with origin (kept for legacy support if behavior changes)
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const embedUrl = youtubeId 
    ? `https://www.youtube.com/embed/${youtubeId}?autoplay=1&playsinline=1&rel=0&controls=1&origin=${encodeURIComponent(origin)}`
    : '';

  return (
    <div className="relative w-full h-full bg-black group rounded-lg overflow-hidden">
      {/* Loading Indicator */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center z-10 bg-slate-900/20 backdrop-blur-sm">
          <Loader2 className="w-8 h-8 text-white animate-spin" />
        </div>
      )}

      {/* Close Button (Overlay) */}
      <button 
        onClick={onClose}
        className="absolute top-4 right-4 z-20 p-2 bg-black/60 hover:bg-black/80 text-white rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 shadow-lg border border-white/10"
        aria-label="Close video"
        title="Close Video"
      >
        <X size={20} />
      </button>

      {youtubeId ? (
        <iframe 
          src={embedUrl}
          title={video.title}
          className="w-full h-full"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          onLoad={() => setIsLoading(false)}
          onError={() => {
             console.error("YouTube Player Error");
             setHasError(true);
             setIsLoading(false);
          }}
        />
      ) : (
        <video 
          src={video.url} 
          controls 
          autoPlay 
          className="w-full h-full object-contain"
          onCanPlay={() => setIsLoading(false)}
          onError={() => {
             setHasError(true);
             setIsLoading(false);
          }}
        >
          Your browser does not support the video tag.
        </video>
      )}
    </div>
  );
};

interface VideosProps {
  onWatch?: (video: VideoItem) => void;
}

const Videos: React.FC<VideosProps> = ({ onWatch }) => {
  const [videos, setVideos] = useState<VideoItem[]>(MOCK_VIDEOS);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  const handlePlay = (video: VideoItem) => {
    const youtubeId = getYoutubeId(video.url);
    
    if (youtubeId) {
      // Open YouTube videos in new tab
      window.open(video.url, '_blank');
      // Track as watched
      if (onWatch) {
        onWatch(video);
      }
    } else {
      // Play other videos (e.g. generated) in-app
      setActiveVideoId(video.id);
      if (onWatch) {
        onWatch(video);
      }
    }
  };

  const handleClose = () => {
    setActiveVideoId(null);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-8">
      <div className="flex flex-col gap-2">
         <h2 className="text-2xl font-bold text-slate-800">Video Library</h2>
         <p className="text-slate-500 text-sm">Curated content for your learning journey.</p>
      </div>

      {/* Video Grid - Single Column on Mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {videos.map((video) => {
          const isActive = activeVideoId === video.id;
          const isYoutube = !!getYoutubeId(video.url);

          // If active, span fully
          const gridClasses = isActive 
            ? 'col-span-1 md:col-span-2 lg:col-span-2 row-span-2 shadow-xl ring-2 ring-blue-100 z-10' 
            : 'hover:shadow-md active:scale-[0.98]';

          return (
            <div 
              key={video.id} 
              className={`bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden transition-all duration-300 ${gridClasses}`}
            >
              <div className={`relative bg-slate-900 w-full aspect-video`}>
                 {isActive ? (
                    <VideoPlayer video={video} onClose={handleClose} />
                 ) : (
                   <div 
                     onClick={() => handlePlay(video)}
                     className="w-full h-full relative cursor-pointer group"
                   >
                     {video.thumbnail ? (
                       <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                     ) : (
                       <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                          <Film className="text-slate-600" size={32} />
                       </div>
                     )}
                     
                     <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                        <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center shadow-lg">
                          {isYoutube ? (
                             <ExternalLink className="ml-0.5 text-slate-900" size={20} />
                          ) : (
                             <Play className="ml-1 text-slate-900" size={20} />
                          )}
                        </div>
                     </div>
  
                     <div className="absolute top-2 left-2 flex gap-2">
                        {video.topic && (
                          <span className="px-2 py-1 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold rounded-md shadow-sm uppercase tracking-wider">
                            {video.topic}
                          </span>
                        )}
                        {video.isGenerated && (
                          <span className="px-2 py-1 bg-indigo-500/80 backdrop-blur-md text-white text-[10px] font-bold rounded-md shadow-sm flex items-center gap-1">
                            <Film size={8} /> AI
                          </span>
                        )}
                     </div>
                   </div>
                 )}
              </div>
              
              <div className={`p-4 ${isActive ? 'bg-slate-50 border-t border-slate-100' : ''}`}>
                <h3 className={`font-bold text-slate-800 mb-1 leading-snug ${isActive ? 'text-lg' : 'line-clamp-2'}`}>{video.title}</h3>
                <p className={`text-xs text-slate-500 ${isActive ? '' : 'line-clamp-2'}`}>{video.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Videos;
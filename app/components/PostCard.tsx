import moment from "moment";
import React, { useEffect, useState } from "react";
import { IoEllipsisHorizontal } from "react-icons/io5";
import type { Post } from "~/lib/types";
import {
  FaHeart,
  FaRegHeart,
  FaRegComment,
  FaRegPaperPlane,
  FaRegBookmark,
  FaBookmark,
  FaUser,
} from "react-icons/fa";
import supabase from "~/lib/supabase";
import { useAuth } from "~/context/authContext";

type Like = {
  user_id: string;
  post_id: string;
  id: number;
};

export default function PostCard({
  post,
  index,
}: {
  post: Post;
  index: number;
}) {
  const { user } = useAuth();
  const [videoDurations, setVideoDurations] = useState<{
    [key: string]: string;
  }>({});
  const [showLikeAnimation, setShowLikeAnimation] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [likes, setLikes] = useState<Like[]>([]);
  const [likesCount, setLikesCount] = useState(0);

  // fetch post likes count
  useEffect(() => {
    if (!post?.id || !user) return;

    let isMounted = true;

    // 1) Cheap count (no rows)
    (async () => {
      try {
        const { data, count, error } = await supabase
          .from("ic_post_likes")
          .select("user_id, post_id, id", { count: "exact" })
          .eq("post_id", post.id);

        if (error) throw error;
        if (data && data.find((like) => like.user_id === user.id)) {
          setIsLiked(true);
        }
        if (isMounted) {
          setLikesCount(count ?? 0);
          console.log("sdlk data", data);
          setLikes(data || []);
        }
      } catch (err) {
        console.error("likes count error:", err);
      }
    })();

    // 2) One channel, two event handlers, filtered to this post
    const channel = supabase
      .channel(`ic_post_likes_${post.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "ic_post_likes",
          filter: `post_id=eq.${post.id}`, // only events for this post
        },
        (_payload) => {
          // payload.new exists for INSERT
          setLikesCount((prev) => prev + 1);
          setLikes((prev) =>
            prev.find((l) => l.id === _payload.new?.id)
              ? prev
              : [...prev, _payload.new as Like]
          );
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "ic_post_likes",
          // filter: `post_id=eq.${post.id}`,
        },
        (payload) => {
          setLikes((prev) => {
            return prev.filter((like) => like.id !== payload.old?.id);
          });
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          // Optional: re-sync after (re)subscribe to avoid drift
          supabase
            .from("ic_post_likes")
            .select("*", { count: "exact", head: true })
            .eq("post_id", post.id)
            .then(({ count }) => isMounted && setLikesCount(count ?? 0));
        }
      });

    return () => {
      isMounted = false;
      channel.unsubscribe();
    };
  }, [post.id]); // 4) depend on the post you're showing

  useEffect(() => {
    console.log("likes", likes);
    setLikesCount(likes.length);
  }, [likes]);

  const handleVideoLoadedMetadata = (
    postId: string,
    video: HTMLVideoElement
  ) => {
    const duration = formatDuration(video.duration);
    setVideoDurations((prev) => ({
      ...prev,
      [postId]: duration,
    }));
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const handleLike = async () => {
    if (!user) return alert("Please login to like this post");

    try {
      if (isLiked) {
        await supabase
          .from("ic_post_likes")
          .delete()
          .eq("post_id", post.id)
          .eq("user_id", user.id);
      } else {
        await supabase.from("ic_post_likes").insert({
          post_id: post.id,
          user_id: user.id,
        });
      }
    } catch (error) {
      console.error(error);
    }
    setIsLiked(!isLiked);

    // Show like animation
    setShowLikeAnimation(true);
    setTimeout(() => {
      setShowLikeAnimation(false);
    }, 1000);
  };

  const handleSave = () => {
    setIsSaved(!isSaved);
  };

  return (
    <div
      className={`max-w-[470px] w-full mx-auto animate-fadeInUp delay-${index * 100}`}
    >
      {/* header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 pl-1 pb-3">
          <img
            src={post.author.image}
            alt={post.author.username}
            className="size-9 rounded-full"
          />
          <div className="flex items-center gap-1">
            <h3 className="text-[14px] font-bold">{post.author.username}</h3>
            <div className="size-[1px] bg-[#A6A6A6]" />
            <p className="text-[12px] text-gray-400 -mb-0.5">
              {moment(post.created_at).fromNow()}
            </p>
          </div>
        </div>
        <button className="">
          <IoEllipsisHorizontal />
        </button>
      </div>

      <div className="border border-[#262626] rounded-sm">
        <div className="relative aspect-auto group" onDoubleClick={handleLike}>
          {post.media_type === "video" ? (
            <div className="relative w-full h-full">
              <video
                src={post.media}
                className="w-full h-full object-cover cursor-pointer"
                preload="metadata"
                loop
                muted
                playsInline
                onLoadedMetadata={(e) => {
                  handleVideoLoadedMetadata(post.id, e.currentTarget);
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.play();
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.pause();
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (e.currentTarget.paused) {
                    e.currentTarget.play();
                  } else {
                    e.currentTarget.pause();
                  }
                }}
              >
                Your browser does not support the video tag.
              </video>

              {/* Custom Video Controls Overlay */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                <div className="bg-black/50 rounded-full p-3">
                  <svg
                    className="w-8 h-8 text-white"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>

              {/* Video Duration Badge */}
              <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                {videoDurations[post.id] || "0:00"}
              </div>
            </div>
          ) : (
            <img
              src={post.media}
              alt="Post content"
              className="w-full h-full object-cover cursor-pointer"
              loading="lazy"
            />
          )}

          {/* Double-tap Like Animation */}
          {showLikeAnimation && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="animate-ping">
                <FaHeart size={80} className="text-white drop-shadow-lg" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Post Footer */}
      <div className="px-4 py-3">
        {/* Action buttons */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-4">
            <button
              onClick={handleLike}
              className="outline-none focus:outline-none cursor-pointer"
            >
              {isLiked ? (
                <FaHeart size={24} className="text-red-500" />
              ) : (
                <FaRegHeart size={24} className="text-white" />
              )}
            </button>
            <button className="outline-none focus:outline-none cursor-pointer">
              <FaRegComment size={24} className="text-white" />
            </button>
            <button className="outline-none focus:outline-none cursor-pointer">
              <FaRegPaperPlane size={24} className="text-white" />
            </button>
          </div>
          <button
            onClick={handleSave}
            className="outline-none focus:outline-none cursor-pointer"
          >
            {isSaved ? (
              <FaBookmark size={24} className="text-white" />
            ) : (
              <FaRegBookmark size={24} className="text-white" />
            )}
          </button>
        </div>

        {/* Likes count */}
        <div className="mb-2">
          <p className="text-[14px] font-semibold text-white">
            {likesCount} likes
          </p>
        </div>

        {/* Caption */}
        <div className="mb-2">
          <p className="text-[14px] text-white">
            <span className="font-semibold mr-2">{post.author.username}</span>
            {post.caption}
          </p>
        </div>

        {/* View comments */}
        <div className="mb-2">
          <button className="text-[14px] text-gray-400 hover:text-gray-300">
            View all 3 comments
          </button>
        </div>

        {/* Add comment */}
        <div className="flex items-center gap-2 py-2 border-b border-[#262626]">
          <div className="w-6 h-6 rounded-full bg-gray-600 flex items-center justify-center">
            {user?.user_metadata.image ? (
              <img
                src={user?.user_metadata.image}
                alt={user?.user_metadata.username}
                className="size-6 rounded-full"
              />
            ) : (
              <FaUser size={12} className="text-white" />
            )}
          </div>
          <input
            type="text"
            placeholder="Add a comment..."
            className="flex-1 bg-transparent text-[14px] text-white placeholder-gray-400 outline-none focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}

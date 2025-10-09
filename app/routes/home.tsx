import type { Route } from "./+types/home";
import { FaUser } from "react-icons/fa";
import { FaCircleChevronRight } from "react-icons/fa6";
import { useEffect, useRef, useState } from "react";
import { cn } from "~/lib/utils";
import { useAuth } from "~/context/authContext";
import supabase from "~/lib/supabase";
import type { Post } from "~/lib/types";
import { TbLoader3 } from "react-icons/tb";
import PostCard from "~/components/PostCard";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

const userStories = [...Array(20)];

export default function Home() {
  const { user, handleLogout } = useAuth();
  const userStoriesRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setshowLeftArrow] = useState(false);
  const [showRightArrow, setshowRightArrow] = useState(true);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [newPostAvailable, setNewPostAvailable] = useState(false);
  const [refectingPost, setRefectingPost] = useState(false);

  // fetch posts
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from("ic_posts")
          // .select("*, ic_post_collaborators(*)")
          .select("*, author:ic_users!ic_posts_author_id_fkey1(*)")
          .order("created_at", { ascending: false });
        error && console.log(error);
        if (data) {
          // console.log(data);
          setPosts(data);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    })();

    const subscription = supabase
      .channel("ic_posts_insert")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "ic_posts" },
        (payload) => {
          console.log("Change received!", payload);
          if (payload.new) {
            setNewPostAvailable(true);
          }
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const reFetchPosts = async () => {
    setRefectingPost(true);
    try {
      const { data, error } = await supabase
        .from("ic_posts")
        // .select("*, ic_post_collaborators(*)")
        .select("*, author:ic_users!ic_posts_author_id_fkey1(*)")
        .order("created_at", { ascending: false });
      error && console.log(error);
      if (data) {
        // console.log(data);
        setPosts(data);
        setNewPostAvailable(false);
      }
    } catch (error: any) {
      console.error(error);
      alert(error.message);
    } finally {
      setRefectingPost(false);
    }
  };

  const handleScrollLeft = () => {
    const userStories = userStoriesRef.current;
    if (userStories && userStories.scrollLeft) userStories.scrollLeft -= 356;
  };

  const handleScrollRight = () => {
    const userStories = document.getElementById("user-stories");
    if (userStories) userStories.scrollLeft += 356;
  };

  // userStories scroll
  useEffect(() => {
    const handleScroll = () => {
      const element = userStoriesRef.current;
      if (element) {
        setshowLeftArrow(element.scrollLeft > 0);
        setshowRightArrow(
          element.scrollLeft !== element.scrollWidth - element.clientWidth
        );
      }
    };

    const element = userStoriesRef.current;
    if (element) {
      element.addEventListener("scroll", handleScroll);

      return () => {
        element.removeEventListener("scroll", handleScroll);
      };
    }
  }, []);

  if (!user) return null;

  return (
    <main className="h-screen overflow-auto flex justify-center gap-14 w-full items-stretch">
      <div className="max-w-[630px] w-full mt-4 relative">
        <div className="relative group mb-6">
          <div
            ref={userStoriesRef}
            id="user-stories"
            className="w-full py-[8px] px-[9px] flex items-center gap-4 max-w-[630px] overflow-x-auto scroll-smooth"
          >
            {userStories.map((_, index) => (
              <div
                className="flex flex-col justify-center items-center"
                key={index}
              >
                <div className="size-[89px] rounded-full bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] p-0.5 select-none">
                  <img
                    src={
                      (index + 1) % 2 === 0
                        ? "/images/ssssangha.png"
                        : "/images/themichealolaleye.jpg"
                    }
                    alt="ssssangha"
                    className="size-full rounded-full bg-black border-2 border-black"
                  />
                </div>
                <p className="text-[14px] font-bold text-center">
                  {(index + 1) % 2 === 0 ? "ssssangha" : "themichealolaleye"}
                </p>
              </div>
            ))}
          </div>

          <div
            className={cn(
              "absolute left-3 top-[35%] rotate-180 cursor-pointer select-none transition-all duration-300",
              showLeftArrow
                ? "group-hover:opacity-100"
                : "opacity-0 pointer-events-none"
            )}
            onClick={handleScrollLeft}
          >
            <FaCircleChevronRight size={28} />
          </div>
          <div
            className={cn(
              "absolute right-3 top-[35%] cursor-pointer select-none transition-all duration-300",
              showRightArrow
                ? "group-hover:opacity-100"
                : "opacity-0 pointer-events-none"
            )}
            onClick={handleScrollRight}
          >
            <FaCircleChevronRight size={28} />
          </div>
        </div>

        {newPostAvailable && (
          <div
            className="absolute top-[150px] left-1/2 -translate-x-1/2 bg-blue-500 text-white px-4 py-2 rounded-full"
            onClick={reFetchPosts}
          >
            {refectingPost ? (
              <div className="flex items-center gap-2">
                Refecting Post...{" "}
                <TbLoader3 size={16} className="animate-spin" />
              </div>
            ) : (
              "New Post Available"
            )}
          </div>
        )}

        <div
          className={`space-y-4 transition-all duration-700 ease-in-out ${newPostAvailable ? "pt-[80px]" : "pt-0"}`}
        >
          {loading
            ? // Loading Skeleton
              [...Array(1)].map((_, index) => (
                <div
                  key={index}
                  className="max-w-[470px] w-full mx-auto opacity-100 transition-opacity duration-500"
                >
                  {/* Header Skeleton */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3 pl-1">
                      <div className="size-9 rounded-full bg-gray-700 animate-shimmer" />
                      <div className="space-y-1">
                        <div className="h-4 w-24 bg-gray-700 rounded animate-shimmer" />
                        <div className="h-3 w-12 bg-gray-700 rounded animate-shimmer" />
                      </div>
                    </div>
                    <div className="w-6 h-6 bg-gray-700 rounded animate-shimmer" />
                  </div>

                  {/* Image Skeleton */}
                  <div className="border border-[#262626] rounded-sm">
                    <div className="aspect-square bg-gray-700 animate-shimmer" />
                  </div>

                  {/* Footer Skeleton */}
                  <div className="px-4 py-3">
                    {/* Action buttons skeleton */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-4">
                        <div className="w-6 h-6 bg-gray-700 rounded animate-shimmer" />
                        <div className="w-6 h-6 bg-gray-700 rounded animate-shimmer" />
                        <div className="w-6 h-6 bg-gray-700 rounded animate-shimmer" />
                      </div>
                      <div className="w-6 h-6 bg-gray-700 rounded animate-shimmer" />
                    </div>

                    {/* Likes count skeleton */}
                    <div className="mb-2">
                      <div className="h-4 w-16 bg-gray-700 rounded animate-shimmer" />
                    </div>

                    {/* Caption skeleton */}
                    <div className="mb-2 space-y-1">
                      <div className="h-4 w-full bg-gray-700 rounded animate-shimmer" />
                      <div className="h-4 w-3/4 bg-gray-700 rounded animate-shimmer" />
                    </div>

                    {/* View comments skeleton */}
                    <div className="mb-2">
                      <div className="h-4 w-32 bg-gray-700 rounded animate-shimmer" />
                    </div>

                    {/* Add comment skeleton */}
                    <div className="flex items-center gap-2 pt-2 border-t border-[#262626]">
                      <div className="w-6 h-6 rounded-full bg-gray-700 animate-shimmer" />
                      <div className="h-4 w-full bg-gray-700 rounded animate-shimmer" />
                    </div>
                  </div>
                </div>
              ))
            : posts.map((post, index) => (
                <PostCard key={index} post={post} index={index} />
              ))}
        </div>
      </div>

      {/* Right Sidebar */}
      <div className="mt-9 w-[320px] border-l border-[#262626]">
        <div className="px-4 space-y-6">
          {/* User Profile Section */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center">
                <img
                  src={user.user_metadata.image}
                  alt={user.user_metadata.fullName}
                  className="size-full rounded-full"
                />
              </div>
              <div>
                <p className="text-[14px] font-semibold text-white">
                  {user.user_metadata.username}
                </p>
                <p className="text-[12px] text-gray-400">
                  {user.user_metadata.fullName}
                </p>
              </div>
            </div>
            <button
              className="text-[12px] text-blue-400 font-semibold hover:text-blue-300 cursor-pointer"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>

          {/* Suggested for you section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-semibold text-gray-400">
                Suggested for you
              </h3>
              <button className="text-[12px] text-white font-semibold hover:text-gray-300">
                See All
              </button>
            </div>

            {/* Suggested users */}
            <div className="space-y-3">
              {/* User 1 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center">
                    <FaUser size={14} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[14px] font-semibold text-white">
                      emmanuel.idowu.129
                    </p>
                    <p className="text-[12px] text-gray-400">
                      Followed by kay_wise2024
                    </p>
                  </div>
                </div>
                <button className="text-[12px] text-blue-400 font-semibold hover:text-blue-300">
                  Follow
                </button>
              </div>

              {/* User 2 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center">
                    <span className="text-white font-bold text-xs">AEX</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-[14px] font-semibold text-white">
                      rooseveltalexjr
                    </p>
                    <p className="text-[12px] text-gray-400">
                      Suggested for you
                    </p>
                  </div>
                </div>
                <button className="text-[12px] text-blue-400 font-semibold hover:text-blue-300">
                  Follow
                </button>
              </div>

              {/* User 3 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center">
                    <FaUser size={14} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[14px] font-semibold text-white">
                      abjigbinlola
                    </p>
                    <p className="text-[12px] text-gray-400">
                      Followed by adetoro_18 + 6 more
                    </p>
                  </div>
                </div>
                <button className="text-[12px] text-blue-400 font-semibold hover:text-blue-300">
                  Follow
                </button>
              </div>

              {/* User 4 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center">
                    <FaUser size={14} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[14px] font-semibold text-white">
                      princelekanogunnuga
                    </p>
                    <p className="text-[12px] text-gray-400">
                      Suggested for you
                    </p>
                  </div>
                </div>
                <button className="text-[12px] text-blue-400 font-semibold hover:text-blue-300">
                  Follow
                </button>
              </div>

              {/* User 5 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center">
                    <FaUser size={14} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[14px] font-semibold text-white">
                      hertheydoyin
                    </p>
                    <p className="text-[12px] text-gray-400">
                      Suggested for you
                    </p>
                  </div>
                </div>
                <button className="text-[12px] text-blue-400 font-semibold hover:text-blue-300">
                  Follow
                </button>
              </div>
            </div>
          </div>

          {/* Footer Links */}
          <div className="space-y-3">
            <div className="flex flex-wrap gap-x-2 text-[11px] text-gray-400">
              <span>About</span>
              <span>•</span>
              <span>Help</span>
              <span>•</span>
              <span>Press</span>
              <span>•</span>
              <span>API</span>
              <span>•</span>
              <span>Jobs</span>
              <span>•</span>
              <span>Privacy</span>
              <span>•</span>
              <span>Terms</span>
              <span>•</span>
              <span>Locations</span>
              <span>•</span>
              <span>Language</span>
              <span>•</span>
              <span>Meta Verified</span>
            </div>
            <p className="text-[11px] text-gray-400">
              © 2025 INSTAGRAM FROM META
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

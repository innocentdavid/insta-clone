import React, { useEffect, useState } from "react";
import { FaLongArrowAltLeft, FaPlusSquare } from "react-icons/fa";
import { IoCheckmarkOutline, IoCloseSharp } from "react-icons/io5";
import { useAuth } from "~/context/authContext";
import { faker } from "@faker-js/faker";
import { FiUserPlus, FiChevronUp, FiChevronDown } from "react-icons/fi";
import supabase from "~/lib/supabase";
import { TbLoader3 } from "react-icons/tb";
import type { Post } from "~/lib/types";
import { useNavigate } from "react-router";

export default function CreatePost() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isOpen, setisOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [advancedSettings, setadvancedSettings] = useState({
    hideLikes: false,
    turnOffComments: false,
    shareToFacebook: false,
  });
  const [selectedCollaborators, setSelectedCollaborators] = useState<
    Collaborator[]
  >([]);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFile(file);
      setStep(2);
    }
  };
  
  function sanitizeFilename(filename: string) {
    return filename
      // Replace any invalid character with "_"
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      // Collapse multiple underscores
      .replace(/_+/g, "_")
      // Trim underscores at start/end
      .replace(/^_+|_+$/g, "");
  }

  const handleShare = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !file) return alert("Please fill in all fields");
    setLoading(true);
    try {
      let mediaUrl = "";
      const filePath = `${user.id}/${sanitizeFilename(file.name)}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("ic_posts")
        .upload(filePath, file, { upsert: true });

      if (uploadError) return alert("Failed to upload media");
      const {
        data: { publicUrl },
      } = supabase.storage.from("ic_posts").getPublicUrl(uploadData.path);
      mediaUrl = publicUrl;

      if (!mediaUrl) return alert("Failed to upload media");

      const newPost: Partial<Post> = {
        author_id: user.id,
        caption,
        media: mediaUrl,
        media_type: file.type.startsWith("image/") ? "image" : "video",
        advanced_settings: advancedSettings,
      };

      const { error } = await supabase.from("ic_posts").insert([newPost]);
      if (error) {
        console.error(error);
        alert(error.message);
      } else {
        alert("Post created successfully");
        // invite collaborators
        if (selectedCollaborators.length > 0) {
          const { error } = await supabase.from("ic_post_collaborators").insert(
            selectedCollaborators.map((collaborator) => ({
              post_id: newPost.id,
              collaborator_id: collaborator.id,
            }))
          );
          if (error) {
            console.error(error);
            alert(error.message);
          }
        }

        resetForm();
      }
    } catch (error: any) {
      console.error(error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  function resetForm() {
    setisOpen(false);
    setFile(null);
    setCaption("");
    setSelectedCollaborators([]);
    setadvancedSettings({
      hideLikes: false,
      turnOffComments: false,
      shareToFacebook: false,
    });
    navigate("/");
  }

  const generateCaption = () => {
    const captionTemplates = [
      // Lifestyle captions
      `Living my best life! ${faker.lorem.sentence(8)} ✨ #blessed #lifestyle`,
      `Just another day in paradise 🌴 ${faker.lorem.sentence(6)} #paradise #goodvibes`,
      `Making memories that will last a lifetime 💫 ${faker.lorem.sentence(7)} #memories #life`,

      // Food captions
      `Food is my love language 🍽️ ${faker.lorem.sentence(6)} #foodie #delicious`,
      `When in doubt, eat dessert first! 🍰 ${faker.lorem.sentence(5)} #dessert #sweet`,
      `This meal was absolutely incredible! ${faker.lorem.sentence(8)} #food #amazing`,

      // Travel captions
      `Wanderlust is calling ✈️ ${faker.lorem.sentence(7)} #travel #wanderlust #adventure`,
      `Not all those who wander are lost 🗺️ ${faker.lorem.sentence(6)} #explore #journey`,
      `Collecting moments, not things 📸 ${faker.lorem.sentence(5)} #moments #travel`,

      // Motivational captions
      `Believe in yourself and all that you are! ${faker.lorem.sentence(8)} #motivation #believe`,
      `Every day is a new beginning 🌅 ${faker.lorem.sentence(6)} #newday #positivity`,
      `Success is not final, failure is not fatal ${faker.lorem.sentence(7)} #success #motivation`,

      // Nature captions
      `Nature never goes out of style 🌿 ${faker.lorem.sentence(6)} #nature #beautiful`,
      `In every walk with nature, one receives far more than they seek 🌲 ${faker.lorem.sentence(5)} #nature #peace`,
      `The earth has music for those who listen 🎵 ${faker.lorem.sentence(6)} #nature #music`,

      // Random creative captions
      `Sometimes the smallest things take up the most room in your heart 💝 ${faker.lorem.sentence(5)} #love #heart`,
      `Life is what happens to you while you're busy making other plans 📝 ${faker.lorem.sentence(6)} #life #plans`,
      `The future belongs to those who believe in the beauty of their dreams 🌟 ${faker.lorem.sentence(5)} #dreams #future`,

      // Simple and clean captions
      `${faker.lorem.sentence(10)} #simple #life`,
      `${faker.lorem.sentence(8)} #thoughts #reflection`,
      `${faker.lorem.sentence(12)} #random #thoughts`,
    ];

    const randomCaption = faker.helpers.arrayElement(captionTemplates);
    setCaption(randomCaption);
  };

  return (
    <>
      <button
        className="flex cursor-pointer items-center gap-4 p-3 my-1 text-[#F5F5F5] font-bold hover:bg-[#262626] rounded-lg w-full outline-none"
        onClick={() => setisOpen(true)}
      >
        <FaPlusSquare size={24} /> <span>Create</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/70 cursor-pointer"
            onClick={() => setisOpen(false)}
          />

          <div
            className="absolute top-5 right-5 cursor-pointer hover:bg-[#262626] rounded-lg p-1"
            onClick={() => setisOpen(false)}
          >
            <IoCloseSharp size={24} />
          </div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 min-w-3xl max-w-[80%] h-[80%]">
            {(step === 1 || !file) && (
              <>
                <div className="mb-2">
                  <p className="text-white text-center font-medium">
                    Create new post
                  </p>
                </div>

                <div className="bg-[#262626] rounded-b-4xl flex justify-center items-center w-full h-full">
                  <input
                    type="file"
                    accept="image/*,video/*"
                    placeholder="Add a photo or video"
                    hidden
                    id="fileInput"
                    onChange={handleFileChange}
                  />
                  <label htmlFor="fileInput" className="cursor-pointer">
                    <div className="text-white py-1 px-4 rounded-lg bg-[#4A5EF9]">
                      Select from computer
                    </div>
                  </label>
                </div>
              </>
            )}
            {(step === 2 || step === 3) && file && (
              <>
                <div className="pb-2 border-b flex justify-between items-center">
                  <button
                    className="text-white py-1 px-4 rounded-lg hover:bg-[#262626] cursor-pointer"
                    onClick={() => {
                      if (step === 3) {
                        setStep(2);
                      } else {
                        setStep(1);
                        setFile(null);
                      }
                    }}
                  >
                    <FaLongArrowAltLeft size={24} />
                  </button>
                  <p className="text-white text-center font-medium">Crop</p>
                  <button
                    className="py-1 px-4 rounded-lg text-violet-400 cursor-pointer"
                    type={step === 3 ? "submit" : "button"}
                    form={step === 3 ? "createPostForm" : undefined}
                    onClick={() => {
                      if (step === 2) {
                        setStep(3);
                      }
                    }}
                  >
                    {step === 2 ? "Next" : "Share"}
                  </button>
                </div>

                <form
                  id="createPostForm"
                  onSubmit={handleShare}
                  className="bg-black flex justify-center items-center w-full h-full"
                >
                  <div className="flex size-full">
                    <div className="">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={file.name}
                        className="w-full h-full object-contain"
                      />
                    </div>

                    {step === 3 && (
                      <div className="min-w-[330px] max-w-[330px] border-l-[0.2px] border-[#969696] h-full bg-[#262626]">
                        <div className="px-4 h-[60px] flex items-center gap-3">
                          <img
                            src={user?.user_metadata.image}
                            alt="themichealolaleye"
                            className="size-7 rounded-full"
                          />
                          <p className="text-white text-sm font-bold">
                            {user?.user_metadata.fullName}
                          </p>
                        </div>

                        <div className="">
                          <textarea
                            name=""
                            id=""
                            placeholder="Add a caption"
                            className="w-full resize-none h-[150px] outline-none p-4"
                            value={caption}
                            onChange={(e) => {
                              if (!(e.target.value.length > 2200)) {
                                setCaption(e.target.value);
                              }
                            }}
                            required
                          />
                          <div className="flex justify-between text-[#737373] px-4 text-xs mt-1">
                            <button
                              type="button"
                              className="cursor-pointer"
                              onClick={generateCaption}
                            >
                              generate caption
                            </button>
                            <span className="">{caption.length}/2,200</span>
                          </div>
                        </div>

                        <div className="space-y-4 px-4 mt-4">
                          <Collaborators
                            selectedCollaborators={selectedCollaborators}
                            setSelectedCollaborators={setSelectedCollaborators}
                          />

                          {/* Advanced Settings */}
                          <div className="">
                            <button
                              type="button"
                              className="flex items-center justify-between w-full text-white font-semibold py-3"
                              onClick={() =>
                                setShowAdvancedSettings(!showAdvancedSettings)
                              }
                            >
                              <span>Advanced settings</span>
                              {showAdvancedSettings ? (
                                <FiChevronUp size={20} />
                              ) : (
                                <FiChevronDown size={20} />
                              )}
                            </button>

                            {showAdvancedSettings && (
                              <div className="space-y-6 py-2">
                                {[
                                  {
                                    title:
                                      "Hide like and view counts on this post",
                                    description: (
                                      <>
                                        Only you will see the total number of
                                        likes and views on this post. You can
                                        change this later by going to the ···
                                        menu at the top of the post. To hide
                                        like counts on other people's posts, go
                                        to your account settings.{" "}
                                        <a href="#" className="text-blue-400">
                                          Learn more
                                        </a>
                                      </>
                                    ),
                                    name: "hideLikes" as keyof typeof advancedSettings,
                                  },
                                  {
                                    title: "Turn off commenting",
                                    description:
                                      "You can change this later by going to the ··· menu at the top of your post.",
                                    name: "turnOffComments" as keyof typeof advancedSettings,
                                  },
                                  {
                                    title: "Automatically share to Facebook",
                                    description:
                                      "Always share your posts to Facebook. You can change your audience on Facebook settings. Learn more.",
                                    name: "shareToFacebook" as keyof typeof advancedSettings,
                                  },
                                ].map((ads, index) => (
                                  <div key={index} className="space-y-2">
                                    <div className="flex items-center justify-between gap-3">
                                      <span className="text-white text-sm font-medium">
                                        {ads.title}
                                      </span>
                                      <button
                                        type="button"
                                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                          advancedSettings[ads.name]
                                            ? "bg-blue-600"
                                            : "bg-gray-600"
                                        }`}
                                        onClick={() => {
                                          setadvancedSettings({
                                            ...advancedSettings,
                                            [ads.name]:
                                              !advancedSettings[ads.name],
                                          });
                                        }}
                                      >
                                        <span
                                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                            advancedSettings[ads.name]
                                              ? "translate-x-6"
                                              : "translate-x-1"
                                          }`}
                                        />
                                      </button>
                                    </div>
                                    <p className="text-[#a8a8a8] text-xs leading-relaxed">
                                      {ads.description}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </form>
              </>
            )}
          </div>

          {loading && (
            <div className="absolute inset-0 bg-black/70 grid place-items-center">
              <TbLoader3 size={28} className="text-white animate-spin" />
            </div>
          )}
        </div>
      )}
    </>
  );
}

type Collaborator = {
  id: string;
  username: string;
  fullName: string;
  bio: string;
  avatar: string;
};

function Collaborators({
  selectedCollaborators,
  setSelectedCollaborators,
}: {
  selectedCollaborators: Collaborator[];
  setSelectedCollaborators: React.Dispatch<
    React.SetStateAction<Collaborator[]>
  >;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [users, setUsers] = useState<Collaborator[]>([]);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(false);
  const perPage = 100;
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!searchText) return;
    setTimeout(() => {
      (async () => {
        setLoading(true);
        try {
          const { data, error, count } = await supabase
            .from("users")
            .select("*", { count: "exact", head: true })
            .limit(perPage)
            .range((page - 1) * perPage, page * perPage - 1)
            .ilike("username", `%${searchText}%`);

          if (error) {
            console.log(error);
            alert(error.message);
          } else {
            setUsers(data || []);
            setTotalPages(Math.ceil(count || 0 / perPage) || 1);
          }
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      })();
    }, 1000);
  }, [searchText]);

  return (
    <div className="flex items-center justify-between relative">
      <input
        type="text"
        placeholder={
          selectedCollaborators.length > 0
            ? `${selectedCollaborators.length} People`
            : "Add collaborators"
        }
        className="text-[#a8a8a8] outline-none"
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        onFocus={() => {
          setIsOpen(true);
        }}
        onBlur={() => {
          setIsOpen(false);
        }}
      />
      <button type="button" className="text-white cursor-pointer">
        <FiUserPlus size={16} />
      </button>

      {isOpen && (
        <div className="absolute top-[130%] left-0 w-full p-4 rounded-lg bg-black grid place-items-center">
          {users.length === 0 && !loading && (
            <div className="mb-4 text-center h-[170px]">
              <div className="size-12 mx-auto mb-4 border-2 border-white rounded-full flex items-center justify-center">
                <FiUserPlus size={20} className="text-white" />
              </div>
              <h3 className="text-white text-base font-semibold mb-2">
                Add collaborators
              </h3>
              <p className="text-[#a8a8a8] text-xs">
                If they accept, their username will be added to the post. It
                will be shared with their followers and shown on their profile.
              </p>
            </div>
          )}
          {(users.length > 0 ||
            selectedCollaborators.length > 0 ||
            loading) && (
            <>
              {loading ? (
                <div className="h-[200px] grid place-items-center">
                  <TbLoader3 size={20} className="text-white animate-spin" />
                </div>
              ) : (
                <div className="h-[200px] space-y-2 overflow-y-auto">
                  <div className="text-white text-sm font-medium">
                    Collaborators
                  </div>
                  {users.map((user, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-4 justify-between cursor-pointer hover:bg-[#262626] rounded-lg p-2"
                      onClick={() => {
                        if (
                          selectedCollaborators.some(
                            (collaborator) => collaborator.id === user.id
                          )
                        ) {
                          setSelectedCollaborators(
                            selectedCollaborators.filter(
                              (collaborator) => collaborator.id !== user.id
                            )
                          );
                        } else {
                          setSelectedCollaborators([
                            ...selectedCollaborators,
                            user,
                          ]);
                        }
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="size-10 rounded-full bg-white">
                          <img
                            src={user.avatar}
                            alt={user.username}
                            className="size-full rounded-full"
                          />
                        </div>
                        <div>
                          <p className="text-white text-sm font-medium">
                            {user.username}
                          </p>
                          <p className="text-white text-ellipsis overflow-hidden whitespace-nowrap text-sm">
                            {user.bio}
                          </p>
                        </div>
                      </div>

                      <div
                        className={`size-4 text-black border-white border rounded-full ${
                          selectedCollaborators.some(
                            (collaborator) => collaborator.id === user.id
                          )
                            ? "bg-white"
                            : "bg-transparent"
                        }`}
                      >
                        {selectedCollaborators.some(
                          (collaborator) => collaborator.id === user.id
                        ) && <IoCheckmarkOutline size={14} />}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <button
                type="button"
                className="text-white cursor-pointer bg-blue-500 font-medium rounded-lg p-2 w-full"
                onClick={() => setIsOpen(false)}
              >
                Done
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { Upload, User, ArrowRight } from "lucide-react";

function Onboarding() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Preview the image
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      // TODO: Upload to server
      setIsUploading(true);
      setTimeout(() => {
        setIsUploading(false);
      }, 1000);
    }
  };

  const handleSkip = () => {
    navigate("/");
  };

  const handleContinue = () => {
    // TODO: Save avatar if uploaded
    navigate("/");
  };

  // Get first letter of firstname for default avatar
  const avatarLetter = user?.firstname?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-teal-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl shadow-lg border border-teal-primary/10 p-6sm:p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Welcome to Red Rwanda!</h1>
            <p className="mt-2 text-gray-600">Let's set up your profile</p>
          </div>

          {/* Avatar Upload */}
          <div className="flex flex-col items-center mb-6">
            <div className="relative">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="Avatar preview"
                  className="w-32 h-32 rounded-full object-cover border-4 border-teal-primary shadow-lg"
                />
              ) : (
                <div className="w-32 h-32 rounded-full gradient-teal flex items-center justify-center text-white text-5xl font-bold shadow-lg">
                  {avatarLetter}
                </div>
              )}

              <label
                htmlFor="avatar-upload"
                className="absolute bottom-0 right-0 w-10 h-10 bg-white rounded-full border-2 border-teal-primary flex items-center justify-center cursor-pointer hover:bg-teal-50 transition-colors shadow-md"
              >
                <Upload size={18} className="text-teal-primary" />
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  disabled={isUploading}
                />
              </label>
            </div>

            <p className="mt-4 text-sm text-gray-600 text-center">
              Upload a profile picture or we'll use your initial
            </p>
          </div>

          {/* User Info */}
          <div className="bg-teal-50 border border-teal-primary/20 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-3">
              <User size={20} className="text-teal-primary" />
              <div>
                <p className="font-semibold text-gray-900">
                  {user?.firstname} {user?.lastname}
                </p>
                <p className="text-sm text-gray-600">@{user?.username}</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleSkip}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors font-medium"
            >
              Skip for now
            </button>
            <button
              type="button"
              onClick={handleContinue}
              disabled={isUploading}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 gradient-teal-hover text-white rounded-lg font-medium shadow-md disabled:opacity-50"
            >
              Continue
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Onboarding;


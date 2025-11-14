import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import authService from "@/services/auth.service";
import { ArrowRight, ArrowLeft, Check } from "lucide-react";

type SignupStep = 1 | 2 | 3;

interface SignupFormData {
  firstname: string;
  lastname: string;
  username: string;
  email: string;
  password: string;
  password_confirmation: string;
  bio: string;
  about: string;
  career_ids: number[];
}

function Signup() {
  const [step, setStep] = useState<SignupStep>(1);
  const [formData, setFormData] = useState<SignupFormData>({
    firstname: "",
    lastname: "",
    username: "",
    email: "",
    password: "",
    password_confirmation: "",
    bio: "",
    about: "",
    career_ids: [],
  });
  const [errors, setErrors] = useState<Partial<SignupFormData>>({});

  const { signup, isSignupLoading } = useAuth();

  // Fetch careers for step 3
  const { data: careers = [], isLoading: careersLoading } = useQuery({
    queryKey: ["careers"],
    queryFn: authService.getCareers,
    enabled: step === 3,
  });

  const updateField = (field: keyof SignupFormData, value: string | number[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validateStep1 = (): boolean => {
    const newErrors: Partial<SignupFormData> = {};

    if (!formData.firstname.trim()) newErrors.firstname = "First name is required";
    if (!formData.lastname.trim()) newErrors.lastname = "Last name is required";
    if (!formData.username.trim()) newErrors.username = "Username is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Email is invalid";
    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 8) newErrors.password = "Password must be at least 8 characters";
    if (formData.password !== formData.password_confirmation) {
      newErrors.password_confirmation = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: Partial<SignupFormData> = {};

    if (!formData.bio.trim()) newErrors.bio = "Bio is required";
    if (!formData.about.trim()) newErrors.about = "About is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };

  const handleBack = () => {
    if (step > 1) setStep((step - 1) as SignupStep);
  };

  const toggleCareer = (careerId: number) => {
    setFormData((prev) => ({
      ...prev,
      career_ids: prev.career_ids.includes(careerId)
        ? prev.career_ids.filter((id) => id !== careerId)
        : [...prev.career_ids, careerId],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.career_ids.length === 0) {
      alert("Please select at least one career");
      return;
    }

    const result = await signup(formData);

    if (!result.success) {
      alert(result.error || "Signup failed");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-teal-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-12 h-12 gradient-teal rounded-lg flex items-center justify-center text-white font-bold text-2xl shadow-lg">
              R
            </div>
            <span className="font-bold text-2xl text-gradient-teal">Red Rwanda</span>
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Create your account</h1>
          <p className="mt-2 text-gray-600">Join the community today</p>
        </div>

        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center flex-1">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${s < step
                    ? "bg-teal-primary text-white"
                    : s === step
                      ? "gradient-teal text-white shadow-md"
                      : "bg-gray-200 text-gray-500"
                    }`}
                >
                  {s < step ? <Check size={20} /> : s}
                </div>
                {s < 3 && (
                  <div
                    className={`flex-1 h-1 mx-2 rounded ${s < step ? "bg-teal-primary" : "bg-gray-200"
                      }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-600">
            <span>Basic Info</span>
            <span>Profile</span>
            <span>Careers</span>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-xl shadow-lg border border-teal-primary/10 p-6 sm:p-8">
          <form onSubmit={handleSubmit}>
            {/* Step 1: Basic Information */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      First Name *
                    </label>
                    <input
                      type="text"
                      value={formData.firstname}
                      onChange={(e) => updateField("firstname", e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ring-teal ${errors.firstname ? "border-red-500" : "border-gray-300"
                        }`}
                      placeholder="John"
                    />
                    {errors.firstname && (
                      <p className="text-red-500 text-xs mt-1">{errors.firstname}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      value={formData.lastname}
                      onChange={(e) => updateField("lastname", e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ring-teal ${errors.lastname ? "border-red-500" : "border-gray-300"
                        }`}
                      placeholder="Doe"
                    />
                    {errors.lastname && (
                      <p className="text-red-500 text-xs mt-1">{errors.lastname}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Username *
                  </label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => updateField("username", e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ring-teal ${errors.username ? "border-red-500" : "border-gray-300"
                      }`}
                    placeholder="johndoe"
                  />
                  {errors.username && (
                    <p className="text-red-500 text-xs mt-1">{errors.username}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ring-teal ${errors.email ? "border-red-500" : "border-gray-300"
                      }`}
                    placeholder="john@example.com"
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => updateField("password", e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ring-teal ${errors.password ? "border-red-500" : "border-gray-300"
                      }`}
                    placeholder="••••••••"
                  />
                  {errors.password && (
                    <p className="text-red-500 text-xs mt-1">{errors.password}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    value={formData.password_confirmation}
                    onChange={(e) => updateField("password_confirmation", e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ring-teal ${errors.password_confirmation ? "border-red-500" : "border-gray-300"
                      }`}
                    placeholder="••••••••"
                  />
                  {errors.password_confirmation && (
                    <p className="text-red-500 text-xs mt-1">{errors.password_confirmation}</p>
                  )}
                </div>
              </div>
            )}

            {/* Step 2: Bio & About */}
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bio *
                  </label>
                  <input
                    type="text"
                    value={formData.bio}
                    onChange={(e) => updateField("bio", e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ring-teal ${errors.bio ? "border-red-500" : "border-gray-300"
                      }`}
                    placeholder="Creative graphic designer and illustrator"
                    maxLength={160}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {formData.bio.length}/160 characters
                  </p>
                  {errors.bio && <p className="text-red-500 text-xs mt-1">{errors.bio}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    About *
                  </label>
                  <textarea
                    value={formData.about}
                    onChange={(e) => updateField("about", e.target.value)}
                    rows={5}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ring-teal resize-none ${errors.about ? "border-red-500" : "border-gray-300"
                      }`}
                    placeholder="Tell us more about yourself, your interests, and what you do..."
                  />
                  {errors.about && <p className="text-red-500 text-xs mt-1">{errors.about}</p>}
                </div>
              </div>
            )}

            {/* Step 3: Career Selection */}
            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Select Your Careers *
                  </label>
                  {careersLoading ? (
                    <div className="text-center py-8 text-gray-500">Loading careers...</div>
                  ) : (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {careers.map((career) => (
                        <button
                          key={career.id}
                          type="button"
                          onClick={() => toggleCareer(career.id)}
                          className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${formData.career_ids.includes(career.id)
                            ? "border-teal-primary bg-teal-50 text-teal-primary"
                            : "border-gray-200 hover-teal"
                            }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">{career.field}</span>
                            {formData.career_ids.includes(career.id) && (
                              <Check size={18} className="text-teal-primary" />
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    {formData.career_ids.length} career(s) selected
                  </p>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-3 mt-6">
              {step > 1 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex items-center gap-2 px-4 py-2 border border-teal-primary text-teal-primary rounded-lg hover-teal transition-colors font-medium"
                >
                  <ArrowLeft size={18} />
                  Back
                </button>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 gradient-teal-hover text-white rounded-lg font-medium shadow-md"
                >
                  Next
                  <ArrowRight size={18} />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSignupLoading}
                  className="flex-1 px-4 py-2 gradient-teal-hover text-white rounded-lg font-medium shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSignupLoading ? "Creating account..." : "Create Account"}
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Login Link */}
        <p className="text-center mt-6 text-gray-600">
          Already have an account?{" "}
          <Link to="/login" className="text-teal-primary font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Signup;


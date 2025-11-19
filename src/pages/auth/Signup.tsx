import { useState } from "react";
import { Link } from "react-router";
import { useForm } from "@tanstack/react-form";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import authService from "@/services/auth.service";
import { ArrowRight, ArrowLeft, Check, AlertCircle } from "lucide-react";

type SignupStep = 1 | 2 | 3;

interface BackendErrors {
  [key: string]: string;
}

function Signup() {
  const [step, setStep] = useState<SignupStep>(1);
  const [backendErrors, setBackendErrors] = useState<BackendErrors>({});
  const [stepErrors, setStepErrors] = useState<string>("");
  const { signup, isSignupLoading } = useAuth();

  // Preload careers immediately when component mounts
  const { data: careers = [], isLoading: careersLoading } = useQuery({
    queryKey: ["careers"],
    queryFn: authService.getCareers,
    staleTime: 10 * 60 * 1000, // Cache for 10 minutes
  });

  const form = useForm({
    defaultValues: {
      firstname: "",
      lastname: "",
      username: "",
      email: "",
      password: "",
      password_confirmation: "",
      bio: "",
      about: "",
      career_ids: [] as number[],
    },
    onSubmit: async ({ value }) => {
      setBackendErrors({});

      // Validate careers before submission
      if (value.career_ids.length === 0) {
        setBackendErrors({ career_ids: "Please select at least one career" });
        return;
      }

      const result = await signup(value);

      if (!result.success && result.error) {
        // Parse backend errors
        try {
          const errorData = JSON.parse(result.error);
          if (errorData.errors) {
            setBackendErrors(errorData.errors);

            // Navigate to the step with errors
            if (
              errorData.errors.email ||
              errorData.errors.username ||
              errorData.errors.password ||
              errorData.errors.firstname ||
              errorData.errors.lastname
            ) {
              setStep(1); // Basic info
            } else if (errorData.errors.career_ids) {
              setStep(2); // Careers
            } else if (errorData.errors.bio || errorData.errors.about) {
              setStep(3); // Profile (bio/about)
            }
          }
        } catch {
          // If can't parse, show generic error on current step
          setBackendErrors({ general: result.error });
        }
      }
    },
  });

  const handleNext = () => {
    // Clear errors when moving forward
    setBackendErrors({});
    setStepErrors("");

    if (step === 1) {
      // Validate step 1 before proceeding
      const firstname = form.getFieldValue("firstname");
      const lastname = form.getFieldValue("lastname");
      const username = form.getFieldValue("username");
      const email = form.getFieldValue("email");
      const password = form.getFieldValue("password");
      const password_confirmation = form.getFieldValue("password_confirmation");

      // Check if all required fields are filled
      if (!firstname || !lastname || !username || !email || !password || !password_confirmation) {
        setStepErrors("Please fill in all required fields");
        return;
      }

      // Check if passwords match
      if (password !== password_confirmation) {
        setStepErrors("Passwords do not match");
        return;
      }

      // Move to step 2 (careers)
      setStep(2);
    } else if (step === 2) {
      // Check if at least one career is selected
      if (form.getFieldValue("career_ids").length === 0) {
        setStepErrors("Please select at least one career to continue");
        return;
      }
      // Move to step 3 (bio/about - optional)
      setStep(3);
    }
  };

  const handleSkip = () => {
    if (step === 3) {
      // Clear bio and about if skipping, then submit
      form.setFieldValue("bio", "");
      form.setFieldValue("about", "");
      setBackendErrors({});
      // Trigger form submission
      form.handleSubmit();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((prev) => (prev - 1) as SignupStep);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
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
            <span>Careers</span>
            <span>Profile</span>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-xl shadow-lg border border-teal-primary/10 p-6 sm:p-8">
          {/* Step Error Message */}
          {stepErrors && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
              <AlertCircle size={18} className="text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-600">{stepErrors}</p>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              e.stopPropagation();
              form.handleSubmit();
            }}
          >
            {/* Step 1: Basic Information */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {/* First Name */}
                  <form.Field
                    name="firstname"
                    validators={{
                      onChange: ({ value }) =>
                        !value ? "First name is required" : undefined,
                    }}
                  >
                    {(field) => (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          FirstName *
                        </label>
                        <input
                          type="text"
                          value={field.state.value}
                          onChange={(e) => field.handleChange(e.target.value)}
                          onBlur={field.handleBlur}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ring-teal ${field.state.meta.errors.length > 0
                            ? "border-red-500"
                            : "border-gray-300"
                            }`}
                          placeholder="John"
                        />
                        {field.state.meta.errors.length > 0 && (
                          <p className="text-red-500 text-xs mt-1">
                            {field.state.meta.errors[0]}
                          </p>
                        )}
                      </div>
                    )}
                  </form.Field>

                  {/* Last Name */}
                  <form.Field
                    name="lastname"
                    validators={{
                      onChange: ({ value }) =>
                        !value ? "Last name is required" : undefined,
                    }}
                  >
                    {(field) => (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Last Name *
                        </label>
                        <input
                          type="text"
                          value={field.state.value}
                          onChange={(e) => field.handleChange(e.target.value)}
                          onBlur={field.handleBlur}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ring-teal ${field.state.meta.errors.length > 0
                            ? "border-red-500"
                            : "border-gray-300"
                            }`}
                          placeholder="Doe"
                        />
                        {field.state.meta.errors.length > 0 && (
                          <p className="text-red-500 text-xs mt-1">
                            {field.state.meta.errors[0]}
                          </p>
                        )}
                      </div>
                    )}
                  </form.Field>
                </div>

                {/* Username */}
                <form.Field
                  name="username"
                  validators={{
                    onChange: ({ value }) => {
                      if (!value) return "Username is required";
                      if (value.length < 3) return "Username must be at least 3 characters";
                      if (!/^[a-zA-Z0-9_]+$/.test(value))
                        return "Username can only contain letters, numbers, and underscores";
                      return undefined;
                    },
                  }}
                >
                  {(field) => (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Username *
                      </label>
                      <input
                        type="text"
                        value={field.state.value}
                        onChange={(e) => {
                          field.handleChange(e.target.value);
                          // Clear backend error when user types
                          if (backendErrors.username) {
                            setBackendErrors((prev) => {
                              const { username, ...rest } = prev;
                              return rest;
                            });
                          }
                        }}
                        onBlur={field.handleBlur}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ring-teal ${field.state.meta.errors.length > 0 || backendErrors.username
                          ? "border-red-500"
                          : "border-gray-300"
                          }`}
                        placeholder="johndoe"
                      />
                      {field.state.meta.errors.length > 0 && (
                        <p className="text-red-500 text-xs mt-1">
                          {field.state.meta.errors[0]}
                        </p>
                      )}
                      {backendErrors.username && (
                        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                          <AlertCircle size={12} />
                          {backendErrors.username}
                        </p>
                      )}
                    </div>
                  )}
                </form.Field>

                {/* Email */}
                <form.Field
                  name="email"
                  validators={{
                    onChange: ({ value }) => {
                      if (!value) return "Email is required";
                      if (!/\S+@\S+\.\S+/.test(value)) return "Email is invalid";
                      return undefined;
                    },
                  }}
                >
                  {(field) => (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email *
                      </label>
                      <input
                        type="email"
                        value={field.state.value}
                        onChange={(e) => {
                          field.handleChange(e.target.value);
                          // Clear backend error when user types
                          if (backendErrors.email) {
                            setBackendErrors((prev) => {
                              const { email, ...rest } = prev;
                              return rest;
                            });
                          }
                        }}
                        onBlur={field.handleBlur}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ring-teal ${field.state.meta.errors.length > 0 || backendErrors.email
                          ? "border-red-500"
                          : "border-gray-300"
                          }`}
                        placeholder="john@example.com"
                      />
                      {field.state.meta.errors.length > 0 && (
                        <p className="text-red-500 text-xs mt-1">
                          {field.state.meta.errors[0]}
                        </p>
                      )}
                      {backendErrors.email && (
                        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                          <AlertCircle size={12} />
                          {backendErrors.email}
                        </p>
                      )}
                    </div>
                  )}
                </form.Field>

                {/* Password */}
                <form.Field
                  name="password"
                  validators={{
                    onChange: ({ value }) => {
                      if (!value) return "Password is required";
                      if (value.length < 8) return "Password must be at least 8 characters";
                      return undefined;
                    },
                  }}
                >
                  {(field) => (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Password *
                      </label>
                      <input
                        type="password"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ring-teal ${field.state.meta.errors.length > 0
                          ? "border-red-500"
                          : "border-gray-300"
                          }`}
                        placeholder="••••••••"
                      />
                      {field.state.meta.errors.length > 0 && (
                        <p className="text-red-500 text-xs mt-1">
                          {field.state.meta.errors[0]}
                        </p>
                      )}
                    </div>
                  )}
                </form.Field>

                {/* Confirm Password */}
                <form.Field
                  name="password_confirmation"
                  validators={{
                    onChangeListenTo: ["password"],
                    onChange: ({ value, fieldApi }) => {
                      const password = fieldApi.form.getFieldValue("password");
                      if (!value) return "Please confirm your password";
                      if (value !== password) return "Passwords do not match";
                      return undefined;
                    },
                  }}
                >
                  {(field) => (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Confirm Password *
                      </label>
                      <input
                        type="password"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ring-teal ${field.state.meta.errors.length > 0
                          ? "border-red-500"
                          : "border-gray-300"
                          }`}
                        placeholder="••••••••"
                      />
                      {field.state.meta.errors.length > 0 && (
                        <p className="text-red-500 text-xs mt-1">
                          {field.state.meta.errors[0]}
                        </p>
                      )}
                    </div>
                  )}
                </form.Field>
              </div>
            )}

            {/* Step 2: Career Selection */}
            {step === 2 && (
              <div className="space-y-4">
                <form.Field name="career_ids">
                  {(field) => (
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
                              onClick={() => {
                                const current = field.state.value;
                                const newValue = current.includes(career.id)
                                  ? current.filter((id) => id !== career.id)
                                  : [...current, career.id];
                                field.handleChange(newValue);
                                // Clear career error when user selects
                                if (backendErrors.career_ids) {
                                  setBackendErrors((prev) => {
                                    const { career_ids, ...rest } = prev;
                                    return rest;
                                  });
                                }
                              }}
                              className={`w-full text-left px-4 py-3 rounded-lg border-2 transition-all ${field.state.value.includes(career.id)
                                ? "border-teal-primary bg-teal-50 text-teal-primary"
                                : "border-gray-200 hover-teal"
                                }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">{career.field}</span>
                                {field.state.value.includes(career.id) && (
                                  <Check size={18} className="text-teal-primary" />
                                )}
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-xs text-gray-500">
                          {field.state.value.length} career(s) selected
                        </p>
                      </div>
                      {field.state.value.length === 0 && !backendErrors.career_ids && (
                        <p className="text-amber-600 text-xs mt-1 flex items-center gap-1">
                          <AlertCircle size={12} />
                          Please select at least one career to continue
                        </p>
                      )}
                      {backendErrors.career_ids && (
                        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                          <AlertCircle size={12} />
                          {backendErrors.career_ids}
                        </p>
                      )}
                    </div>
                  )}
                </form.Field>
              </div>
            )}

            {/* Step 3: Bio & About - OPTIONAL */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="bg-teal-50 border border-teal-primary/20 rounded-lg p-3 mb-4">
                  <p className="text-sm text-teal-primary">
                    <strong>Optional:</strong> You can skip this step and complete your profile
                    later.
                  </p>
                </div>

                <form.Field
                  name="bio"
                  validators={{
                    onChange: ({ value }) => {
                      if (value && value.length > 160)
                        return "Bio must be 160 characters or less";
                      return undefined;
                    },
                  }}
                >
                  {(field) => (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Bio <span className="text-gray-400 text-xs">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ring-teal ${field.state.meta.errors.length > 0 || backendErrors.bio
                          ? "border-red-500"
                          : "border-gray-300"
                          }`}
                        placeholder="Creative graphic designer and illustrator"
                        maxLength={160}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        {field.state.value.length}/160 characters
                      </p>
                      {field.state.meta.errors.length > 0 && (
                        <p className="text-amber-600 text-xs mt-1 flex items-center gap-1">
                          <AlertCircle size={12} />
                          {field.state.meta.errors[0]}
                        </p>
                      )}
                      {backendErrors.bio && (
                        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                          <AlertCircle size={12} />
                          {backendErrors.bio}
                        </p>
                      )}
                    </div>
                  )}
                </form.Field>

                <form.Field name="about">
                  {(field) => (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        About <span className="text-gray-400 text-xs">(Optional)</span>
                      </label>
                      <textarea
                        value={field.state.value}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onBlur={field.handleBlur}
                        rows={5}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 ring-teal resize-none ${backendErrors.about ? "border-red-500" : "border-gray-300"
                          }`}
                        placeholder="Tell us more about yourself, your interests, and what you do..."
                      />
                      {backendErrors.about && (
                        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                          <AlertCircle size={12} />
                          {backendErrors.about}
                        </p>
                      )}
                    </div>
                  )}
                </form.Field>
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
                <>
                  <button
                    type="button"
                    onClick={handleSkip}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors font-medium"
                  >
                    Skip & Create Account
                  </button>
                  <button
                    type="submit"
                    disabled={isSignupLoading}
                    className="flex-1 px-4 py-2 gradient-teal-hover text-white rounded-lg font-medium shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSignupLoading ? "Creating account..." : "Create Account"}
                  </button>
                </>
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

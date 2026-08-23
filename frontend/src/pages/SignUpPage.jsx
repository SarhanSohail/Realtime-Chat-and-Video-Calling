import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

import Logo from "../components/Logo";
import PasswordInput from "../components/PasswordInput";
import { useSignup } from "../hooks/useSignup";

export default function SignUpPage() {
  const [formData, setFormData] = useState({ fullName: "", email: "", password: "" });
  const { signupMutation, isPending, error } = useSignup();

  function handleSubmit(e) {
    e.preventDefault();
    signupMutation(formData, {
      onError: (err) => toast.error(err.response?.data?.message || "Something went wrong"),
    });
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-mesh">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col lg:flex-row w-full max-w-5xl mx-auto bg-base-100 rounded-3xl shadow-lift overflow-hidden border border-base-content/[0.06]"
      >
        <div className="w-full lg:w-1/2 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="mb-8">
            <Logo />
          </div>

          {error && (
            <div className="alert alert-error mb-5 text-sm py-2.5 rounded-xl">
              <span>{error.response?.data?.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Create an account</h2>
                <p className="text-sm text-base-content/60 mt-1">
                  Join Talkly and start chatting with people around the world
                </p>
              </div>

              <div className="space-y-4">
                <div className="form-control w-full">
                  <label className="label pb-1.5">
                    <span className="label-text font-medium">Full Name</span>
                  </label>
                  <input
                    type="text"
                    placeholder="John Doe"
                    className="input input-bordered w-full rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    required
                  />
                </div>

                <div className="form-control w-full">
                  <label className="label pb-1.5">
                    <span className="label-text font-medium">Email</span>
                  </label>
                  <input
                    type="email"
                    placeholder="john@example.com"
                    className="input input-bordered w-full rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/40"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>

                <div className="form-control w-full">
                  <label className="label pb-1.5">
                    <span className="label-text font-medium">Password</span>
                  </label>
                  <PasswordInput
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    minLength={6}
                  />
                  <p className="text-xs text-base-content/50 mt-1.5">
                    Must be at least 6 characters long
                  </p>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-full rounded-xl normal-case font-semibold text-base shadow-glow transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99]"
                disabled={isPending}
              >
                {isPending ? <span className="loading loading-spinner loading-xs" /> : "Create Account"}
              </button>

              <p className="text-center text-sm text-base-content/70">
                Already have an account?{" "}
                <Link to="/login" className="text-primary font-semibold hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </form>
        </div>

        <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10 items-center justify-center p-10 relative overflow-hidden">
          <div className="absolute -top-16 -right-16 size-64 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-20 -left-10 size-64 rounded-full bg-secondary/10 blur-3xl" />
          <div className="max-w-md space-y-6 text-center relative">
            <div className="relative aspect-square max-w-sm mx-auto">
              <img src="/hero.svg" alt="Illustration of two people chatting" className="w-full h-full drop-shadow-xl" />
            </div>
            <h2 className="text-xl font-bold tracking-tight">
              Connect with people around the world
            </h2>
            <p className="text-base-content/60">
              Chat in real time, share updates, and stay close to the people who matter to you
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

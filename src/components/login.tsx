"use client";

import { AuthContext } from "@/lib/AuthProvider";
import { supabase } from "@/lib/supabase";
import * as Check from "@/schemas/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContext, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";

const labelClass = "block text-sm font-medium text-slate-700 mb-1";
const fieldClass =
  "w-full rounded-lg border border-slate-200 px-4 py-2 text-slate-900 focus:border-blue-500 focus:outline-none  ";
const errorClass = "text-sm text-rose-600 mt-1";

export const LoginForm = () => {
  const { session, manager } = useContext(AuthContext);
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Check.loginInput>({
    resolver: zodResolver(Check.logInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const signUpForm = useForm<Check.signUpInput>({
    resolver: zodResolver(Check.signUpSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onLogIn: SubmitHandler<Check.loginInput> = async (data) => {
    setServerError("");
    const { error } = await supabase.auth.signInWithPassword(data);

    if (error) {
      setServerError(error.message);
      return;
    }

    router.push("/manager");
  };

  const onSignUp: SubmitHandler<Check.signUpInput> = async (data) => {
    setServerError("");
    const { data: signUpData, error } = await supabase.auth.signUp({
      email: data.email.trim(),
      password: data.password,
      options: { data: { full_name: data.fullName.trim() } },
    });

    if (error) {
      setServerError(error.message);
      return;
    }

    // Only redirect if sign-up logged the user in (no email confirmation needed)
    if (signUpData.session) {
      router.push("/manager");
    }
  };

  if (session) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <p className="text-slate-700 mb-4">
          You are logged in as {session.user.email}.
        </p>
        <Link href={manager ? "/manager" : "/employee"} className="font-semibold text-blue-700">
          {manager ? "Go to the manager" : "Go to your shifts"}
        </Link>
      </div>
    );
  }

  if (mode === "signup") {
    const {
      register,
      formState: { errors },
    } = signUpForm;

    return (
      <form
        onSubmit={signUpForm.handleSubmit(onSignUp)}
        className="bg-white rounded-xl border border-slate-200 p-6"
      >
        <div className="mb-4">
          <label className={labelClass}>Full name</label>
          <input {...register("fullName")} className={fieldClass} />
          {errors.fullName && (
            <p className={errorClass}>{errors.fullName.message}</p>
          )}
        </div>
        <div className="mb-4">
          <label className={labelClass}>Email</label>
          <input {...register("email")} className={fieldClass} />
          {errors.email && <p className={errorClass}>{errors.email.message}</p>}
        </div>
        <div className="mb-4">
          <label className={labelClass}>Password</label>
          <input
            type="password"
            {...register("password")}
            className={fieldClass}
          />
          {errors.password && (
            <p className={errorClass}>{errors.password.message}</p>
          )}
        </div>
        <div className="mb-4">
          <label className={labelClass}>Confirm password</label>
          <input
            type="password"
            {...register("confirmPassword")}
            className={fieldClass}
          />
          {errors.confirmPassword && (
            <p className={errorClass}>{errors.confirmPassword.message}</p>
          )}
        </div>
        <p className="text-sm text-rose-700 mb-2">{serverError}</p>
        <div className="flex gap-3 mt-2">
          <button
            type="submit"
            className="flex-1 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            Create account
          </button>
          <button
            type="button"
            onClick={() => {
              setServerError("");
              setMode("login");
            }}
            className="flex-1 rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            Back to log in
          </button>
        </div>
      </form>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onLogIn)}
      className="bg-white rounded-xl border border-slate-200 p-6"
    >
      <div className="mb-4">
        <label className={labelClass}>Email</label>
        <input {...register("email")} className={fieldClass} />
        {errors.email && <p className={errorClass}>{errors.email.message}</p>}
      </div>
      <div className="mb-4">
        <label className={labelClass}>Password</label>
        <input
          type="password"
          {...register("password")}
          className={fieldClass}
        />
        {errors.password && (
          <p className={errorClass}>{errors.password.message}</p>
        )}
      </div>
      <p className="text-sm text-rose-700 mb-2">{serverError}</p>
      <div className="flex gap-3 mt-2">
        <button
          type="submit"
          className="flex-1 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white
hover:bg-blue-700 cursor-pointer"
        >
          Log in
        </button>
        <button
          type="button"
          onClick={() => {
            setServerError("");
            setMode("signup");
          }}
          className="flex-1 rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          Sign up
        </button>
      </div>
    </form>
  );
};
export default LoginForm;

import LoginForm from "@/components/login";

export const LoginPage = () => {
  return (
    <main className="max-w-md mx-auto p-6">
      <h2 className="text-2xl font-bold text-slate-900 mb-4">
        Log in or sign up
      </h2>
      <LoginForm />
    </main>
  );
};

export default LoginPage

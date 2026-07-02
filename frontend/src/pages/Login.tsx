import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import PasswordInput from "../components/common/PasswordInput";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";
import { getRoleRedirect } from "../utils/getRoleRedirect";

type LoginErrors = Partial<Record<"email" | "password" | "form", string>>;

const validateLogin = (email: string, password: string) => {
  const errors: LoginErrors = {};

  if (!email.trim()) {
    errors.email = "Email is required.";
  }

  if (!password) {
    errors.password = "Password is required.";
  }

  return errors;
};

const Login = () => {
  const { isAuthenticated, isLoading, login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated && user) {
    return <Navigate to={getRoleRedirect(user.role)} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validateLogin(email, password);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      const authPayload = await login({
        email: email.trim().toLowerCase(),
        password,
      });

      navigate(getRoleRedirect(authPayload.user.role), { replace: true });
    } catch (error) {
      setErrors({
        form: getApiErrorMessage(error, "Unable to log in. Please check your details and try again."),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto grid min-h-[calc(100vh-9rem)] w-full max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
      <div className="hidden rounded-2xl bg-slate-950 p-8 text-white shadow-xl shadow-slate-950/15 lg:block">
        <p className="text-sm font-bold uppercase tracking-wide text-amber-400">Buyer and admin access</p>
        <h1 className="mt-4 text-4xl font-black">Login</h1>
        <p className="mt-4 max-w-lg text-sm leading-6 text-slate-300">
          Access live auction rooms, bid history, and the admin console from one focused RideBid account.
        </p>
      </div>
      <div className="mx-auto w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-950/5 sm:p-8">
        <h1 className="text-3xl font-black text-slate-950">Login</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Enter your account details to continue.
        </p>
        {errors.form ? (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {errors.form}
          </div>
        ) : null}
        <form className="mt-6 space-y-4" noValidate onSubmit={handleSubmit}>
          <Input
            autoComplete="email"
            error={errors.email}
            label="Email"
            name="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="buyer@ridebid.test"
            type="email"
            value={email}
          />
          <PasswordInput
            autoComplete="current-password"
            error={errors.password}
            label="Password"
            name="password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter password"
            value={password}
          />
          <Button className="w-full" isLoading={isSubmitting || isLoading} type="submit">
            Login
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">
          New to RideBid?{" "}
          <Link className="font-semibold text-amber-700 hover:text-amber-600" to="/register">
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
};

export default Login;

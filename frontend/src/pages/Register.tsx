import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import Input from "../components/common/Input";
import PasswordInput from "../components/common/PasswordInput";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";
import { getRoleRedirect } from "../utils/getRoleRedirect";

type RegisterErrors = Partial<
  Record<"name" | "email" | "password" | "confirmPassword" | "form", string>
>;

const validateRegister = (
  name: string,
  email: string,
  password: string,
  confirmPassword: string,
) => {
  const errors: RegisterErrors = {};

  if (!name.trim()) {
    errors.name = "Name is required.";
  }

  if (!email.trim()) {
    errors.email = "Email is required.";
  }

  if (password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  }

  if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords must match.";
  }

  return errors;
};

const Register = () => {
  const { isAuthenticated, isLoading, register, user } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated && user) {
    return <Navigate to={getRoleRedirect(user.role)} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validateRegister(name, email, password, confirmPassword);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      const authPayload = await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      navigate(getRoleRedirect(authPayload.user.role), { replace: true });
    } catch (error) {
      setErrors({
        form: getApiErrorMessage(error, "Unable to create your account. Please try again."),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto grid min-h-[calc(100vh-9rem)] w-full max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
      <div className="mx-auto w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-950/5 sm:p-8">
        <h1 className="text-3xl font-black text-slate-950">Register</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Create a buyer account to start tracking and placing bids.
        </p>
        {errors.form ? (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {errors.form}
          </div>
        ) : null}
        <form className="mt-6 space-y-4" noValidate onSubmit={handleSubmit}>
          <Input
            autoComplete="name"
            error={errors.name}
            label="Name"
            name="name"
            onChange={(event) => setName(event.target.value)}
            placeholder="Aarav Mehta"
            value={name}
          />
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
            autoComplete="new-password"
            error={errors.password}
            label="Password"
            name="password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Create password"
            value={password}
          />
          <PasswordInput
            autoComplete="new-password"
            error={errors.confirmPassword}
            label="Confirm password"
            name="confirmPassword"
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Confirm password"
            value={confirmPassword}
          />
          <Button className="w-full" isLoading={isSubmitting || isLoading} type="submit">
            Create account
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">
          Already registered?{" "}
          <Link className="font-semibold text-amber-700 hover:text-amber-600" to="/login">
            Login
          </Link>
        </p>
      </div>
      <div className="hidden rounded-2xl bg-slate-950 p-8 text-white shadow-xl shadow-slate-950/15 lg:block">
        <p className="text-sm font-bold uppercase tracking-wide text-amber-400">Built for live bidding</p>
        <h2 className="mt-4 text-4xl font-black">Register</h2>
        <p className="mt-4 max-w-lg text-sm leading-6 text-slate-300">
          Your account unlocks auction watchlists, bid history, and a clean path into upcoming motorcycle lots.
        </p>
      </div>
    </section>
  );
};

export default Register;

import { Link } from "react-router-dom";
import Button from "../components/common/Button";

const NotFound = () => (
  <section className="mx-auto flex min-h-[60vh] w-full max-w-3xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
    <p className="text-sm font-bold uppercase tracking-wide text-amber-600">404</p>
    <h1 className="mt-3 text-4xl font-black text-slate-950">Not Found</h1>
    <p className="mt-4 max-w-xl text-sm leading-6 text-slate-600">
      The route you opened does not exist in the RideBid frontend foundation.
    </p>
    <Button className="mt-8" variant="secondary">
      <Link to="/">Back to home</Link>
    </Button>
  </section>
);

export default NotFound;

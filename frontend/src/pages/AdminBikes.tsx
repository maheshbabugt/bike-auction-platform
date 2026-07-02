import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit3, Plus, Trash2, X } from "lucide-react";
import { bikeApi, type BikePayload } from "../api/bike.api";
import AdminSectionHeader from "../components/admin/AdminSectionHeader";
import Button from "../components/common/Button";
import EmptyState from "../components/common/EmptyState";
import ErrorState from "../components/common/ErrorState";
import Input from "../components/common/Input";
import LoadingState from "../components/common/LoadingState";
import Select from "../components/common/Select";
import type { Bike, BikeCondition, FuelType } from "../types/bike.types";
import { formatCurrency } from "../utils/formatCurrency";
import { getApiErrorMessage } from "../utils/getApiErrorMessage";

const fuelTypes: FuelType[] = ["PETROL", "DIESEL", "ELECTRIC", "CNG"];
const conditions: BikeCondition[] = ["EXCELLENT", "GOOD", "FAIR", "POOR"];

type BikeFormState = {
  brand: string;
  model: string;
  year: string;
  registrationNumber: string;
  kmsDriven: string;
  fuelType: FuelType;
  condition: BikeCondition;
  basePrice: string;
  imageUrl: string;
  description: string;
};

type BikeFormErrors = Partial<Record<keyof BikeFormState | "form", string>>;

const emptyForm: BikeFormState = {
  brand: "",
  model: "",
  year: String(new Date().getFullYear()),
  registrationNumber: "",
  kmsDriven: "0",
  fuelType: "PETROL",
  condition: "GOOD",
  basePrice: "",
  imageUrl: "",
  description: "",
};

const toFormState = (bike: Bike): BikeFormState => ({
  brand: bike.brand,
  model: bike.model,
  year: String(bike.year),
  registrationNumber: bike.registrationNumber,
  kmsDriven: String(bike.kmsDriven),
  fuelType: bike.fuelType,
  condition: bike.condition,
  basePrice: String(bike.basePrice),
  imageUrl: bike.imageUrl ?? "",
  description: bike.description ?? "",
});

const validateBikeForm = (form: BikeFormState) => {
  const errors: BikeFormErrors = {};
  const year = Number(form.year);
  const currentYear = new Date().getFullYear();
  const kmsDriven = Number(form.kmsDriven);
  const basePrice = Number(form.basePrice);

  if (!form.brand.trim()) errors.brand = "Brand is required.";
  if (!form.model.trim()) errors.model = "Model is required.";
  if (!form.registrationNumber.trim()) errors.registrationNumber = "Registration number is required.";
  if (!Number.isInteger(year) || year < 1990 || year > currentYear + 1) {
    errors.year = `Year must be between 1990 and ${currentYear + 1}.`;
  }
  if (!Number.isFinite(kmsDriven) || kmsDriven < 0) {
    errors.kmsDriven = "KMs driven must be 0 or more.";
  }
  if (!Number.isFinite(basePrice) || basePrice <= 0) {
    errors.basePrice = "Base price must be greater than 0.";
  }

  return errors;
};

const toPayload = (form: BikeFormState): BikePayload => ({
  brand: form.brand.trim(),
  model: form.model.trim(),
  year: Number(form.year),
  registrationNumber: form.registrationNumber.trim(),
  kmsDriven: Number(form.kmsDriven),
  fuelType: form.fuelType,
  condition: form.condition,
  basePrice: Number(form.basePrice),
  imageUrl: form.imageUrl.trim() || undefined,
  description: form.description.trim() || undefined,
});

const AdminBikes = () => {
  const queryClient = useQueryClient();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBike, setEditingBike] = useState<Bike | null>(null);
  const [form, setForm] = useState<BikeFormState>(emptyForm);
  const [errors, setErrors] = useState<BikeFormErrors>({});
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const bikesQuery = useQuery({
    queryKey: ["admin-bikes"],
    queryFn: async () => {
      const response = await bikeApi.list({ limit: 100 });
      return response.data.data.items;
    },
  });

  const bikes = bikesQuery.data ?? [];

  const saveBike = useMutation({
    mutationFn: async (payload: BikePayload) =>
      editingBike ? bikeApi.update(editingBike.id, payload) : bikeApi.create(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-bikes"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-auction-bike-options"] }),
        queryClient.invalidateQueries({ queryKey: ["home-bikes"] }),
      ]);
      setMessage({ type: "success", text: editingBike ? "Bike updated successfully." : "Bike created successfully." });
      closeForm();
    },
    onError: (error) => {
      setErrors({
        form: getApiErrorMessage(error, "Unable to save bike. Please check the details and try again."),
      });
    },
  });

  const deleteBike = useMutation({
    mutationFn: (id: string) => bikeApi.delete(id),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin-bikes"] }),
        queryClient.invalidateQueries({ queryKey: ["admin-auction-bike-options"] }),
        queryClient.invalidateQueries({ queryKey: ["home-bikes"] }),
      ]);
      setMessage({ type: "success", text: "Bike deleted successfully." });
    },
    onError: (error) => {
      setMessage({
        type: "error",
        text: getApiErrorMessage(error, "Unable to delete bike."),
      });
    },
  });

  const formTitle = useMemo(() => (editingBike ? "Edit Bike" : "Create Bike"), [editingBike]);

  function openCreateForm() {
    setEditingBike(null);
    setForm(emptyForm);
    setErrors({});
    setMessage(null);
    setIsFormOpen(true);
  }

  function openEditForm(bike: Bike) {
    setEditingBike(bike);
    setForm(toFormState(bike));
    setErrors({});
    setMessage(null);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingBike(null);
    setForm(emptyForm);
    setErrors({});
  }

  function updateField<K extends keyof BikeFormState>(key: K, value: BikeFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateBikeForm(form);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    saveBike.mutate(toPayload(form));
  }

  function handleDelete(bike: Bike) {
    const confirmed = window.confirm(`Delete ${bike.brand} ${bike.model}?`);

    if (confirmed) {
      deleteBike.mutate(bike.id);
    }
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <AdminSectionHeader
        action={<Button icon={<Plus aria-hidden className="size-4" />} onClick={openCreateForm}>Add Bike</Button>}
        title="Admin Bikes"
      />

      {message ? (
        <div
          className={[
            "mb-6 rounded-lg border px-4 py-3 text-sm font-semibold",
            message.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700",
          ].join(" ")}
        >
          {message.text}
        </div>
      ) : null}

      {isFormOpen ? (
        <section className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-950/5">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-xl font-black text-slate-950">{formTitle}</h2>
            <Button aria-label="Close form" className="size-11 px-0" onClick={closeForm} variant="ghost">
              <X aria-hidden className="size-5" />
            </Button>
          </div>
          {errors.form ? (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {errors.form}
            </div>
          ) : null}
          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
            <Input error={errors.brand} label="Brand" name="brand" onChange={(event) => updateField("brand", event.target.value)} value={form.brand} />
            <Input error={errors.model} label="Model" name="model" onChange={(event) => updateField("model", event.target.value)} value={form.model} />
            <Input error={errors.year} label="Year" name="year" onChange={(event) => updateField("year", event.target.value)} type="number" value={form.year} />
            <Input error={errors.registrationNumber} label="Registration Number" name="registrationNumber" onChange={(event) => updateField("registrationNumber", event.target.value)} value={form.registrationNumber} />
            <Input error={errors.kmsDriven} label="KMs Driven" min={0} name="kmsDriven" onChange={(event) => updateField("kmsDriven", event.target.value)} type="number" value={form.kmsDriven} />
            <Input error={errors.basePrice} label="Base Price" min={1} name="basePrice" onChange={(event) => updateField("basePrice", event.target.value)} type="number" value={form.basePrice} />
            <Select label="Fuel Type" name="fuelType" onChange={(event) => updateField("fuelType", event.target.value as FuelType)} value={form.fuelType}>
              {fuelTypes.map((fuelType) => (
                <option key={fuelType} value={fuelType}>{fuelType}</option>
              ))}
            </Select>
            <Select label="Condition" name="condition" onChange={(event) => updateField("condition", event.target.value as BikeCondition)} value={form.condition}>
              {conditions.map((condition) => (
                <option key={condition} value={condition}>{condition}</option>
              ))}
            </Select>
            <Input className="md:col-span-2" label="Image URL" name="imageUrl" onChange={(event) => updateField("imageUrl", event.target.value)} type="url" value={form.imageUrl} />
            <label className="block space-y-2 md:col-span-2">
              <span className="text-sm font-medium text-slate-700">Description</span>
              <textarea
                className="min-h-28 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-950 outline-none placeholder:text-slate-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15"
                name="description"
                onChange={(event) => updateField("description", event.target.value)}
                value={form.description}
              />
            </label>
            <div className="flex flex-col gap-3 md:col-span-2 sm:flex-row">
              <Button isLoading={saveBike.isPending} type="submit">
                {editingBike ? "Update Bike" : "Create Bike"}
              </Button>
              <Button onClick={closeForm} variant="ghost">Cancel</Button>
            </div>
          </form>
        </section>
      ) : null}

      {bikesQuery.isLoading ? <LoadingState label="Loading bikes" /> : null}
      {bikesQuery.isError ? (
        <ErrorState message={getApiErrorMessage(bikesQuery.error, "Unable to load bikes.")} />
      ) : null}
      {bikesQuery.isSuccess && bikes.length === 0 ? (
        <EmptyState
          action={<Button onClick={openCreateForm}>Add first bike</Button>}
          title="No bikes yet"
        />
      ) : null}
      {bikesQuery.isSuccess && bikes.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-950/5">
          <div className="hidden grid-cols-[1.2fr_0.7fr_0.8fr_0.8fr_0.9fr_0.7fr] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-sm font-bold text-slate-600 lg:grid">
            <span>Bike</span>
            <span>Year</span>
            <span>Condition</span>
            <span>KMs</span>
            <span>Base Price</span>
            <span className="text-right">Actions</span>
          </div>
          <div className="divide-y divide-slate-100">
            {bikes.map((bike) => (
              <div className="grid gap-4 px-5 py-4 lg:grid-cols-[1.2fr_0.7fr_0.8fr_0.8fr_0.9fr_0.7fr] lg:items-center" key={bike.id}>
                <div>
                  <p className="font-bold text-slate-950">{bike.brand} {bike.model}</p>
                  <p className="mt-1 text-sm text-slate-500">{bike.registrationNumber} · {bike.fuelType}</p>
                </div>
                <p className="text-sm font-semibold text-slate-700">{bike.year}</p>
                <p className="text-sm font-semibold text-slate-700">{bike.condition}</p>
                <p className="text-sm text-slate-600">{bike.kmsDriven.toLocaleString("en-IN")}</p>
                <p className="font-black text-slate-950">{formatCurrency(bike.basePrice)}</p>
                <div className="flex gap-2 lg:justify-end">
                  <Button className="size-10 px-0" onClick={() => openEditForm(bike)} variant="ghost">
                    <Edit3 aria-hidden className="size-4" />
                  </Button>
                  <Button className="size-10 px-0" isLoading={deleteBike.isPending} onClick={() => handleDelete(bike)} variant="danger">
                    <Trash2 aria-hidden className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
};

export default AdminBikes;

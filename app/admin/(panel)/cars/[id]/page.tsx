import { notFound } from "next/navigation";
import { CarForm } from "@/components/admin/CarForm";
import { adminCar } from "@/lib/data";
export default async function EditCar({ params }: { params: Promise<{ id: string }> }) {
  const car = await adminCar((await params).id);
  if (!car) notFound();
  return <><h1 className="wide text-2xl lg:text-4xl">Edit {car.year} {car.make} {car.model}</h1><CarForm car={car} /></>;
}

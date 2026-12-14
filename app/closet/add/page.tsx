import Nav from "@/components/Nav";
import AddItems from "./AddItems";

export default function AddPage() {
  return (
    <main className="flex flex-1 flex-col">
      <Nav current="closet" />
      <h1 className="mt-6 font-serif text-4xl font-bold">Add pieces</h1>
      <AddItems />
    </main>
  );
}

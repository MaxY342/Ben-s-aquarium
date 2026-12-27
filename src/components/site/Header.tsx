import { Sidebar } from "./Sidebar";

export const Header = () => {
  return (
    <header className="sticky top-0 bg-gray-900 py-4 text-white">
      <div className="container mx-auto grid grid-cols-[auto_1fr_auto] items-center justify-between gap-4">
        <Sidebar />
        <h1 className="text-2xl font-bold text-cyan-300">Ben's Aquarium</h1>
        <div className="z-100 flex items-center gap-4">
          <a className="text-xl hover:text-cyan-300" href="#">
            Home
          </a>
          <a className="text-xl hover:text-cyan-300" href="#">
            Products
          </a>
          <a className="text-xl hover:text-cyan-300" href="#">
            Filter
          </a>
          <a className="text-xl hover:text-cyan-300" href="#">
            Contact
          </a>
          <input
            className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-2 text-white focus:border-cyan-300 focus:outline-none"
            placeholder="Search..."
            type="text"
          />
        </div>
      </div>
    </header>
  );
};

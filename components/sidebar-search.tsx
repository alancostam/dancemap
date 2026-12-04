import { copy } from "@/lib/copy";
import { SearchIcon } from "./search-icon";

/** Campo de busca da barra lateral: envia para /busca (funciona sem JavaScript). */
export function SidebarSearch() {
  return (
    <form action="/busca" role="search" className="relative">
      <label htmlFor="sidebar-busca" className="sr-only">
        {copy.search.label}
      </label>
      <input
        id="sidebar-busca"
        name="q"
        type="search"
        placeholder={copy.search.label}
        autoComplete="off"
        className="w-full border-b border-dotted border-black bg-transparent py-2 pr-8 text-base placeholder:text-black/50 focus:border-solid focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      <button type="submit" aria-label={copy.search.label} className="absolute right-0 top-1/2 -translate-y-1/2 p-1 hover:text-green">
        <SearchIcon />
      </button>
    </form>
  );
}

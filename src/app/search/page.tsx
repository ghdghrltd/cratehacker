import { Suspense } from "react";
import SearchPage from "@/components/SearchPage";

export default function Search() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-full"><div className="w-8 h-8 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" /></div>}>
      <SearchPage />
    </Suspense>
  );
}

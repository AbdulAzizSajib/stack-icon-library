import type { Visibility } from "@/types/auth.types";

export const VISIBILITY_OPTIONS: Array<{ value: Visibility; label: string }> = [
    { value: "PUBLIC", label: "Public" },
    { value: "UNLISTED", label: "Unlisted" },
    { value: "PRIVATE", label: "Private" },
];

export const VISIBILITY_HINT =
    "Public icons appear in the catalog. Unlisted and private icons do not, but their links still work for anyone.";

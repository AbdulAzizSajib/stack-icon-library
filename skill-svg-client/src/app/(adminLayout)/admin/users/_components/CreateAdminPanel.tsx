"use client";

import { X } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

import { SectionCard } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { useCreateAdmin } from "@/hooks/useUsers";
import { createAdminZodSchema } from "@/zod/user.validation";

const FIELDS = [
    { name: "name", label: "Name", type: "text", autoComplete: "off" },
    { name: "email", label: "Email", type: "email", autoComplete: "off" },
    { name: "password", label: "Password (at least 8 characters)", type: "password", autoComplete: "new-password" },
    { name: "contactNumber", label: "Contact number (optional)", type: "tel", autoComplete: "off" },
] as const;

type FieldName = (typeof FIELDS)[number]["name"];

export function CreateAdminPanel({ onClose }: { onClose: () => void }) {
    const [values, setValues] = useState<Record<FieldName, string>>({
        name: "",
        email: "",
        password: "",
        contactNumber: "",
    });
    const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
    const [formError, setFormError] = useState<string | null>(null);
    const create = useCreateAdmin();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setFormError(null);

        const parsed = createAdminZodSchema.safeParse({
            password: values.password,
            admin: {
                name: values.name,
                email: values.email.trim(),
                contactNumber: values.contactNumber.trim() || undefined,
            },
        });

        if (!parsed.success) {
            const next: Partial<Record<FieldName, string>> = {};
            for (const issue of parsed.error.issues) {
                const field = issue.path.at(-1) as FieldName;
                next[field] ??= issue.message;
            }
            setErrors(next);
            return;
        }

        setErrors({});
        create.mutate(parsed.data, {
            onSuccess: (res) => {
                if (res.success) {
                    toast.success(`${res.data.name} can now sign in as an admin`);
                    onClose();
                } else {
                    setFormError(res.message);
                }
            },
            onError: () => setFormError("The admin could not be created. Try again."),
        });
    };

    return (
        <SectionCard
            title="Add an admin"
            description="They get full access to this area and can sign in right away with this email and password."
            action={
                <Button variant="outline" size="sm" onClick={onClose}>
                    <X className="size-4" />
                    Close
                </Button>
            }
        >
            <form onSubmit={handleSubmit} noValidate className="grid gap-4 md:grid-cols-2">
                {FIELDS.map((field) => {
                    const error = errors[field.name];
                    const id = `create-admin-${field.name}`;
                    return (
                        <div key={field.name}>
                            <label htmlFor={id} className="mb-1 block text-sm font-medium">
                                {field.label}
                            </label>
                            <input
                                id={id}
                                type={field.type}
                                autoComplete={field.autoComplete}
                                value={values[field.name]}
                                onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
                                aria-invalid={error ? true : undefined}
                                aria-describedby={error ? `${id}-error` : undefined}
                                className="h-10 w-full rounded-xl border border-border/70 bg-background px-3 text-sm outline-none focus:border-primary aria-invalid:border-destructive"
                            />
                            {error ? (
                                <p id={`${id}-error`} className="mt-1 text-sm text-destructive">
                                    {error}
                                </p>
                            ) : null}
                        </div>
                    );
                })}

                {formError ? (
                    <p role="alert" className="text-sm text-destructive md:col-span-2">
                        {formError}
                    </p>
                ) : null}

                <div className="flex justify-end gap-2 md:col-span-2">
                    <Button type="button" variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={create.isPending}>
                        {create.isPending ? "Creating..." : "Create admin"}
                    </Button>
                </div>
            </form>
        </SectionCard>
    );
}

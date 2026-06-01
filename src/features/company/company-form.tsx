"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { companySchema, CURRENCIES, type CompanyInput } from "@/lib/validations/company";
import { updateCompany } from "./actions";
import { uploadLogo } from "./upload-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Props = {
  defaultValues: CompanyInput;
};

export function CompanyForm({ defaultValues }: Props) {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [uploading, setUploading] = useState(false);

  const form = useForm<CompanyInput>({
    resolver: zodResolver(companySchema),
    defaultValues,
  });

  const logoUrl = form.watch("logoUrl");

  async function onLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage(null);
    const fd = new FormData();
    fd.append("logo", file);
    const res = await uploadLogo(fd);
    setUploading(false);
    if (res.ok) {
      form.setValue("logoUrl", res.data.url, { shouldDirty: true });
    } else {
      setMessage({ type: "err", text: res.error });
    }
  }

  function onSubmit(values: CompanyInput) {
    setMessage(null);
    startTransition(async () => {
      const res = await updateCompany(values);
      if (res.ok) {
        setMessage({ type: "ok", text: "Company profile saved" });
      } else {
        setMessage({ type: "err", text: res.error });
        if (res.fieldErrors) {
          for (const [field, errs] of Object.entries(res.fieldErrors)) {
            form.setError(field as keyof CompanyInput, { message: errs[0] });
          }
        }
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-xl">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Company name</FormLabel>
              <FormControl><Input {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Address</FormLabel>
              <FormControl><Textarea rows={3} {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="website"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Website</FormLabel>
              <FormControl><Input type="url" placeholder="https://yourwebsite.com" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="currency"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Currency</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {CURRENCIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="defaultTaxRatePercent"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Default tax rate (%)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" min="0" max="100" {...field} />
                </FormControl>
                <FormDescription>e.g. 18 for VAT 18%</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormItem>
          <FormLabel>Logo</FormLabel>
          <FormControl>
            <Input type="file" accept="image/*" onChange={onLogoChange} disabled={uploading} />
          </FormControl>
          <FormDescription>
            {uploading ? "Uploading…" : logoUrl ? "Logo uploaded." : "PNG, JPG, WEBP or SVG (max 2 MB)."}
          </FormDescription>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {logoUrl && (
            <img
              src={logoUrl}
              alt="Logo preview"
              className="mt-3 h-16 w-16 rounded-full object-cover ring-2 ring-border"
            />
          )}
        </FormItem>

        {message && (
          <p className={message.type === "ok" ? "text-sm text-green-600" : "text-sm text-red-600"}>
            {message.text}
          </p>
        )}

        <Button type="submit" disabled={isPending || uploading}>
          {isPending ? "Saving…" : "Save changes"}
        </Button>
      </form>
    </Form>
  );
}

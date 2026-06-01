"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { updateProfile, type ProfileInput } from "./profile-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";

const schema = z.object({
  name:  z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email"),
  phone: z.string().optional(),
});

type Props = { defaultValues: ProfileInput };

export function ProfileForm({ defaultValues }: Props) {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const form = useForm<ProfileInput>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  function onSubmit(values: ProfileInput) {
    setMessage(null);
    startTransition(async () => {
      const res = await updateProfile(values);
      if (res.ok) {
        setMessage({ type: "ok", text: "Profile saved." });
      } else {
        setMessage({ type: "err", text: res.error });
        if (res.fieldErrors) {
          for (const [field, errs] of Object.entries(res.fieldErrors)) {
            form.setError(field as keyof ProfileInput, { message: errs[0] });
          }
        }
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-xl space-y-6">
        <FormField control={form.control} name="name" render={({ field }) => (
          <FormItem>
            <FormLabel>Full name</FormLabel>
            <FormControl><Input placeholder="Jane Smith" {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />

        <FormField control={form.control} name="email" render={({ field }) => (
          <FormItem>
            <FormLabel>Email address</FormLabel>
            <FormControl><Input type="email" autoComplete="email" {...field} /></FormControl>
            <FormDescription>Changing your email requires signing out and back in.</FormDescription>
            <FormMessage />
          </FormItem>
        )} />

        <FormField control={form.control} name="phone" render={({ field }) => (
          <FormItem>
            <FormLabel>Phone number</FormLabel>
            <FormControl><Input type="tel" placeholder="+1 555 000 0000" {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />

        {message && (
          <p className={message.type === "ok" ? "text-sm text-green-600" : "text-sm text-red-600"}>
            {message.text}
          </p>
        )}

        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : "Save profile"}
        </Button>
      </form>
    </Form>
  );
}

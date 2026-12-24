"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { atualizarPerfil } from "../actions";
import { profileFormSchema, type ProfileFormInput } from "../schemas";

export function ProfileForm({ defaultNome }: { defaultNome: string }) {
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormInput>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: { nome: defaultNome },
  });

  function onSubmit(values: ProfileFormInput) {
    startTransition(async () => {
      const fd = new FormData();
      fd.set("nome", values.nome ?? "");
      const res = await atualizarPerfil(null, fd);
      if (!res.ok) {
        toast.error(res.message);
        return;
      }
      toast.success("Perfil atualizado.");
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
      <div className="grid gap-2">
        <Label htmlFor="nome">Nome</Label>
        <Input id="nome" type="text" autoComplete="name" {...register("nome")} />
        {errors.nome && <p className="text-sm text-destructive">{errors.nome.message}</p>}
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Salvando…" : "Salvar"}
      </Button>
    </form>
  );
}

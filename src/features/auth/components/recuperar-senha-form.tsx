"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { recuperarSenha } from "../actions";
import { recuperarSenhaSchema, type RecuperarSenhaInput } from "../schemas";

export function RecuperarSenhaForm() {
  const [pending, startTransition] = useTransition();
  const [enviado, setEnviado] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RecuperarSenhaInput>({ resolver: zodResolver(recuperarSenhaSchema) });

  function onSubmit(values: RecuperarSenhaInput) {
    startTransition(async () => {
      const fd = new FormData();
      fd.set("email", values.email);
      const res = await recuperarSenha(null, fd);
      if (!res.ok) {
        toast.error(res.message);
        return;
      }
      setEnviado(res.message ?? "Instruções enviadas.");
    });
  }

  if (enviado) {
    return <p className="text-sm text-muted-foreground">{enviado}</p>;
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
      <div className="grid gap-2">
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" type="email" autoComplete="email" {...register("email")} />
        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
      </div>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Enviando…" : "Enviar instruções"}
      </Button>
    </form>
  );
}

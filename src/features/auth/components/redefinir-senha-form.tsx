"use client";

import { useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { redefinirSenha } from "../actions";
import { redefinirSenhaSchema, type RedefinirSenhaInput } from "../schemas";

export function RedefinirSenhaForm() {
  const [pending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RedefinirSenhaInput>({ resolver: zodResolver(redefinirSenhaSchema) });

  function onSubmit(values: RedefinirSenhaInput) {
    startTransition(async () => {
      const fd = new FormData();
      fd.set("senha", values.senha);
      fd.set("confirmarSenha", values.confirmarSenha);
      const res = await redefinirSenha(null, fd);
      if (res && !res.ok) toast.error(res.message);
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4" noValidate>
      <div className="grid gap-2">
        <Label htmlFor="senha">Nova senha</Label>
        <Input id="senha" type="password" autoComplete="new-password" {...register("senha")} />
        {errors.senha && <p className="text-sm text-destructive">{errors.senha.message}</p>}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="confirmarSenha">Confirmar nova senha</Label>
        <Input
          id="confirmarSenha"
          type="password"
          autoComplete="new-password"
          {...register("confirmarSenha")}
        />
        {errors.confirmarSenha && (
          <p className="text-sm text-destructive">{errors.confirmarSenha.message}</p>
        )}
      </div>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Salvando…" : "Salvar nova senha"}
      </Button>
    </form>
  );
}

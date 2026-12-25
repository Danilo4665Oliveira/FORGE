"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMs } from "@/lib/units";
import * as engine from "@/features/timers/engine";
import { useRestStore } from "@/features/timers/rest-store";

function alertaFim() {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    navigator.vibrate(200);
  }
  // Som best-effort (pode falhar sem gesto do usuário; ignorado nesse caso).
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.value = 0.1;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  } catch {
    // sem áudio
  }
}

export function RestTimer() {
  const timer = useRestStore((s) => s.timer);
  const label = useRestStore((s) => s.label);
  const toggle = useRestStore((s) => s.toggle);
  const add15 = useRestStore((s) => s.add15);
  const skipRest = useRestStore((s) => s.skipRest);
  const clear = useRestStore((s) => s.clear);
  const reconcileNow = useRestStore((s) => s.reconcileNow);
  const [remaining, setRemaining] = useState(0);
  const avisou = useRef(false);

  // Reidrata o estado persistido ao montar.
  useEffect(() => {
    void useRestStore.persist.rehydrate();
  }, []);

  // Tique de tela (250ms) + reconciliação ao voltar ao app. O tempo restante
  // fica no estado; o render nunca lê o relógio diretamente.
  useEffect(() => {
    const tick = () => {
      reconcileNow();
      setRemaining(engine.remainingMs(useRestStore.getState().timer, Date.now()));
    };
    tick();
    const id = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("focus", tick);
    window.addEventListener("pageshow", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("focus", tick);
      window.removeEventListener("pageshow", tick);
    };
  }, [reconcileNow]);

  // Alerta uma vez ao concluir.
  useEffect(() => {
    if (timer.status === "finished" && !avisou.current) {
      avisou.current = true;
      alertaFim();
    }
    if (timer.status !== "finished") avisou.current = false;
  }, [timer.status]);

  if (timer.status === "idle") return null;

  const finished = timer.status === "finished";

  return (
    <div className="sticky bottom-[calc(--spacing(16)+1px+env(safe-area-inset-bottom))] z-20 -mx-5 border-t border-border bg-background/95 px-5 py-3 backdrop-blur md:bottom-0">
      <div className="mx-auto flex max-w-md items-center justify-between gap-3">
        {finished ? (
          <>
            <p className="text-sm font-medium text-primary">Descanso concluído!</p>
            <Button type="button" size="sm" variant="ghost" onClick={clear} aria-label="Fechar">
              <X className="size-4" aria-hidden />
            </Button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <span className="font-mono text-2xl font-semibold tabular-nums">
                {formatMs(remaining)}
              </span>
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
            <div className="flex items-center gap-1">
              <Button type="button" size="icon-sm" variant="ghost" onClick={toggle} aria-label="Pausar/retomar">
                {timer.status === "running" ? (
                  <Pause className="size-4" aria-hidden />
                ) : (
                  <Play className="size-4" aria-hidden />
                )}
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={add15} aria-label="Mais 15 segundos">
                <Plus className="size-4" aria-hidden />
                15s
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={skipRest}>
                Pular
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

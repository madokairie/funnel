"use client";

import { useState } from "react";
import { useFunnelStore } from "@/lib/store";
import { InputForm } from "@/components/input-form/InputForm";
import { ResultPage } from "@/components/result/ResultPage";
import { BuilderPage } from "@/components/builder/BuilderPage";
import { ExportPage } from "@/components/pdf-preview/ExportPage";
import { ProjectList } from "@/components/project-list/ProjectList";
import { Header } from "@/components/ui/Header";

export default function Home() {
  const step = useFunnelStore((s) => s.step);
  const [showHistory, setShowHistory] = useState(false);

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="flex-1">
        {step === "input" && !showHistory && (
          <InputForm onShowHistory={() => setShowHistory(true)} />
        )}
        {step === "input" && showHistory && (
          <ProjectList onClose={() => setShowHistory(false)} />
        )}
        {step === "result" && <ResultPage />}
        {step === "builder" && <BuilderPage />}
        {step === "export" && <ExportPage />}
      </main>
    </div>
  );
}

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { apiRequest } from "@/lib/queryClient";
import Header from "@/components/Header";
import IntakeForm, { type IntakeFormValues } from "@/components/IntakeForm";
import RoadmapResults from "@/components/RoadmapResults";
import ChatPanel from "@/components/ChatPanel";
import Footer from "@/components/Footer";
import type { RoadmapItem } from "@shared/schema";

interface RoadmapResponse {
  items: RoadmapItem[];
  disclaimer: string;
}

function Home() {
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const mutation = useMutation({
    mutationFn: async (values: IntakeFormValues) => {
      const res = await apiRequest("POST", "/api/roadmap", values);
      return (await res.json()) as RoadmapResponse;
    },
    onSuccess: (_data, values) => {
      setSelectedState(values.state);
      setHasSubmitted(true);
    },
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        <section className="mx-auto max-w-[var(--content-wide,1200px)] px-4 sm:px-6 pt-10 sm:pt-14 pb-8">
          <h1 className="text-xl font-bold mb-3 max-w-[24ch]" data-testid="text-page-title">
            A free roadmap for parents navigating autism support
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-[62ch]">
            Every step and resource here traces back to a public, cited source — early
            intervention deadlines, school evaluations, Medicaid waivers, financial assistance,
            and more. No account, no cost, no vendor behind it.
          </p>
        </section>

        <section className="mx-auto max-w-[var(--content-wide,1200px)] px-4 sm:px-6 pb-16 grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-6 items-start">
          <div className="space-y-6 lg:sticky lg:top-20">
            <IntakeForm onSubmit={(v) => mutation.mutate(v)} isPending={mutation.isPending} />
          </div>

          <div className="space-y-8">
            <div>
              <h2 className="text-lg font-semibold mb-3">Your roadmap</h2>
              <RoadmapResults
                items={mutation.data?.items}
                isPending={mutation.isPending}
                hasSubmitted={hasSubmitted}
              />
            </div>

            <ChatPanel state={selectedState} />
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Home;

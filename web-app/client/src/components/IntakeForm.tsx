import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { StateOption, DiagnosisStatus } from "@shared/schema";

const formSchema = z.object({
  ageMonths: z.coerce.number().int().min(0, "Enter an age of 0 or more months").max(300),
  state: z.string().length(2),
  diagnosisStatus: z.enum(["any", "suspected_or_diagnosed", "diagnosed"]),
});

export type IntakeFormValues = z.infer<typeof formSchema>;

const DIAGNOSIS_OPTIONS: { value: DiagnosisStatus; label: string; hint: string }[] = [
  {
    value: "any",
    label: "Not yet evaluated",
    hint: "Show everything, including how to get evaluated",
  },
  {
    value: "suspected_or_diagnosed",
    label: "Suspected / evaluation in progress",
    hint: "A doctor, teacher, or you have concerns",
  },
  {
    value: "diagnosed",
    label: "Diagnosed",
    hint: "Formal autism diagnosis on file",
  },
];

interface IntakeFormProps {
  onSubmit: (values: IntakeFormValues) => void;
  isPending: boolean;
}

function IntakeForm({ onSubmit, isPending }: IntakeFormProps) {
  const { data: states, isLoading: statesLoading } = useQuery<StateOption[]>({
    queryKey: ["/api/states"],
  });

  const form = useForm<IntakeFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      ageMonths: 30,
      state: "",
      diagnosisStatus: "any",
    },
  });

  useEffect(() => {
    if (states && states.length > 0 && !form.getValues("state")) {
      form.setValue("state", states[0].code);
    }
  }, [states, form]);

  const ageMonths = form.watch("ageMonths");
  const years = Math.floor((ageMonths || 0) / 12);
  const months = (ageMonths || 0) % 12;

  return (
    <Card className="shadow-sm" data-testid="card-intake-form">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Compass className="w-4.5 h-4.5 text-primary" aria-hidden="true" />
          Build your roadmap
        </CardTitle>
        <CardDescription>
          Tell us your child's age, state, and where you are in the diagnosis process. We'll
          surface the vetted, time-sensitive steps that apply to you.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-6"
          data-testid="form-intake"
        >
          <div className="space-y-2">
            <Label htmlFor="ageMonths">Child's age (in months)</Label>
            <Input
              id="ageMonths"
              type="number"
              inputMode="numeric"
              {...form.register("ageMonths")}
              data-testid="input-age-months"
            />
            <p className="text-xs text-muted-foreground" data-testid="text-age-helper">
              {years > 0 ? `≈ ${years} year${years === 1 ? "" : "s"}` : ""}
              {years > 0 && months > 0 ? ", " : ""}
              {months > 0 || years === 0 ? `${months} month${months === 1 ? "" : "s"}` : ""}
            </p>
            {form.formState.errors.ageMonths && (
              <p className="text-xs text-destructive" role="alert">
                {form.formState.errors.ageMonths.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="state">State</Label>
            <Select
              value={form.watch("state")}
              onValueChange={(v) => form.setValue("state", v)}
              disabled={statesLoading}
            >
              <SelectTrigger id="state" data-testid="select-state">
                <SelectValue placeholder="Select a state" />
              </SelectTrigger>
              <SelectContent>
                {states?.map((s) => (
                  <SelectItem key={s.code} value={s.code} data-testid={`option-state-${s.code}`}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Only state-specific data that's been vetted is shown. This project is state-agnostic
              by design — anyone can contribute a new state's data on GitHub.
            </p>
          </div>

          <fieldset className="space-y-3">
            <legend className="mb-1">
              <Label>Diagnosis status</Label>
            </legend>
            <RadioGroup
              value={form.watch("diagnosisStatus")}
              onValueChange={(v) => form.setValue("diagnosisStatus", v as DiagnosisStatus)}
              data-testid="radiogroup-diagnosis-status"
            >
              {DIAGNOSIS_OPTIONS.map((opt) => (
                <div key={opt.value} className="flex items-start gap-2.5">
                  <RadioGroupItem
                    value={opt.value}
                    id={`diagnosis-${opt.value}`}
                    className="mt-0.5"
                    data-testid={`radio-diagnosis-${opt.value}`}
                  />
                  <Label htmlFor={`diagnosis-${opt.value}`} className="font-normal cursor-pointer">
                    <span className="block text-sm">{opt.label}</span>
                    <span className="block text-xs text-muted-foreground">{opt.hint}</span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </fieldset>

          <Button
            type="submit"
            className="w-full"
            disabled={isPending || !form.watch("state")}
            data-testid="button-build-roadmap"
          >
            {isPending ? "Building your roadmap…" : "Build my roadmap"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default IntakeForm;

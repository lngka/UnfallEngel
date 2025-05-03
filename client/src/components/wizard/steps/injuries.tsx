import { useState, useEffect } from "react";
import { UseFormReturn } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

const injuryTypes = [
  {
    id: "whiplash",
    label: "Halswirbel-/Schleudertrauma",
  },
  {
    id: "bruises",
    label: "Prellungen/Blutergüsse",
  },
  {
    id: "fractures",
    label: "Knochenbrüche",
  },
  {
    id: "internal",
    label: "Innere Verletzungen",
  },
  {
    id: "other",
    label: "Sonstige Verletzungen",
  },
];

interface InjuriesProps {
  form: UseFormReturn<any>;
}

export default function Injuries({ form }: InjuriesProps) {
  const [showInjuryDetails, setShowInjuryDetails] = useState(form.getValues("injuries") === "yes");

  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === "injuries") {
        setShowInjuryDetails(value.injuries === "yes");
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  return (
    <>
      <FormField
        control={form.control}
        name="injuries"
        render={({ field }) => (
          <FormItem className="space-y-3">
            <FormLabel className="text-sm font-medium text-slate-700">
              Wurden Sie oder andere Insassen verletzt?
            </FormLabel>
            <FormControl>
              <RadioGroup
                onValueChange={field.onChange}
                defaultValue={field.value}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    value="yes"
                    id="injuries-yes"
                    className="text-primary"
                  />
                  <Label htmlFor="injuries-yes" className="text-slate-700">
                    Ja
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    value="no"
                    id="injuries-no"
                    className="text-primary"
                  />
                  <Label htmlFor="injuries-no" className="text-slate-700">
                    Nein
                  </Label>
                </div>
              </RadioGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {showInjuryDetails && (
        <>
          <FormField
            control={form.control}
            name="injuryTypes"
            render={() => (
              <FormItem>
                <div className="mb-3">
                  <FormLabel className="text-sm font-medium text-slate-700">
                    Art der Verletzungen
                  </FormLabel>
                </div>
                <div className="space-y-3">
                  {injuryTypes.map((type) => (
                    <FormField
                      key={type.id}
                      control={form.control}
                      name="injuryTypes"
                      render={({ field }) => {
                        return (
                          <FormItem
                            key={type.id}
                            className="flex flex-row items-start space-x-3 space-y-0"
                          >
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(type.id)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([...field.value || [], type.id])
                                    : field.onChange(
                                        field.value?.filter(
                                          (value: string) => value !== type.id
                                        )
                                      );
                                }}
                              />
                            </FormControl>
                            <FormLabel className="text-sm font-normal text-slate-700 cursor-pointer">
                              {type.label}
                            </FormLabel>
                          </FormItem>
                        );
                      }}
                    />
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="treatment"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel className="text-sm font-medium text-slate-700">
                  Ärztliche Behandlung
                </FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="space-y-3"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem
                        value="none"
                        id="treatment-none"
                        className="text-primary"
                      />
                      <Label htmlFor="treatment-none" className="text-slate-700">
                        Keine Behandlung
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem
                        value="ambulant"
                        id="treatment-ambulant"
                        className="text-primary"
                      />
                      <Label htmlFor="treatment-ambulant" className="text-slate-700">
                        Ambulante Behandlung
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem
                        value="hospital"
                        id="treatment-hospital"
                        className="text-primary"
                      />
                      <Label htmlFor="treatment-hospital" className="text-slate-700">
                        Krankenhausaufenthalt
                      </Label>
                    </div>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      )}
    </>
  );
}

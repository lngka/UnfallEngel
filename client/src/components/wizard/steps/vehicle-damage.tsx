import { UseFormReturn } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const damageTypes = [
  {
    id: "exterior",
    label: "Karosserieschäden (Beulen, Kratzer, etc.)",
  },
  {
    id: "mechanical",
    label: "Mechanische Schäden (Motor, Getriebe, etc.)",
  },
  {
    id: "electronic",
    label: "Elektronische Schäden",
  },
  {
    id: "total",
    label: "Totalschaden",
  },
];

interface VehicleDamageProps {
  form: UseFormReturn<any>;
}

export default function VehicleDamage({ form }: VehicleDamageProps) {
  return (
    <>
      <FormField
        control={form.control}
        name="damageTypes"
        render={() => (
          <FormItem>
            <div className="mb-3">
              <FormLabel className="text-sm font-medium text-slate-700">
                Art der Schäden an Ihrem Fahrzeug
              </FormLabel>
            </div>
            <div className="space-y-3">
              {damageTypes.map((type) => (
                <FormField
                  key={type.id}
                  control={form.control}
                  name="damageTypes"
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
                                ? field.onChange([...field.value, type.id])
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
        name="damageEstimate"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm font-medium text-slate-700">
              Geschätzter Schadensumfang
            </FormLabel>
            <Select onValueChange={field.onChange} defaultValue={field.value}>
              <FormControl>
                <SelectTrigger className="w-full rounded-md shadow-sm py-2 px-3 bg-white">
                  <SelectValue placeholder="Bitte auswählen" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <SelectItem value="minor">
                  Leichter Schaden (unter 1.000€)
                </SelectItem>
                <SelectItem value="medium">
                  Mittlerer Schaden (1.000€ - 5.000€)
                </SelectItem>
                <SelectItem value="major">
                  Schwerer Schaden (über 5.000€)
                </SelectItem>
                <SelectItem value="unknown">
                  Kann ich nicht einschätzen
                </SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}

import { UseFormReturn } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface AccidentInfoProps {
  form: UseFormReturn<any>;
}

export default function AccidentInfo({ form }: AccidentInfoProps) {
  return (
    <>
      <FormField
        control={form.control}
        name="accidentDate"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm font-medium text-slate-700">
              Wann ist der Unfall passiert?
            </FormLabel>
            <FormControl>
              <Input
                type="date"
                {...field}
                className="w-full rounded-md shadow-sm py-2 px-3 bg-white"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="accidentLocation"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm font-medium text-slate-700">
              Wo ist der Unfall passiert?
            </FormLabel>
            <FormControl>
              <Input
                {...field}
                placeholder="Straße, PLZ, Ort"
                className="w-full rounded-md shadow-sm py-2 px-3 bg-white"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="accidentDescription"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-sm font-medium text-slate-700">
              Kurze Beschreibung des Unfallhergangs
            </FormLabel>
            <FormControl>
              <Textarea
                {...field}
                rows={3}
                className="w-full rounded-md shadow-sm py-2 px-3 bg-white"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </>
  );
}
